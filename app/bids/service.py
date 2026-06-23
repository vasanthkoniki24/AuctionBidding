from sqlalchemy.orm import Session
from app.bids.models import Bid
from app.bids.schemas import BidCreate
from app.auctions.models import Auction, AuctionStatus
from app.auth.models import User
from app.core.exceptions import (
    BadRequestException, NotFoundException, ForbiddenException
)
from datetime import datetime, timezone

# Removed naive datetime helper functions

def validate_bid(auction: Auction, data: BidCreate, current_user: User):
    """
    Validate a bid against an already locked Auction object.
    """
    if auction.created_by == current_user.id:
        raise ForbiddenException("You cannot bid on your own auction")

    if auction.status != AuctionStatus.ACTIVE:
        raise BadRequestException(
            f"Auction is not active. Current status: {auction.status.value}"
        )

    now = datetime.now(timezone.utc)
    
    # Ensure start/end are timezone aware
    start = auction.start_time.replace(tzinfo=timezone.utc) if auction.start_time.tzinfo is None else auction.start_time
    end = auction.end_time.replace(tzinfo=timezone.utc) if auction.end_time.tzinfo is None else auction.end_time

    if now < start:
        raise BadRequestException(f"Auction has not started yet. Starts at: {start.isoformat()}")

    if now > end:
        raise BadRequestException(f"Auction has already ended. Ended at: {end.isoformat()}")

    minimum = auction.current_highest_bid or auction.starting_price
    if data.amount <= minimum:
        raise BadRequestException(
            f"Bid amount must be greater than current highest bid: {minimum}"
        )


def place_bid(db: Session, data: BidCreate, current_user: User) -> Bid:
    """Place a validated bid with row-level concurrency locking."""
    
    # 1. FETCH AND LOCK THE ROW
    # This prevents race conditions during simultaneous bids
    auction = db.query(Auction).filter(Auction.id == data.auction_id).with_for_update().first()
    
    if not auction:
        raise NotFoundException("Auction")

    # 2. VALIDATE
    validate_bid(auction, data, current_user)

    # 3. Mark all previous winning bids as not winning
    db.query(Bid).filter(
        Bid.auction_id == data.auction_id,
        Bid.is_winning == True  # noqa: E712
    ).update({"is_winning": False})

    # 4. Create new bid
    new_bid = Bid(
        auction_id=data.auction_id,
        user_id=current_user.id,
        amount=data.amount,
        is_winning=True
    )
    db.add(new_bid)

    # 5. Update auction highest bid
    auction.current_highest_bid = data.amount
    db.add(auction)

    # 6. Commit the transaction (This releases the row lock!)
    db.commit()
    db.refresh(new_bid)
    return new_bid


def get_auction_bids(
    db: Session,
    auction_id: int,
    skip: int = 0,
    limit: int = 50
) -> tuple[list[Bid], int]:
    """Get all bids for an auction ordered by amount descending."""
    auction = db.query(Auction).filter(Auction.id == auction_id).first()
    if not auction:
        raise NotFoundException("Auction")

    query = db.query(Bid).filter(Bid.auction_id == auction_id)
    total = query.count()
    items = query.order_by(Bid.amount.desc()).offset(skip).limit(limit).all()
    return items, total


def get_user_bids(
    db: Session,
    user_id: int,
    skip: int = 0,
    limit: int = 50
) -> tuple[list[Bid], int]:
    """Get all bids placed by a specific user."""
    query = db.query(Bid).filter(Bid.user_id == user_id)
    total = query.count()
    items = query.order_by(Bid.created_at.desc()).offset(skip).limit(limit).all()
    return items, total


def get_won_auctions(db: Session, user_id: int) -> list[Auction]:
    """Get all auctions won by a specific user."""
    return db.query(Auction).filter(
        Auction.winner_id == user_id,
        Auction.status == AuctionStatus.COMPLETED
    ).order_by(Auction.completed_at.desc()).all()


def get_participated_auctions(db: Session, user_id: int) -> list[Auction]:
    """Get all auctions a user has placed at least one bid in."""
    bid_auction_ids = db.query(Bid.auction_id).filter(
        Bid.user_id == user_id
    ).distinct().subquery()

    return db.query(Auction).filter(
        Auction.id.in_(bid_auction_ids)
    ).order_by(Auction.end_time.desc()).all()
from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import Optional
from datetime import datetime, timezone
from app.auctions.models import Auction, AuctionStatus, AuctionCategory
from app.auctions.schemas import AuctionCreate, AuctionUpdate
from app.auth.models import User, UserRole
from app.bids.models import Bid
from app.core.exceptions import NotFoundException, ForbiddenException, BadRequestException


def create_auction(db: Session, data: AuctionCreate, current_user: User) -> Auction:
    """Create a new auction owned by the current user."""
    auction = Auction(
        title=data.title,
        description=data.description,
        starting_price=data.starting_price,
        category=data.category,
        start_time=data.start_time,
        end_time=data.end_time,
        status=AuctionStatus.UPCOMING,
        created_by=current_user.id
    )
    db.add(auction)
    db.commit()
    db.refresh(auction)
    return auction


def get_auction(db: Session, auction_id: int) -> Auction:
    """Fetch a single auction by ID or raise 404."""
    auction = db.query(Auction).filter(Auction.id == auction_id).first()
    if not auction:
        raise NotFoundException("Auction")
    return auction


def list_auctions(
    db: Session,
    search: Optional[str] = None,
    category: Optional[AuctionCategory] = None,
    status: Optional[AuctionStatus] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    skip: int = 0,
    limit: int = 50
) -> tuple[list[Auction], int]:
    """List auctions with optional search and filters."""
    query = db.query(Auction)

    if search:
        query = query.filter(
            or_(
                Auction.title.ilike(f"%{search}%"),
                Auction.description.ilike(f"%{search}%")
            )
        )

    if category:
        query = query.filter(Auction.category == category)

    if status:
        query = query.filter(Auction.status == status)

    if min_price is not None:
        query = query.filter(
            or_(Auction.current_highest_bid >= min_price, Auction.starting_price >= min_price)
        )

    if max_price is not None:
        query = query.filter(
            or_(Auction.current_highest_bid <= max_price, Auction.starting_price <= max_price)
        )

    total = query.count()
    items = query.order_by(Auction.created_at.desc()).offset(skip).limit(limit).all()
    return items, total


def update_auction(db: Session, auction_id: int, data: AuctionUpdate, current_user: User) -> Auction:
    """Update an auction. Only the creator or an Admin can update it."""
    auction = get_auction(db, auction_id)

    if auction.created_by != current_user.id and current_user.role != UserRole.ADMIN:
        raise ForbiddenException("You can only update your own auctions")

    if auction.status == AuctionStatus.COMPLETED:
        raise BadRequestException("Cannot update a completed auction")

    # Prevent changing the starting price if bids already exist
    if data.starting_price is not None and auction.current_highest_bid is not None:
        raise BadRequestException("Cannot change starting price after bids have been placed")

    update_data = data.model_dump(exclude_unset=True)

    # ✅ FIX: When marking as COMPLETED, resolve the winner from bids
    if update_data.get("status") == AuctionStatus.COMPLETED:
        winning_bid = (
            db.query(Bid)
            .filter(Bid.auction_id == auction_id, Bid.is_winning == True)  # noqa: E712
            .first()
        )
        if winning_bid:
            auction.winner_id = winning_bid.user_id
            auction.winning_bid = winning_bid.amount
            auction.completed_at = datetime.now(timezone.utc)
        else:
            # No bids were placed — complete with no winner
            auction.completed_at = datetime.now(timezone.utc)

    for field, value in update_data.items():
        setattr(auction, field, value)

    db.commit()
    db.refresh(auction)
    return auction


def cancel_auction(db: Session, auction_id: int, current_user: User) -> Auction:
    """Cancel (soft-delete) an auction. Only creator or Admin."""
    auction = get_auction(db, auction_id)

    if auction.created_by != current_user.id and current_user.role != UserRole.ADMIN:
        raise ForbiddenException("You can only cancel your own auctions")

    if auction.status == AuctionStatus.COMPLETED:
        raise BadRequestException("Cannot cancel a completed auction")

    auction.status = AuctionStatus.CANCELLED
    db.commit()
    db.refresh(auction)
    return auction


def suspend_auction(db: Session, auction_id: int) -> Auction:
    """Admin-only: suspend an active auction."""
    auction = get_auction(db, auction_id)
    auction.status = AuctionStatus.SUSPENDED
    db.commit()
    db.refresh(auction)
    return auction


def complete_auction(db: Session, auction_id: int) -> Auction:
    """Admin-only: finalize an auction and declare the winner."""
    auction = get_auction(db, auction_id)

    if auction.status != AuctionStatus.ACTIVE:
        raise BadRequestException(f"Only ACTIVE auctions can be completed. Current status: {auction.status.value}")

    winning_bid = (
        db.query(Bid)
        .filter(Bid.auction_id == auction_id, Bid.is_winning == True)  # noqa: E712
        .first()
    )

    if winning_bid:
        auction.winner_id = winning_bid.user_id
        auction.winning_bid = winning_bid.amount

    auction.status = AuctionStatus.COMPLETED
    auction.completed_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(auction)
    return auction
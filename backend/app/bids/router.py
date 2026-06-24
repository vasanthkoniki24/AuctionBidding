from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.bids.schemas import BidCreate, BidResponse, BidListResponse
from app.bids import service
from app.auth.dependencies import get_current_user
from app.auth.models import User
from app.auctions.schemas import AuctionResponse

router = APIRouter(prefix="/bids", tags=["Bids"])


@router.post("", response_model=BidResponse, status_code=201)
def place_bid(
    data: BidCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Place a bid on an active auction.
    Bid must be higher than the current highest bid or starting price.
    """
    return service.place_bid(db, data, current_user)


@router.get("/{auction_id}", response_model=BidListResponse)
def get_auction_bids(
    auction_id: int,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all bids for a specific auction ordered by amount descending."""
    items, total = service.get_auction_bids(db, auction_id, skip, limit)
    return {"total": total, "items": items}


@router.get("/user/history", response_model=BidListResponse)
def get_my_bids(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all bids placed by the currently authenticated user."""
    items, total = service.get_user_bids(db, current_user.id, skip, limit)
    return {"total": total, "items": items}


@router.get("/user/won", response_model=list[AuctionResponse])
def get_won_auctions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all auctions won by the currently authenticated user."""
    return service.get_won_auctions(db, current_user.id)


@router.get("/user/participated", response_model=list[AuctionResponse])
def get_participated_auctions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all auctions the current user has participated in."""
    return service.get_participated_auctions(db, current_user.id)
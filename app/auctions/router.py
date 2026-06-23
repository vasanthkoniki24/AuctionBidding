from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.database import get_db
from app.auctions.schemas import (
    AuctionCreate, AuctionUpdate, AuctionResponse,
    AuctionDetailResponse, AuctionListResponse
)
from app.auctions.models import AuctionStatus, AuctionCategory
from app.auctions import service
from app.auth.dependencies import get_current_user
from app.core.permissions import require_admin
from app.auth.models import User

router = APIRouter(prefix="/auctions", tags=["Auctions"])


@router.post("", response_model=AuctionResponse, status_code=201)
def create_auction(
    data: AuctionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new auction. Any authenticated user can create one."""
    return service.create_auction(db, data, current_user)


@router.get("", response_model=AuctionListResponse)
def list_auctions(
    search: Optional[str] = Query(None, description="Search by title or description"),
    category: Optional[AuctionCategory] = Query(None),
    status: Optional[AuctionStatus] = Query(None),
    min_price: Optional[float] = Query(None, ge=0),
    max_price: Optional[float] = Query(None, ge=0),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List auctions with search and filters (title, category, status, price range)."""
    items, total = service.list_auctions(
        db, search, category, status, min_price, max_price, skip, limit
    )
    return {"total": total, "items": items}


@router.get("/{auction_id}", response_model=AuctionDetailResponse)
def get_auction(
    auction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get full details of a single auction including creator and winner."""
    return service.get_auction(db, auction_id)


@router.put("/{auction_id}", response_model=AuctionResponse)
def update_auction(
    auction_id: int,
    data: AuctionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update an auction. Only the creator or an Admin can update it."""
    return service.update_auction(db, auction_id, data, current_user)


@router.delete("/{auction_id}", response_model=AuctionResponse)
def cancel_auction(
    auction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Cancel an auction. Only the creator or an Admin can cancel it."""
    return service.cancel_auction(db, auction_id, current_user)


@router.post("/{auction_id}/suspend", response_model=AuctionResponse)
def suspend_auction(
    auction_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    """Admin-only: suspend an auction (e.g. for policy violation)."""
    return service.suspend_auction(db, auction_id)


@router.post("/{auction_id}/complete", response_model=AuctionDetailResponse)
def complete_auction(
    auction_id: int,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin)
):
    """Admin-only: stop bidding and finalize the winner."""
    return service.complete_auction(db, auction_id)
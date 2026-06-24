from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class BidCreate(BaseModel):
    auction_id: int
    amount: float = Field(..., gt=0, description="Bid amount must be greater than 0")


class BidderInfo(BaseModel):
    id: int
    full_name: str

    class Config:
        from_attributes = True


class BidResponse(BaseModel):
    id: int
    auction_id: int
    user_id: int
    amount: float
    is_winning: bool
    created_at: datetime
    bidder: Optional[BidderInfo] = None

    class Config:
        from_attributes = True


class BidListResponse(BaseModel):
    total: int
    items: list[BidResponse]
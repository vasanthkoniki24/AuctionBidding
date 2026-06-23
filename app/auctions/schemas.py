from pydantic import BaseModel, Field, model_validator
from typing import Optional
from datetime import datetime, timezone
from app.auctions.models import AuctionStatus, AuctionCategory


class AuctionCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=200)
    description: str = Field(..., min_length=10)
    starting_price: float = Field(..., gt=0)
    category: AuctionCategory = AuctionCategory.OTHER
    start_time: datetime
    end_time: datetime

    @model_validator(mode='after')
    def end_after_start(self):
        # Ensure start_time is timezone-aware
        start = self.start_time
        if start.tzinfo is None:
            start = start.replace(tzinfo=timezone.utc)
            
        # Ensure end_time is timezone-aware
        end = self.end_time
        if end.tzinfo is None:
            end = end.replace(tzinfo=timezone.utc)

        if end <= start:
            raise ValueError("end_time must be after start_time")
        return self


class AuctionUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=3, max_length=200)
    description: Optional[str] = Field(None, min_length=10)
    starting_price: Optional[float] = Field(None, gt=0)
    category: Optional[AuctionCategory] = None
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    status: Optional[AuctionStatus] = None


class CreatorInfo(BaseModel):
    id: int
    full_name: str

    class Config:
        from_attributes = True


class WinnerInfo(BaseModel):
    id: int
    full_name: str

    class Config:
        from_attributes = True


class AuctionResponse(BaseModel):
    id: int
    title: str
    description: str
    starting_price: float
    current_highest_bid: Optional[float]
    category: AuctionCategory
    status: AuctionStatus
    start_time: datetime
    end_time: datetime
    winner_id: Optional[int]
    winning_bid: Optional[float]
    completed_at: Optional[datetime]
    created_by: int
    created_at: datetime

    class Config:
        from_attributes = True


class AuctionDetailResponse(AuctionResponse):
    creator: Optional[CreatorInfo] = None
    winner: Optional[WinnerInfo] = None


class AuctionListResponse(BaseModel):
    total: int
    items: list[AuctionResponse]
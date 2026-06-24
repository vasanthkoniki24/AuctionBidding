import enum
from datetime import datetime,timezone
from sqlalchemy import Column, Integer, String, Float, DateTime, Enum, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.database import Base


class AuctionStatus(str, enum.Enum):
    UPCOMING = "UPCOMING"
    ACTIVE = "ACTIVE"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"
    SUSPENDED = "SUSPENDED"


class AuctionCategory(str, enum.Enum):
    ELECTRONICS = "ELECTRONICS"
    FASHION = "FASHION"
    ART = "ART"
    COLLECTIBLES = "COLLECTIBLES"
    VEHICLES = "VEHICLES"
    REAL_ESTATE = "REAL_ESTATE"
    OTHER = "OTHER"


class Auction(Base):
    __tablename__ = "auctions"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False, index=True)
    description = Column(Text, nullable=False)
    starting_price = Column(Float, nullable=False)
    current_highest_bid = Column(Float, nullable=True, default=None)
    category = Column(Enum(AuctionCategory), nullable=False, default=AuctionCategory.OTHER, index=True)
    status = Column(Enum(AuctionStatus), nullable=False, default=AuctionStatus.UPCOMING, index=True)

    start_time = Column(DateTime, nullable=False)
    end_time = Column(DateTime, nullable=False)

    # Winner details — filled in by Account 4's auction_closer task
    winner_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    winning_bid = Column(Float, nullable=True)
    completed_at = Column(DateTime, nullable=True)

    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))
    # Relationships
    creator = relationship("User", back_populates="auctions", foreign_keys=[created_by])
    winner = relationship("User", foreign_keys=[winner_id])
    bids = relationship("Bid", back_populates="auction", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<Auction {self.title} ({self.status})>"
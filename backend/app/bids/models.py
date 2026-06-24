from datetime import datetime, timezone  # <-- Added timezone
from sqlalchemy import Column, Integer, Float, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from app.database import Base


class Bid(Base):
    __tablename__ = "bids"

    id = Column(Integer, primary_key=True, index=True)
    auction_id = Column(Integer, ForeignKey("auctions.id"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    amount = Column(Float, nullable=False)
    is_winning = Column(Boolean, default=False)
    
    # Updated to use timezone-aware datetime
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    # Relationships
    auction = relationship("Auction", back_populates="bids")
    bidder = relationship("User", back_populates="bids", foreign_keys=[user_id])

    def __repr__(self):
        return f"<Bid {self.amount} on Auction {self.auction_id} by User {self.user_id}>"
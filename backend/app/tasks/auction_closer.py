import asyncio
import logging
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.auctions.models import Auction, AuctionStatus
from app.bids.models import Bid
from app.websocket.connection_manager import manager
from app.websocket.events import auction_ended_event

logger = logging.getLogger(__name__)

async def close_expired_auctions():
    """
    Background task that continuously checks for expired auctions,
    assigns the winner, updates the database, and broadcasts the event.
    """
    while True:
        db: Session = SessionLocal()
        try:
            now = datetime.now(timezone.utc)
            
            # Fetch and lock expired, active auctions
            # skip_locked=True ensures multiple workers don't clash
            expired_auctions = db.query(Auction).filter(
                Auction.status == AuctionStatus.ACTIVE,
                Auction.end_time <= now
            ).with_for_update(skip_locked=True).all()

            for auction in expired_auctions:
                # 1. Mark as completed
                auction.status = AuctionStatus.COMPLETED
                auction.completed_at = now
                
                # 2. Find the winning bid
                winning_bid = db.query(Bid).filter(
                    Bid.auction_id == auction.id,
                    Bid.is_winning == True
                ).first()
                
                winner_name = None
                if winning_bid:
                    auction.winner_id = winning_bid.user_id
                    auction.winning_bid = winning_bid.amount
                    # Fetch bidder name for broadcast
                    winner_name = winning_bid.bidder.full_name
                    
                db.add(auction)
                db.commit()
                
                # 3. Broadcast to all users in the WebSocket room
                await manager.broadcast(
                    auction.id,
                    auction_ended_event(
                        auction_id=auction.id,
                        title=auction.title,
                        winner_name=winner_name,
                        winning_bid=auction.winning_bid
                    )
                )
                logger.info(f"Successfully closed auction ID: {auction.id}")

        except Exception as e:
            logger.error(f"Error in auction closer task: {e}")
            db.rollback()
        finally:
            db.close()
            
        # Sleep for 10 seconds before checking again
        await asyncio.sleep(10)
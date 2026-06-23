import pytest
from datetime import datetime, timedelta, timezone
from app.auth.models import User
from app.auctions.models import Auction, AuctionStatus
from app.bids.schemas import BidCreate
from app.bids.service import place_bid
from app.core.exceptions import BadRequestException, ForbiddenException

def create_test_user(db, email="test@test.com"):
    user = User(full_name="Test User", email=email, password_hash="hash")
    db.add(user)
    db.commit()
    return user

def create_test_auction(db, creator_id, starting_price=10.0):
    now = datetime.now(timezone.utc)
    auction = Auction(
        title="Test Item",
        description="A great item",
        starting_price=starting_price,
        start_time=now - timedelta(days=1),
        end_time=now + timedelta(days=1),
        status=AuctionStatus.ACTIVE,
        created_by=creator_id
    )
    db.add(auction)
    db.commit()
    return auction

def test_cannot_bid_on_own_auction(db_session):
    user = create_test_user(db_session)
    auction = create_test_auction(db_session, creator_id=user.id)
    
    bid_data = BidCreate(auction_id=auction.id, amount=20.0)
    
    with pytest.raises(ForbiddenException, match="You cannot bid on your own auction"):
        place_bid(db_session, bid_data, user)

def test_bid_must_be_higher_than_current_highest(db_session):
    creator = create_test_user(db_session, email="creator@test.com")
    bidder = create_test_user(db_session, email="bidder@test.com")
    auction = create_test_auction(db_session, creator_id=creator.id, starting_price=50.0)
    
    # Bid equal to starting price should fail
    bid_data_fail = BidCreate(auction_id=auction.id, amount=50.0)
    with pytest.raises(BadRequestException, match="Bid amount must be greater"):
        place_bid(db_session, bid_data_fail, bidder)
        
    # Valid bid should succeed
    bid_data_pass = BidCreate(auction_id=auction.id, amount=55.0)
    new_bid = place_bid(db_session, bid_data_pass, bidder)
    
    assert new_bid.amount == 55.0
    assert new_bid.is_winning is True
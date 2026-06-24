from datetime import datetime, timezone


def bid_placed_event(auction_id: int, bid_amount: float, bidder_name: str, bid_id: int) -> dict:
    """Broadcast when a new bid is placed."""
    return {
        "event": "BID_PLACED",
        "auction_id": auction_id,
        "data": {
            "bid_id": bid_id,
            "amount": bid_amount,
            "bidder": bidder_name,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
    }


def auction_started_event(auction_id: int, title: str) -> dict:
    """Broadcast when an auction transitions to ACTIVE."""
    return {
        "event": "AUCTION_STARTED",
        "auction_id": auction_id,
        "data": {
            "title": title,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
    }


def auction_ended_event(
    auction_id: int,
    title: str,
    winner_name: str | None,
    winning_bid: float | None
) -> dict:
    """Broadcast when an auction is completed by the auto-closer task."""
    return {
        "event": "AUCTION_ENDED",
        "auction_id": auction_id,
        "data": {
            "title": title,
            "winner": winner_name,
            "winning_bid": winning_bid or 0,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
    }


def user_outbid_event(auction_id: int, new_amount: float, new_bidder: str) -> dict:
    """Broadcast when a user has been outbid."""
    return {
        "event": "USER_OUTBID",
        "auction_id": auction_id,
        "data": {
            "new_highest_bid": new_amount,
            "outbid_by": new_bidder,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
    }


def error_event(message: str) -> dict:
    """Send an error message to a single connection."""
    return {
        "event": "ERROR",
        "data": {
            "message": message,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
    }


def connected_event(auction_id: int, active_connections: int) -> dict:
    """Send on successful WebSocket connection."""
    return {
        "event": "CONNECTED",
        "auction_id": auction_id,
        "data": {
            "message": "Connected to auction room",
            "active_connections": active_connections,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
    }
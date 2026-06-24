import json
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query, HTTPException
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.websocket.connection_manager import manager
from app.websocket.events import (
    bid_placed_event, connected_event, error_event
)
from app.auth.dependencies import get_current_user_ws
from app.bids.schemas import BidCreate
from app.bids.service import place_bid

router = APIRouter(tags=["WebSocket"])


@router.websocket("/ws/auctions/{auction_id}")
async def auction_websocket(
    websocket: WebSocket,
    auction_id: int,
    token: str = Query(..., description="JWT token for authentication")
):
    """
    WebSocket endpoint for real-time auction bidding.

    Connect: ws://localhost:8000/ws/auctions/{auction_id}?token=<jwt>

    Send JSON to place a bid:
    {
        "action": "place_bid",
        "amount": 150.00
    }
    """
    db: Session = SessionLocal()

    try:
        # Authenticate via JWT token in query param
        user = get_current_user_ws(token, db)
        if not user:
            await websocket.accept()
            await websocket.send_text(
                json.dumps(error_event("Invalid or expired token"))
            )
            await websocket.close(code=4001)
            return

        # Join the auction room
        await manager.connect(websocket, auction_id)
        room_size = manager.get_room_size(auction_id)

        # Notify the connecting user
        await websocket.send_text(
            json.dumps(connected_event(auction_id, room_size))
        )

        # Listen for incoming messages
        while True:
            try:
                raw = await websocket.receive_text()
                data = json.loads(raw)
            except json.JSONDecodeError:
                await websocket.send_text(
                    json.dumps(error_event("Invalid JSON format"))
                )
                continue

            action = data.get("action")

            if action == "place_bid":
                amount = data.get("amount")

                if not amount:
                    await websocket.send_text(
                        json.dumps(error_event("amount is required"))
                    )
                    continue

                try:
                    bid_data = BidCreate(auction_id=auction_id, amount=float(amount))
                    new_bid = place_bid(db, bid_data, user)

                    # Broadcast new bid to all users in the auction room
                    await manager.broadcast(
                        auction_id,
                        bid_placed_event(
                            auction_id=auction_id,
                            bid_amount=new_bid.amount,
                            bidder_name=user.full_name,
                            bid_id=new_bid.id
                        )
                    )

                # NEW: Clean exception handling for custom HTTP Exceptions
                except HTTPException as e:
                    await websocket.send_text(
                        json.dumps(error_event(e.detail))
                    )
                # Fallback for unexpected internal errors
                except Exception as e:
                    await websocket.send_text(
                        json.dumps(error_event("An unexpected server error occurred"))
                    )

            elif action == "ping":
                await websocket.send_text(json.dumps({"event": "PONG"}))

            else:
                await websocket.send_text(
                    json.dumps(error_event(f"Unknown action: {action}"))
                )

    except WebSocketDisconnect:
        await manager.disconnect(websocket, auction_id)

    except Exception as e:
        await manager.disconnect(websocket, auction_id)

    finally:
        db.close()
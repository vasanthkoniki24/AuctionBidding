from fastapi import WebSocket
from typing import Dict, Set
import json
import asyncio


class ConnectionManager:
    """
    Manages all active WebSocket connections grouped by auction_id.
    Thread-safe broadcast to all participants in an auction room.
    """

    def __init__(self):
        # auction_id -> set of connected WebSocket clients
        self.rooms: Dict[int, Set[WebSocket]] = {}
        self._lock = asyncio.Lock()

    async def connect(self, websocket: WebSocket, auction_id: int):
        """Accept a new WebSocket connection and add it to the auction room."""
        await websocket.accept()
        async with self._lock:
            if auction_id not in self.rooms:
                self.rooms[auction_id] = set()
            self.rooms[auction_id].add(websocket)

    async def disconnect(self, websocket: WebSocket, auction_id: int):
        """Remove a WebSocket connection from the auction room."""
        async with self._lock:
            if auction_id in self.rooms:
                self.rooms[auction_id].discard(websocket)
                if not self.rooms[auction_id]:
                    del self.rooms[auction_id]

    async def broadcast(self, auction_id: int, message: dict):
        """
        Broadcast a JSON message to all connections in an auction room.
        Automatically cleans up dead connections.
        """
        if auction_id not in self.rooms:
            return

        dead = set()
        message_text = json.dumps(message, default=str)

        for websocket in self.rooms.get(auction_id, set()).copy():
            try:
                await websocket.send_text(message_text)
            except Exception:
                dead.add(websocket)

        # Clean up dead connections
        async with self._lock:
            for ws in dead:
                self.rooms.get(auction_id, set()).discard(ws)

    def get_room_size(self, auction_id: int) -> int:
        """Return the number of active connections in an auction room."""
        return len(self.rooms.get(auction_id, set()))


# Single shared instance used across the app
manager = ConnectionManager()
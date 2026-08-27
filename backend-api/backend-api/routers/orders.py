"""
Orders — API_Contracts.md section 4

POST /api/orders                        -> { product_id, buyer_id, quantity }
GET  /api/orders?artisan_id=art_123      -> list of orders for that artisan
PUT  /api/orders/{order_id}/status       -> update order status

Implementation note (not a contract change, just internal storage):
Orders only carry product_id/buyer_id/quantity per the contract, but the
"list orders for an artisan" endpoint needs to filter by artisan. To do
that without extra round trips, artisan_id is looked up from the
product at creation time and stored alongside the order doc internally.
It is not a field the app is required to send.
"""

import uuid
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Query

from firebase_setup import db
from models import OrderCreateRequest, OrderStatusUpdateRequest
from routers.errors import ApiError

router = APIRouter()

ORDERS_COLLECTION = "orders"
PRODUCTS_COLLECTION = "products"

VALID_STATUSES = {"pending", "shipped", "delivered"}


@router.post("/api/orders")
def create_order(payload: OrderCreateRequest):
    product_doc = db.collection(PRODUCTS_COLLECTION).document(payload.product_id).get()
    if not product_doc.exists:
        raise ApiError(404, f"Product '{payload.product_id}' not found")

    artisan_id = product_doc.to_dict().get("artisan_id")
    order_id = f"order_{uuid.uuid4().hex[:8]}"

    order_data = {
        "order_id": order_id,
        "product_id": payload.product_id,
        "buyer_id": payload.buyer_id,
        "quantity": payload.quantity,
        "artisan_id": artisan_id,
        "status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
    }

    db.collection(ORDERS_COLLECTION).document(order_id).set(order_data)

    return {"order_id": order_id, "status": "created"}


@router.get("/api/orders")
def list_orders(artisan_id: Optional[str] = Query(default=None)):
    query = db.collection(ORDERS_COLLECTION)
    if artisan_id:
        query = query.where("artisan_id", "==", artisan_id)

    docs = query.get()
    return [doc.to_dict() for doc in docs]


@router.put("/api/orders/{order_id}/status")
def update_order_status(order_id: str, payload: OrderStatusUpdateRequest):
    if payload.status not in VALID_STATUSES:
        raise ApiError(400, f"status must be one of {sorted(VALID_STATUSES)}")

    doc_ref = db.collection(ORDERS_COLLECTION).document(order_id)
    doc = doc_ref.get()
    if not doc.exists:
        raise ApiError(404, f"Order '{order_id}' not found")

    doc_ref.update({"status": payload.status})
    return doc_ref.get().to_dict()

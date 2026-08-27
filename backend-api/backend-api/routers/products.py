"""
Product CRUD — API_Contracts.md section 4

POST   /api/products                -> { product_id, status }
GET    /api/products/{product_id}   -> full product object
GET    /api/products?artisan_id=... -> list of product objects
PUT    /api/products/{product_id}   -> updated product object
DELETE /api/products/{product_id}   -> { product_id, status }
"""

import uuid
from typing import Optional

from fastapi import APIRouter, Query

from firebase_setup import db
from models import ProductCreateRequest, ProductUpdateRequest
from routers.errors import ApiError

router = APIRouter()

PRODUCTS_COLLECTION = "products"


@router.post("/api/products")
def create_product(payload: ProductCreateRequest):
    product_id = f"prod_{uuid.uuid4().hex[:8]}"

    product_data = payload.model_dump()
    product_data["product_id"] = product_id

    db.collection(PRODUCTS_COLLECTION).document(product_id).set(product_data)

    return {"product_id": product_id, "status": "created"}


@router.get("/api/products/{product_id}")
def get_product(product_id: str):
    doc = db.collection(PRODUCTS_COLLECTION).document(product_id).get()
    if not doc.exists:
        raise ApiError(404, f"Product '{product_id}' not found")
    return doc.to_dict()


@router.get("/api/products")
def list_products(artisan_id: Optional[str] = Query(default=None)):
    query = db.collection(PRODUCTS_COLLECTION)
    if artisan_id:
        query = query.where("artisan_id", "==", artisan_id)

    docs = query.get()
    return [doc.to_dict() for doc in docs]


@router.put("/api/products/{product_id}")
def update_product(product_id: str, payload: ProductUpdateRequest):
    doc_ref = db.collection(PRODUCTS_COLLECTION).document(product_id)
    doc = doc_ref.get()
    if not doc.exists:
        raise ApiError(404, f"Product '{product_id}' not found")

    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not updates:
        raise ApiError(400, "No fields provided to update")

    doc_ref.update(updates)
    return doc_ref.get().to_dict()


@router.delete("/api/products/{product_id}")
def delete_product(product_id: str):
    doc_ref = db.collection(PRODUCTS_COLLECTION).document(product_id)
    doc = doc_ref.get()
    if not doc.exists:
        raise ApiError(404, f"Product '{product_id}' not found")

    doc_ref.delete()
    return {"product_id": product_id, "status": "deleted"}

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List

from pricing import suggest_price
from matching import match_buyers

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- request shapes (must match API_Contracts.md sections 5 and 6) ---

class PriceRequest(BaseModel):
    category: str
    material: str
    size: str
    location: str

class MatchRequest(BaseModel):
    product_id: str
    category: str
    location: str
    price: int

# --- endpoints ---

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/api/market/suggest-price")
def price_endpoint(req: PriceRequest):
    try:
        return suggest_price(req.category, req.material, req.size, req.location)
    except Exception:
        return {"error": True, "message": "Could not calculate a price, please try again"}

@app.post("/api/market/match-buyers")
def match_endpoint(req: MatchRequest):
    try:
        return match_buyers(req.product_id, req.category, req.location, req.price)
    except Exception:
        return {"error": True, "message": "Could not find matching buyers, please try again"}
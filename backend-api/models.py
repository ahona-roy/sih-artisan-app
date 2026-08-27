"""
Pydantic models matching API_Contracts.md sections 4 and 7, field-for-field.
Do not rename or add fields here without updating API_Contracts.md and
telling the team first.
"""

from typing import Dict, List, Optional
from pydantic import BaseModel


# ---------- Users / Auth ----------

class SignupRequest(BaseModel):
    name: str
    phone: str
    role: str  # "artisan" | "buyer"
    location: str


class LoginRequest(BaseModel):
    phone: str
    otp: str


class LoginResponse(BaseModel):
    token: str
    user_id: str


# ---------- Products ----------

class ProductCreateRequest(BaseModel):
    artisan_id: str
    image_url: str
    category: str
    material: str
    colors: List[str]
    style: str
    title: Dict[str, str]
    description: Dict[str, str]
    tags: List[str]
    price_suggested: float
    price_final: float
    location: str


class ProductCreateResponse(BaseModel):
    product_id: str
    status: str


class ProductUpdateRequest(BaseModel):
    # All fields optional on update - only send what changes.
    artisan_id: Optional[str] = None
    image_url: Optional[str] = None
    category: Optional[str] = None
    material: Optional[str] = None
    colors: Optional[List[str]] = None
    style: Optional[str] = None
    title: Optional[Dict[str, str]] = None
    description: Optional[Dict[str, str]] = None
    tags: Optional[List[str]] = None
    price_suggested: Optional[float] = None
    price_final: Optional[float] = None
    location: Optional[str] = None


# ---------- Orders ----------

class OrderCreateRequest(BaseModel):
    product_id: str
    buyer_id: str
    quantity: int


class OrderStatusUpdateRequest(BaseModel):
    status: str  # "pending" | "shipped" | "delivered"


# ---------- Analytics ----------

class MonthlySales(BaseModel):
    month: str
    sales: float


class AnalyticsResponse(BaseModel):
    total_views: int
    total_inquiries: int
    total_orders: int
    trending_categories: List[str]
    monthly_sales: List[MonthlySales]


# ---------- Shared error shape ----------

class ErrorResponse(BaseModel):
    error: bool = True
    message: str

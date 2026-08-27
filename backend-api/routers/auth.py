"""
Users / Auth — API_Contracts.md section 4

POST /api/auth/signup  -> { name, phone, role, location }
POST /api/auth/login   -> { phone, otp } -> { token, user_id }

NOTE ON OTP (flagging this, not silently deciding it):
Real Firebase Phone Auth verifies the OTP on the CLIENT via the Firebase
client SDK (reCAPTCHA + SMS), not on a FastAPI backend. Since the contract
wants the backend itself to accept {phone, otp} and hand back a token,
this implementation uses a simple hackathon-friendly mock:
  - signup stores a fixed demo OTP ("123456") against the user
  - login checks the phone exists and the OTP matches, then issues a
    real Firebase custom token for that user
This is a stand-in, not real SMS delivery. If you want actual SMS OTP,
that needs a separate "send OTP" endpoint + client-side Firebase Auth
integration — tell me and I'll add it.
"""

import uuid

from fastapi import APIRouter
from firebase_admin import auth as firebase_auth

from firebase_setup import db
from models import SignupRequest, LoginRequest, LoginResponse
from routers.errors import ApiError

router = APIRouter()

USERS_COLLECTION = "users"
DEMO_OTP = "123456"  # mock OTP for hackathon demo purposes


@router.post("/api/auth/signup")
def signup(payload: SignupRequest):
    if payload.role not in ("artisan", "buyer"):
        raise ApiError(400, "role must be 'artisan' or 'buyer'")

    existing = (
        db.collection(USERS_COLLECTION)
        .where("phone", "==", payload.phone)
        .limit(1)
        .get()
    )
    if existing:
        raise ApiError(409, "A user with this phone number already exists")

    user_id = f"{'art' if payload.role == 'artisan' else 'buy'}_{uuid.uuid4().hex[:8]}"

    db.collection(USERS_COLLECTION).document(user_id).set(
        {
            "user_id": user_id,
            "name": payload.name,
            "phone": payload.phone,
            "role": payload.role,
            "location": payload.location,
            "demo_otp": DEMO_OTP,
        }
    )

    return {"user_id": user_id, "status": "created"}


@router.post("/api/auth/login", response_model=LoginResponse)
def login(payload: LoginRequest):
    matches = (
        db.collection(USERS_COLLECTION)
        .where("phone", "==", payload.phone)
        .limit(1)
        .get()
    )
    if not matches:
        raise ApiError(404, "No user found with this phone number")

    user_doc = matches[0]
    user_data = user_doc.to_dict()

    if payload.otp != user_data.get("demo_otp", DEMO_OTP):
        raise ApiError(401, "Invalid OTP")

    user_id = user_data["user_id"]
    custom_token = firebase_auth.create_custom_token(user_id)

    return LoginResponse(token=custom_token.decode("utf-8"), user_id=user_id)

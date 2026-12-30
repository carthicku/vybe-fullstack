from typing import Any

import razorpay
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.core.config import settings

router = APIRouter(prefix="/payments", tags=["Payments"])

client = razorpay.Client(
    auth=(settings.razorpay_key_id, settings.razorpay_key_secret)
)


class CreateOrderRequest(BaseModel):
    amount: int


class RazorpayVerificationRequest(BaseModel):
    razorpay_payment_id: str
    razorpay_order_id: str
    razorpay_signature: str


@router.post("/create-order")
def create_razorpay_order(payload: CreateOrderRequest):
    try:
        order = client.order.create({
            "amount": payload.amount,
            "currency": "INR",
            "payment_capture": 1,
        })

        return {
            "order_id": order["id"],
            "amount": order["amount"],
            "currency": order["currency"],
            "key_id": settings.razorpay_key_id,
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@router.post("/verify")
def verify_razorpay_payment(payload: RazorpayVerificationRequest):
    try:
        utility = razorpay.Utility(client)
        is_valid = utility.verify_payment_signature({
            "razorpay_payment_id": payload.razorpay_payment_id,
            "razorpay_order_id": payload.razorpay_order_id,
            "razorpay_signature": payload.razorpay_signature,
        })

        if not is_valid:
            raise HTTPException(status_code=400, detail="Invalid Razorpay signature.")

        return {"status": "success", "message": "Payment verified successfully."}
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
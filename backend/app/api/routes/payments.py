import asyncio
import uuid
from decimal import Decimal

import razorpay
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import current_user
from app.core.config import settings
from app.services.email import send_booking_confirmation_email
from app.services.sms_service import send_booking_confirmed_sms
from app.db.session import get_db
from app.models import (
    Booking,
    BookingStatus,
    Payment,
    PaymentStatus,
    Property,
    User,
)


router = APIRouter(
    prefix="/payments",
    tags=["Payments"],
)


class RazorpayVerifyInput(BaseModel):
    booking_id: uuid.UUID
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str


def get_razorpay_client():
    if (
        not settings.RAZORPAY_KEY_ID
        or not settings.RAZORPAY_KEY_SECRET
    ):
        raise HTTPException(
            status_code=500,
            detail="Razorpay credentials are not configured",
        )

    return razorpay.Client(
        auth=(
            settings.RAZORPAY_KEY_ID,
            settings.RAZORPAY_KEY_SECRET,
        )
    )


def check_booking_access(
    booking: Booking,
    user: User | None,
):
    if (
        booking.user_id
        and (
            not user
            or booking.user_id != user.id
        )
    ):
        raise HTTPException(
            status_code=403,
            detail="You cannot access this booking",
        )


@router.post("/razorpay/order/{booking_id}")
async def create_razorpay_order(
    booking_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    user: User | None = Depends(current_user),
):
    booking = await db.get(
        Booking,
        booking_id,
    )

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found",
        )

    check_booking_access(
        booking,
        user,
    )

    if booking.payment_method != "pay_online":
        raise HTTPException(
            status_code=400,
            detail="Booking is not an online payment booking",
        )

    if booking.payment_status == PaymentStatus.PAID:
        raise HTTPException(
            status_code=409,
            detail="Booking is already paid",
        )

    existing_payment = await db.scalar(
        select(Payment)
        .where(
            Payment.booking_id == booking.id,
            Payment.provider == "razorpay",
        )
        .order_by(
            Payment.created_at.desc()
        )
        .limit(1)
    )

    amount_paise = int(
        Decimal(booking.total_amount)
        * 100
    )

    if (
        existing_payment
        and existing_payment.status
        == PaymentStatus.PENDING
        and existing_payment.provider_order_id
    ):
        return {
            "key_id": settings.RAZORPAY_KEY_ID,
            "order_id": existing_payment.provider_order_id,
            "amount": amount_paise,
            "currency": "INR",
            "booking_id": booking.id,
            "booking_number": booking.booking_number,
        }

    client = get_razorpay_client()

    order_data = {
        "amount": amount_paise,
        "currency": "INR",
        "receipt": booking.booking_number,
        "notes": {
            "booking_id": str(booking.id),
            "booking_number": booking.booking_number,
        },
    }

    try:
        razorpay_order = await asyncio.to_thread(
            client.order.create,
            data=order_data,
        )
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail="Unable to create Razorpay order",
        ) from exc

    payment = Payment(
        booking_id=booking.id,
        provider="razorpay",
        provider_order_id=razorpay_order["id"],
        provider_payment_id=None,
        amount=booking.total_amount,
        status=PaymentStatus.PENDING,
        raw_response={
            "order": razorpay_order,
        },
    )

    db.add(payment)

    try:
        await db.commit()
    except Exception:
        await db.rollback()
        raise

    return {
        "key_id": settings.RAZORPAY_KEY_ID,
        "order_id": razorpay_order["id"],
        "amount": razorpay_order["amount"],
        "currency": razorpay_order["currency"],
        "booking_id": booking.id,
        "booking_number": booking.booking_number,
    }

@router.post("/razorpay/verify")
async def verify_razorpay_payment(
    data: RazorpayVerifyInput,
    db: AsyncSession = Depends(get_db),
    user: User | None = Depends(current_user),
):
    booking = await db.get(
        Booking,
        data.booking_id,
    )

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found",
        )

    check_booking_access(
        booking,
        user,
    )

    payment = await db.scalar(
        select(Payment)
        .where(
            Payment.booking_id == booking.id,
            Payment.provider == "razorpay",
            Payment.provider_order_id
            == data.razorpay_order_id,
        )
        .order_by(
            Payment.created_at.desc()
        )
        .limit(1)
    )

    if not payment:
        raise HTTPException(
            status_code=404,
            detail="Razorpay order not found",
        )

    if payment.status == PaymentStatus.PAID:
        return {
            "success": True,
            "booking_id": booking.id,
            "booking_number": booking.booking_number,
            "booking_status": booking.booking_status,
            "payment_status": booking.payment_status,
        }

    client = get_razorpay_client()

    try:
        client.utility.verify_payment_signature(
            {
                "razorpay_order_id":
                    payment.provider_order_id,
                "razorpay_payment_id":
                    data.razorpay_payment_id,
                "razorpay_signature":
                    data.razorpay_signature,
            }
        )
    except Exception as exc:
        raise HTTPException(
            status_code=400,
            detail="Razorpay signature verification failed",
        ) from exc

    try:
        payment_info = await asyncio.to_thread(
            client.payment.fetch,
            data.razorpay_payment_id,
        )
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail="Unable to verify Razorpay payment",
        ) from exc

    expected_amount = int(
        Decimal(booking.total_amount)
        * 100
    )

    if (
        payment_info.get("order_id")
        != payment.provider_order_id
    ):
        raise HTTPException(
            status_code=400,
            detail="Razorpay order mismatch",
        )

    if payment_info.get("amount") != expected_amount:
        raise HTTPException(
            status_code=400,
            detail="Razorpay payment amount mismatch",
        )

    if payment_info.get("currency") != "INR":
        raise HTTPException(
            status_code=400,
            detail="Invalid payment currency",
        )

    if payment_info.get("status") != "captured":
        raise HTTPException(
            status_code=409,
            detail=(
                "Payment is not captured yet. "
                "Enable automatic capture in Razorpay."
            ),
        )

    payment.provider_payment_id = (
        data.razorpay_payment_id
    )

    payment.status = PaymentStatus.PAID

    payment.raw_response = {
        "payment": payment_info,
    }

    booking.payment_status = (
        PaymentStatus.PAID
    )

    booking.booking_status = (
        BookingStatus.CONFIRMED
    )

    try:
        await db.commit()
    except Exception:
        await db.rollback()
        raise

    if booking.guest_email:
        try:
            property_row = await db.get(
                Property,
                booking.property_id,
            )

            await send_booking_confirmation_email(
                recipient=booking.guest_email,
                user_name=booking.guest_name or "Guest",
                booking_number=booking.booking_number,
                property_name=(
                    property_row.name
                    if property_row
                    else "stayluxe Property"
                ),
                check_in=booking.check_in,
                check_out=booking.check_out,
                guests=booking.guest_count,
                rooms=booking.rooms,
                total_amount=booking.total_amount,
                payment_method=booking.payment_method,
            )
        except Exception:
            pass
        if booking.guest_phone:
            try:
                await send_booking_confirmed_sms(
                    mobile_number=booking.guest_phone,
                    booking_id=booking.booking_number,
                    details_url=(
                        f"{settings.FRONTEND_URL.rstrip('/')}/booking/"
                        f"{booking.booking_number}"
                    ),
                )
            except Exception:
                import logging
                logging.getLogger(__name__).exception(
                    "Booking confirmation SMS failed for booking %s",
                    booking.booking_number,
                )

    return {
        "success": True,
        "booking_id": booking.id,
        "booking_number": booking.booking_number,
        "booking_status": booking.booking_status,
        "payment_status": booking.payment_status,
    }
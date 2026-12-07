import re

import httpx

from app.core.config import settings


SPEARUC_URL = "https://login5.spearuc.com/MOBILE_APPS_API/sms_api.php"


def normalize_mobile(mobile: str) -> str:
    digits = re.sub(r"\D", "", mobile or "")
    return digits[-10:]


def validate_mobile(mobile: str) -> bool:
    return bool(
        re.fullmatch(r"[6-9][0-9]{9}", mobile)
    )


async def send_sms(
    mobile_number: str,
    message: str,
    template_id: str,
) -> dict:
    if not mobile_number or not message:
        raise ValueError(
            "Mobile number and message are required"
        )

    mobile = normalize_mobile(mobile_number)

    if not validate_mobile(mobile):
        raise ValueError("Invalid mobile number")

    if not template_id:
        raise ValueError("SMS template ID is missing")

    if not settings.SPEARUC_USERNAME:
        raise ValueError(
            "SpearUC username is not configured"
        )

    if not settings.SPEARUC_PASSWORD:
        raise ValueError(
            "SpearUC password is not configured"
        )

    if not settings.SPEARUC_SENDER_ID:
        raise ValueError(
            "SpearUC sender ID is not configured"
        )

    params = {
        "type": "smsquicksend",
        "user": settings.SPEARUC_USERNAME,
        "pass": settings.SPEARUC_PASSWORD,
        "sender": settings.SPEARUC_SENDER_ID,
        "to_mobileno": mobile,
        "sms_text": message,
        "t_id": template_id,
    }

    print(
        "📤 SpearUC SMS REQUEST:",
        {
            "mobile": mobile,
            "template_id": template_id,
            "message": message,
        },
    )

    async with httpx.AsyncClient(timeout=15.0) as client:
        response = await client.get(
            SPEARUC_URL,
            params=params,
        )

        print(
            "📩 SpearUC HTTP STATUS:",
            response.status_code,
        )

        print(
            "📩 SpearUC RAW RESPONSE:",
            response.text,
        )

        response.raise_for_status()

        try:
            data = response.json()
        except ValueError:
            raise RuntimeError(
                f"Invalid SMS provider response: {response.text}"
            )

    status = str(
        data.get("status", "")
    ).lower()

    if status != "success":
        raise RuntimeError(
            data.get("Message")
            or data.get("message")
            or "SMS sending failed"
        )

    return data


async def send_otp_sms(
    mobile_number: str,
    otp: str,
) -> bool:
    if not mobile_number or not otp:
        raise ValueError(
            "Mobile number and OTP are required"
        )

    message = (
        f"Your stayluxe OTP is {otp}. It is valid for 2 minutes. Please do not share this OTP with anyone. - www.stayluxe.net"
    )

    await send_sms(
        mobile_number=mobile_number,
        message=message,
        template_id=settings.SPEARUC_OTP_TEMPLATE_ID,
    )

    return True


async def send_booking_confirmed_sms(
    mobile_number: str,
    booking_id: str,
    details_url: str,
) -> bool:
    message = (
        f"Confirmed ! Booking ID : {booking_id}\n"
        f"Click for the details : {details_url}\n"
        "-stayluxe"
    )

    await send_sms(
        mobile_number=mobile_number,
        message=message,
        template_id=settings.SPEARUC_BOOKING_CONFIRMED_ID,
    )

    return True


async def send_booking_cancelled_sms(
    mobile_number: str,
    booking_id: str,
    details_url: str,
) -> bool:
    message = (
        f"Cancelled ! Booking ID : {booking_id}\n"
        f"Click for the details : {details_url}\n"
        "- stayluxe"
    )

    await send_sms(
        mobile_number=mobile_number,
        message=message,
        template_id=settings.SPEARUC_BOOKING_CANCELLED_ID,
    )

    return True
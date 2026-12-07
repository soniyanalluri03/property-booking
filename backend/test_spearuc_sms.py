import asyncio

from app.services.sms_service import (
    send_otp_sms,
    send_booking_confirmed_sms,
    send_booking_cancelled_sms,
)


MOBILE_NUMBER = "9848508925"


async def main():
    print("\n===== TEST 1: OTP SMS =====")

    try:
        result = await send_otp_sms(
            mobile_number=MOBILE_NUMBER,
            otp="123456",
        )
        print("✅ OTP SMS SUCCESS:", result)
    except Exception as error:
        print("❌ OTP SMS FAILED:", error)

    print("\n===== TEST 2: BOOKING CONFIRMED SMS =====")

    try:
        result = await send_booking_confirmed_sms(
            mobile_number=MOBILE_NUMBER,
            booking_id="TEST123456",
            details_url="https://stayluxe.net/booking/TEST123456",
        )
        print("✅ CONFIRMED SMS SUCCESS:", result)
    except Exception as error:
        print("❌ CONFIRMED SMS FAILED:", error)

    print("\n===== TEST 3: BOOKING CANCELLED SMS =====")

    try:
        result = await send_booking_cancelled_sms(
            mobile_number=MOBILE_NUMBER,
            booking_id="TEST123456",
            details_url="https://stayluxe.net/booking/TEST123456",
        )
        print("✅ CANCELLED SMS SUCCESS:", result)
    except Exception as error:
        print("❌ CANCELLED SMS FAILED:", error)


if __name__ == "__main__":
    asyncio.run(main())
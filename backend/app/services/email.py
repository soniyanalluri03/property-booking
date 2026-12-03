import asyncio
import smtplib
from email.message import EmailMessage

from app.core.config import settings


def _send_email_sync(
    recipient: str,
    subject: str,
    html_content: str
) -> None:
    message = EmailMessage()

    message["Subject"] = subject
    message["From"] = (
        f"{settings.SMTP_FROM_NAME} "
        f"<{settings.SMTP_FROM_EMAIL}>"
    )
    message["To"] = recipient

    message.set_content(
        "Your email client does not support HTML messages."
    )

    html_part = message.add_alternative(
        html_content,
        subtype="html"
    )

    # SMTP sending must remain outside the try/except.
    with smtplib.SMTP(
        settings.SMTP_HOST,
        settings.SMTP_PORT,
        timeout=30
    ) as smtp:
        smtp.ehlo()
        smtp.starttls()
        smtp.ehlo()
        smtp.login(
            settings.SMTP_USERNAME,
            settings.SMTP_PASSWORD
        )
        smtp.send_message(message)

    print(f"Email successfully sent to {recipient}")


async def send_verification_email(
    recipient: str,
    user_name: str,
    otp: str
) -> None:
    subject = "Verify your StayLuxe email"

    html_content = f"""
    <!DOCTYPE html>
    <html>
    <body style="
        margin:0;
        padding:0;
        background:#f3f7fc;
        font-family:Arial,Helvetica,sans-serif;
        color:#1f2937;
    ">
        <table width="100%" cellpadding="0" cellspacing="0" border="0"
            style="background:#f3f7fc;padding:32px 16px;">
            <tr>
                <td align="center">

                    <table width="100%" cellpadding="0" cellspacing="0"
                        border="0"
                        style="
                            max-width:620px;
                            background:#ffffff;
                            border-radius:16px;
                            overflow:hidden;
                            box-shadow:0 8px 30px rgba(0,53,102,0.10);
                        ">

                        <tr>
                            <td style="
                                background:#20244c;
                                padding:24px 32px;
                                text-align:center;
                            ">
                                <div style="
                                    color:#ffffff;
                                    font-family:Arial,Helvetica,sans-serif;
                                    font-size:25px;
                                    line-height:1.2;
                                    font-weight:800;
                                    letter-spacing:1.2px;
                                    text-align:center;
                                ">
                                    StayLuxe
                                </div>
                                <div style="
                                    margin-top:7px;
                                    color:#dbeafe;
                                    font-size:11px;
                                    letter-spacing:2px;
                                    text-transform:uppercase;
                                    text-align:center;
                                ">
                                    STAYS THAT FEEL LIKE HOME
                                </div>
                            </td>
                        </tr>

                        <tr>
                            <td style="padding:36px 36px 30px;">

                                <div style="
                                    display:inline-block;
                                    background:#eff6ff;
                                    color:#078BDA;
                                    padding:7px 12px;
                                    border-radius:20px;
                                    font-size:12px;
                                    font-weight:700;
                                ">
                                    EMAIL VERIFICATION
                                </div>

                                <h1 style="
                                    margin:18px 0 10px;
                                    color:#20244c;
                                    font-size:26px;
                                    line-height:1.3;
                                ">
                                    Verify your email
                                </h1>

                                <p style="
                                    margin:0 0 10px;
                                    font-size:15px;
                                    line-height:1.7;
                                    color:#64748b;
                                ">
                                    Hello <strong style="color:#1f2937;">
                                        {user_name}
                                    </strong>,
                                </p>

                                <p style="
                                    margin:0;
                                    font-size:15px;
                                    line-height:1.7;
                                    color:#64748b;
                                ">
                                    Use the verification code below to
                                    confirm your email address and continue
                                    using your StayLuxe account.
                                </p>

                                <table width="100%" cellpadding="0"
                                    cellspacing="0" border="0"
                                    style="margin:28px 0;">
                                    <tr>
                                        <td align="center"
                                            style="
                                                background:#f8fbff;
                                                border:1px solid #dbe7f3;
                                                border-radius:14px;
                                                padding:24px;
                                            ">
                                            <div style="
                                                font-size:12px;
                                                color:#64748b;
                                                font-weight:600;
                                                text-transform:uppercase;
                                                letter-spacing:1px;
                                                margin-bottom:10px;
                                            ">
                                                Verification Code
                                            </div>

                                            <div style="
                                                color:#20244c;
                                                font-size:34px;
                                                font-weight:800;
                                                letter-spacing:9px;
                                            ">
                                                {otp}
                                            </div>
                                        </td>
                                    </tr>
                                </table>

                                <p style="
                                    margin:0;
                                    font-size:13px;
                                    line-height:1.6;
                                    color:#64748b;
                                    text-align:center;
                                ">
                                    This code expires in
                                    <strong style="color:#20244c;">
                                        {settings.EMAIL_VERIFICATION_TTL_MINUTES}
                                        minutes
                                    </strong>.
                                </p>

                                <div style="
                                    margin-top:26px;
                                    padding:14px 16px;
                                    background:#eff6ff;
                                    border-left:4px solid #078BDA;
                                    border-radius:8px;
                                    color:#1e40af;
                                    font-size:13px;
                                    line-height:1.6;
                                ">
                                    If you did not request this verification
                                    code, you can safely ignore this email.
                                </div>

                            </td>
                        </tr>

                        <tr>
                            <td style="
                                padding:22px 36px;
                                background:#f8fbff;
                                border-top:1px solid #dbe7f3;
                                text-align:center;
                            ">
                                <p style="
                                    margin:0;
                                    color:#64748b;
                                    font-size:12px;
                                    line-height:1.6;
                                ">
                                    Need help? Contact StayLuxe Support.
                                </p>

                                <p style="
                                    margin:6px 0 0;
                                    color:#20244c;
                                    font-size:13px;
                                    font-weight:700;
                                ">
                                    StayLuxe Team
                                </p>
                            </td>
                        </tr>

                    </table>

                </td>
            </tr>
        </table>
    </body>
    </html>
    """

    await asyncio.to_thread(
        _send_email_sync,
        recipient,
        subject,
        html_content
    )


async def send_booking_confirmation_email(
    recipient: str,
    user_name: str,
    booking_number: str,
    property_name: str,
    check_in,
    check_out,
    guests: int,
    rooms: int | None,
    total_amount,
    payment_method: str | None,
) -> None:
    subject = f"StayLuxe Booking Confirmation - {booking_number}"

    room_row = f"""
        <tr>
            <td style="
                padding:12px 0;
                color:#64748b;
                font-size:14px;
                border-bottom:1px solid #e8eef6;
            ">
                Rooms
            </td>
            <td style="
                padding:12px 0;
                color:#1f2937;
                font-size:14px;
                font-weight:700;
                text-align:right;
                border-bottom:1px solid #e8eef6;
            ">
                {rooms}
            </td>
        </tr>
    """ if rooms else ""

    html_content = f"""
    <!DOCTYPE html>
    <html>
    <body style="
        margin:0;
        padding:0;
        background:#f3f7fc;
        font-family:Arial,Helvetica,sans-serif;
        color:#1f2937;
    ">
        <table width="100%" cellpadding="0" cellspacing="0" border="0"
            style="background:#f3f7fc;padding:32px 16px;">
            <tr>
                <td align="center">

                    <table width="100%" cellpadding="0" cellspacing="0"
                        border="0"
                        style="
                            max-width:620px;
                            background:#ffffff;
                            border-radius:16px;
                            overflow:hidden;
                            box-shadow:0 8px 30px rgba(0,53,102,0.10);
                        ">

                        <tr>
                            <td style="
                                background:#20244c;
                                padding:24px 32px;
                                text-align:center;
                            ">
                                <div style="
                                    color:#ffffff;
                                    font-family:Arial,Helvetica,sans-serif;
                                    font-size:25px;
                                    line-height:1.2;
                                    font-weight:800;
                                    letter-spacing:1.2px;
                                    text-align:center;
                                ">
                                    StayLuxe
                                </div>
                                <div style="
                                    margin-top:7px;
                                    color:#dbeafe;
                                    font-size:11px;
                                    letter-spacing:2px;
                                    text-transform:uppercase;
                                    text-align:center;
                                ">
                                    STAYS THAT FEEL LIKE HOME
                                </div>
                            </td>
                        </tr>

                        <tr>
                            <td style="padding:34px 36px 30px;">

                                <div style="
                                    text-align:center;
                                    margin-bottom:24px;
                                ">
                                    <div style="
                                        width:54px;
                                        height:54px;
                                        line-height:54px;
                                        margin:0 auto 14px;
                                        background:#eaf5fd;
                                        color:#078BDA;
                                        border-radius:50%;
                                        font-size:28px;
                                        font-weight:700;
                                    ">
                                        ✓
                                    </div>

                                    <h1 style="
                                        margin:0;
                                        color:#20244c;
                                        font-size:27px;
                                        line-height:1.3;
                                    ">
                                        Booking Confirmed
                                    </h1>

                                    <p style="
                                        margin:9px 0 0;
                                        color:#64748b;
                                        font-size:14px;
                                        line-height:1.6;
                                    ">
                                        Your StayLuxe reservation is confirmed.
                                    </p>
                                </div>

                                <table width="100%" cellpadding="0"
                                    cellspacing="0" border="0"
                                    style="
                                        margin-bottom:24px;
                                        background:#f8fbff;
                                        border:1px solid #dbe7f3;
                                        border-radius:12px;
                                    ">
                                    <tr>
                                        <td style="padding:18px 20px;">

                                            <div style="
                                                color:#64748b;
                                                font-size:11px;
                                                font-weight:700;
                                                text-transform:uppercase;
                                                letter-spacing:1px;
                                            ">
                                                Booking Number
                                            </div>

                                            <div style="
                                                margin-top:5px;
                                                color:#20244c;
                                                font-size:18px;
                                                font-weight:800;
                                            ">
                                                {booking_number}
                                            </div>

                                        </td>
                                    </tr>
                                </table>

                                <p style="
                                    margin:0 0 6px;
                                    color:#64748b;
                                    font-size:14px;
                                ">
                                    Hello <strong style="color:#1f2937;">
                                        {user_name}
                                    </strong>,
                                </p>

                                <p style="
                                    margin:0 0 24px;
                                    color:#64748b;
                                    font-size:14px;
                                    line-height:1.7;
                                ">
                                    Thank you for choosing StayLuxe.
                                    Here are your booking details.
                                </p>

                                <div style="
                                    color:#20244c;
                                    font-size:16px;
                                    font-weight:800;
                                    margin-bottom:10px;
                                ">
                                    Reservation Details
                                </div>

                                <table width="100%" cellpadding="0"
                                    cellspacing="0" border="0"
                                    style="
                                        border-top:1px solid #e8eef6;
                                        margin-bottom:24px;
                                    ">

                                    <tr>
                                        <td style="
                                            padding:12px 0;
                                            color:#64748b;
                                            font-size:14px;
                                            border-bottom:1px solid #e8eef6;
                                        ">
                                            Property
                                        </td>
                                        <td style="
                                            padding:12px 0;
                                            color:#1f2937;
                                            font-size:14px;
                                            font-weight:700;
                                            text-align:right;
                                            border-bottom:1px solid #e8eef6;
                                        ">
                                            {property_name}
                                        </td>
                                    </tr>

                                    <tr>
                                        <td style="
                                            padding:12px 0;
                                            color:#64748b;
                                            font-size:14px;
                                            border-bottom:1px solid #e8eef6;
                                        ">
                                            Check-in
                                        </td>
                                        <td style="
                                            padding:12px 0;
                                            color:#1f2937;
                                            font-size:14px;
                                            font-weight:700;
                                            text-align:right;
                                            border-bottom:1px solid #e8eef6;
                                        ">
                                            {check_in}
                                        </td>
                                    </tr>

                                    <tr>
                                        <td style="
                                            padding:12px 0;
                                            color:#64748b;
                                            font-size:14px;
                                            border-bottom:1px solid #e8eef6;
                                        ">
                                            Check-out
                                        </td>
                                        <td style="
                                            padding:12px 0;
                                            color:#1f2937;
                                            font-size:14px;
                                            font-weight:700;
                                            text-align:right;
                                            border-bottom:1px solid #e8eef6;
                                        ">
                                            {check_out}
                                        </td>
                                    </tr>

                                    <tr>
                                        <td style="
                                            padding:12px 0;
                                            color:#64748b;
                                            font-size:14px;
                                            border-bottom:1px solid #e8eef6;
                                        ">
                                            Guests
                                        </td>
                                        <td style="
                                            padding:12px 0;
                                            color:#1f2937;
                                            font-size:14px;
                                            font-weight:700;
                                            text-align:right;
                                            border-bottom:1px solid #e8eef6;
                                        ">
                                            {guests}
                                        </td>
                                    </tr>

                                    {room_row}

                                    <tr>
                                        <td style="
                                            padding:12px 0;
                                            color:#64748b;
                                            font-size:14px;
                                            border-bottom:1px solid #e8eef6;
                                        ">
                                            Payment Method
                                        </td>
                                        <td style="
                                            padding:12px 0;
                                            color:#1f2937;
                                            font-size:14px;
                                            font-weight:700;
                                            text-align:right;
                                            border-bottom:1px solid #e8eef6;
                                        ">
                                            {payment_method or "N/A"}
                                        </td>
                                    </tr>

                                    <tr>
                                        <td style="
                                            padding:16px 0 4px;
                                            color:#20244c;
                                            font-size:15px;
                                            font-weight:800;
                                        ">
                                            Total Amount
                                        </td>
                                        <td style="
                                            padding:16px 0 4px;
                                            color:#078BDA;
                                            font-size:20px;
                                            font-weight:800;
                                            text-align:right;
                                        ">
                                            ₹{total_amount}
                                        </td>
                                    </tr>

                                </table>

                                <div style="
                                    background:#eaf5fd;
                                    border:1px solid #bfdbfe;
                                    border-radius:10px;
                                    padding:14px 16px;
                                    color:#1e40af;
                                    font-size:13px;
                                    line-height:1.6;
                                ">
                                    <strong>You're all set!</strong><br>
                                    Please keep this email for your
                                    booking reference.
                                </div>

                            </td>
                        </tr>

                        <tr>
                            <td style="
                                padding:22px 36px;
                                background:#f8fbff;
                                border-top:1px solid #dbe7f3;
                                text-align:center;
                            ">
                                <p style="
                                    margin:0;
                                    color:#64748b;
                                    font-size:12px;
                                    line-height:1.6;
                                ">
                                    Thank you for choosing StayLuxe.
                                </p>

                                <p style="
                                    margin:6px 0 0;
                                    color:#20244c;
                                    font-size:13px;
                                    font-weight:700;
                                ">
                                    StayLuxe Team
                                </p>
                            </td>
                        </tr>

                    </table>

                </td>
            </tr>
        </table>
    </body>
    </html>
    """

    await asyncio.to_thread(
        _send_email_sync,
        recipient,
        subject,
        html_content,
    )
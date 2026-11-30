import asyncio
import smtplib
from pathlib import Path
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

    # Load and attach the TripAlt logo if it exists.
    # Expected location: project_root/tripalt_frontend/public/logo.png
        # Attach the logo without allowing image errors to stop email sending.
    project_root = Path(__file__).resolve().parents[2].parent
    logo_path = (
        project_root
        / "tripalt_frontend"
        / "public"
        / "logo.png"
    )

    try:
        if logo_path.is_file():
            with logo_path.open("rb") as logo_file:
                logo_data = logo_file.read()

            html_part.add_related(
                logo_data,
                maintype="image",
                subtype="png",
                cid="<tripalt-logo>",
                filename="tripalt-logo.png",
                disposition="inline",
            )
            print(f"TripAlt logo attached: {logo_path}")
        else:
            print(f"WARNING: TripAlt logo not found: {logo_path}")

    except Exception as logo_error:
        print(f"WARNING: Unable to attach TripAlt logo: {logo_error}")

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
    subject = "Verify your TripAlt email"

    html_content = f"""
    <!DOCTYPE html>
    <html>
    <body style="
        margin:0;
        padding:0;
        background:#f4f7fb;
        font-family:Arial,Helvetica,sans-serif;
        color:#1f2937;
    ">
        <table width="100%" cellpadding="0" cellspacing="0" border="0"
            style="background:#f4f7fb;padding:32px 16px;">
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
                                background:#f5e1b3;
                                padding:24px 32px;
                                text-align:center;
                            ">
                                <img
                                    src="https://res.cloudinary.com/w8akqejv/image/upload/v1794221033/logo.png"
                                    alt="TripAlt - Go Smarter"
                                    width="150"
                                    style="
                                        display:block;
                                        width:150px;
                                        max-width:100%;
                                        height:auto;
                                        margin:0 auto;
                                        border:0;
                                        outline:none;
                                        text-decoration:none;
                                    "
                                />
                            </td>
                        </tr>

                        <tr>
                            <td style="padding:36px 36px 30px;">

                                <div style="
                                    display:inline-block;
                                    background:#fff7ed;
                                    color:#f97316;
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
                                    using your TripAlt account.
                                </p>

                                <table width="100%" cellpadding="0"
                                    cellspacing="0" border="0"
                                    style="margin:28px 0;">
                                    <tr>
                                        <td align="center"
                                            style="
                                                background:#f8fafc;
                                                border:1px solid #e2e8f0;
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
                                    background:#fff7ed;
                                    border-left:4px solid #f97316;
                                    border-radius:8px;
                                    color:#7c2d12;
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
                                background:#f8fafc;
                                border-top:1px solid #e2e8f0;
                                text-align:center;
                            ">
                                <p style="
                                    margin:0;
                                    color:#64748b;
                                    font-size:12px;
                                    line-height:1.6;
                                ">
                                    Need help? Contact TripAlt Support.
                                </p>

                                <p style="
                                    margin:6px 0 0;
                                    color:#20244c;
                                    font-size:13px;
                                    font-weight:700;
                                ">
                                    TripAlt Team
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
    subject = f"TripAlt Booking Confirmation - {booking_number}"

    room_row = f"""
        <tr>
            <td style="
                padding:12px 0;
                color:#64748b;
                font-size:14px;
                border-bottom:1px solid #eef2f7;
            ">
                Rooms
            </td>
            <td style="
                padding:12px 0;
                color:#1f2937;
                font-size:14px;
                font-weight:700;
                text-align:right;
                border-bottom:1px solid #eef2f7;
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
        background:#f4f7fb;
        font-family:Arial,Helvetica,sans-serif;
        color:#1f2937;
    ">
        <table width="100%" cellpadding="0" cellspacing="0" border="0"
            style="background:#f4f7fb;padding:32px 16px;">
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
                                background:#f5e1b3;
                                padding:24px 32px;
                                text-align:center;
                            ">
                                <img
                                src="https://res.cloudinary.com/w8akqejv/image/upload/v1794221033/logo.png"
                                alt="TripAlt - Go Smarter"
                                width="150"
                                style="
                                    display:block;
                                    width:150px;
                                    max-width:100%;
                                    height:auto;
                                    margin:0 auto;
                                    border:0;
                                    outline:none;
                                    text-decoration:none;
                                "   
/>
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
                                        background:#ecfdf5;
                                        color:#16a34a;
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
                                        Your TripAlt reservation is confirmed.
                                    </p>
                                </div>

                                <table width="100%" cellpadding="0"
                                    cellspacing="0" border="0"
                                    style="
                                        margin-bottom:24px;
                                        background:#f8fafc;
                                        border:1px solid #e2e8f0;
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
                                    Thank you for choosing TripAlt.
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
                                        border-top:1px solid #eef2f7;
                                        margin-bottom:24px;
                                    ">

                                    <tr>
                                        <td style="
                                            padding:12px 0;
                                            color:#64748b;
                                            font-size:14px;
                                            border-bottom:1px solid #eef2f7;
                                        ">
                                            Property
                                        </td>
                                        <td style="
                                            padding:12px 0;
                                            color:#1f2937;
                                            font-size:14px;
                                            font-weight:700;
                                            text-align:right;
                                            border-bottom:1px solid #eef2f7;
                                        ">
                                            {property_name}
                                        </td>
                                    </tr>

                                    <tr>
                                        <td style="
                                            padding:12px 0;
                                            color:#64748b;
                                            font-size:14px;
                                            border-bottom:1px solid #eef2f7;
                                        ">
                                            Check-in
                                        </td>
                                        <td style="
                                            padding:12px 0;
                                            color:#1f2937;
                                            font-size:14px;
                                            font-weight:700;
                                            text-align:right;
                                            border-bottom:1px solid #eef2f7;
                                        ">
                                            {check_in}
                                        </td>
                                    </tr>

                                    <tr>
                                        <td style="
                                            padding:12px 0;
                                            color:#64748b;
                                            font-size:14px;
                                            border-bottom:1px solid #eef2f7;
                                        ">
                                            Check-out
                                        </td>
                                        <td style="
                                            padding:12px 0;
                                            color:#1f2937;
                                            font-size:14px;
                                            font-weight:700;
                                            text-align:right;
                                            border-bottom:1px solid #eef2f7;
                                        ">
                                            {check_out}
                                        </td>
                                    </tr>

                                    <tr>
                                        <td style="
                                            padding:12px 0;
                                            color:#64748b;
                                            font-size:14px;
                                            border-bottom:1px solid #eef2f7;
                                        ">
                                            Guests
                                        </td>
                                        <td style="
                                            padding:12px 0;
                                            color:#1f2937;
                                            font-size:14px;
                                            font-weight:700;
                                            text-align:right;
                                            border-bottom:1px solid #eef2f7;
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
                                            border-bottom:1px solid #eef2f7;
                                        ">
                                            Payment Method
                                        </td>
                                        <td style="
                                            padding:12px 0;
                                            color:#1f2937;
                                            font-size:14px;
                                            font-weight:700;
                                            text-align:right;
                                            border-bottom:1px solid #eef2f7;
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
                                            color:#f97316;
                                            font-size:20px;
                                            font-weight:800;
                                            text-align:right;
                                        ">
                                            ₹{total_amount}
                                        </td>
                                    </tr>

                                </table>

                                <div style="
                                    background:#ecfdf5;
                                    border:1px solid #bbf7d0;
                                    border-radius:10px;
                                    padding:14px 16px;
                                    color:#166534;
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
                                background:#f8fafc;
                                border-top:1px solid #e2e8f0;
                                text-align:center;
                            ">
                                <p style="
                                    margin:0;
                                    color:#64748b;
                                    font-size:12px;
                                    line-height:1.6;
                                ">
                                    Thank you for travelling with TripAlt.
                                </p>

                                <p style="
                                    margin:6px 0 0;
                                    color:#20244c;
                                    font-size:13px;
                                    font-weight:700;
                                ">
                                    TripAlt Team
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
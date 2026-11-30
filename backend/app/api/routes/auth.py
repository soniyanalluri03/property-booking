import secrets
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import func, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import current_user
from app.core.config import settings
from app.core.security import create_access_token, verify_password
from app.db.session import get_db
from app.models import OtpCode, Permission, User, UserPermission, UserRole
from app.schemas import LoginRequest, OtpRequest, OtpVerify, TokenResponse, UserOut
from app.services.sms_service import send_otp_sms


router = APIRouter(prefix="/auth", tags=["Authentication"])

#get user permissions:----
async def get_user_permissions(
    db: AsyncSession,
    user: User,
) -> list[str]:
    
    # Super Admin bypasses permission checks everywhere.
    if user.role == UserRole.SUPER_ADMIN:
        return ["*"]

    permission_roles = (
        UserRole.ADMIN,
        UserRole.ACCOUNTANT,
        UserRole.PROPERTY_OWNER,
        UserRole.PROPERTY_MANAGER,
    )

    if user.role not in permission_roles:
        return []

    return list(
        (
            await db.scalars(
                select(Permission.code)
                .join(
                    UserPermission,
                    UserPermission.permission_id == Permission.id,
                )
                .where(
                    UserPermission.user_id == user.id,
                    Permission.is_active.is_(True),
                )
            )
        ).all()
    )

async def user_response(db: AsyncSession, user: User) -> dict:
    permission_codes = await get_user_permissions(db, user)

    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "phone": user.phone,
        "role": user.role.value,
        "is_active": user.is_active,
        "email_verified": user.email_verified,
        "created_at": user.created_at,
        "permissions": permission_codes,
    }

#login
@router.post("/login", response_model=TokenResponse)
async def login(data: LoginRequest, db: AsyncSession = Depends(get_db)):
    email = str(data.email).lower().strip()

    user = await db.scalar(
        select(User).where(func.lower(User.email) == email)
    )

    if (
        not user
        or not user.password_hash
        or not verify_password(data.password, user.password_hash)
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=403,
            detail="Account is inactive",
        )

    return TokenResponse(
    access_token=create_access_token(
        str(user.id),
        user.role.value,
    ),
    user=await user_response(db, user),
)


@router.post("/otp/request")
async def request_otp(
    data: OtpRequest,
    db: AsyncSession = Depends(get_db),
):
    phone = data.phone.strip()

    user = await db.scalar(
        select(User).where(User.phone == phone)
    )

    if user and user.role != UserRole.CUSTOMER:
        raise HTTPException(
            status_code=403,
            detail="OTP login is available for customers only",
        )

    if user and not user.is_active:
        raise HTTPException(
            status_code=403,
            detail="Account is inactive",
        )

    await db.execute(
        update(OtpCode)
        .where(
            OtpCode.phone == phone,
            OtpCode.used.is_(False),
        )
        .values(used=True)
    )

    code = f"{secrets.randbelow(1_000_000):06d}"

    otp = OtpCode(
        phone=phone,
        code=code,
        expires_at=(
            datetime.now(timezone.utc)
            + timedelta(minutes=settings.OTP_TTL_MINUTES)
        ),
        used=False,
    )

    db.add(otp)
    await db.commit()

    try:
        await send_otp_sms(
            mobile_number=phone,
            otp=code,
        )
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Unable to send OTP SMS: {str(exc)}",
        ) from exc

    response = {
        "message": "OTP sent successfully",
        "user_exists": bool(user),
    }

    return response


@router.post("/otp/verify", response_model=TokenResponse)
async def verify_otp(
    data: OtpVerify,
    db: AsyncSession = Depends(get_db),
):
    phone = data.phone.strip()
    entered_otp = data.otp.strip()
    now = datetime.now(timezone.utc)

    otp = await db.scalar(
        select(OtpCode)
        .where(OtpCode.phone == phone)
        .order_by(OtpCode.created_at.desc())
        .limit(1)
    )

    if not otp:
        raise HTTPException(
            status_code=400,
            detail="No OTP was requested for this phone number",
        )

    if otp.used:
        raise HTTPException(
            status_code=400,
            detail="OTP has already been used. Request a new OTP",
        )

    if otp.expires_at < now:
        raise HTTPException(
            status_code=400,
            detail="OTP has expired. Request a new OTP",
        )

    if otp.code != entered_otp:
        raise HTTPException(
            status_code=400,
            detail="Invalid OTP",
        )

    user = await db.scalar(
        select(User).where(User.phone == phone)
    )

    if user:
        if user.role != UserRole.CUSTOMER:
            raise HTTPException(
                status_code=403,
                detail="OTP login is available for customers only",
            )

        if not user.is_active:
            raise HTTPException(
                status_code=403,
                detail="Account is inactive",
            )

    else:
        if not data.name or not data.name.strip():
            raise HTTPException(
                status_code=400,
                detail="Name is required for new users",
            )

        email = (
            str(data.email).lower().strip()
            if data.email
            else None
        )

        if email:
            email_exists = await db.scalar(
                select(User.id).where(
                    func.lower(User.email) == email
                )
            )

            if email_exists:
                raise HTTPException(
                    status_code=409,
                    detail="Email already belongs to another user",
                )

        user = User(
            name=data.name.strip(),
            email=email,
            phone=phone,
            role=UserRole.CUSTOMER,
            email_verified=False,
            is_active=True,
        )

        db.add(user)

    otp.used = True

    await db.commit()
    await db.refresh(user)

    return TokenResponse(
        access_token=create_access_token(
            str(user.id),
            user.role.value,
        ),
        user=UserOut.model_validate(user).model_dump(mode="json"),
    )


@router.get("/me", response_model=UserOut)
async def me(
    user: User = Depends(current_user),
    db: AsyncSession = Depends(get_db),
):
    return await user_response(db, user)


class ProfileUpdate(BaseModel):
    name: str


@router.patch("/me", response_model=UserOut)
async def update_my_profile(
    data: ProfileUpdate,
    user: User = Depends(current_user),
    db: AsyncSession = Depends(get_db),
):
    name = data.name.strip()

    if not name:
        raise HTTPException(
            status_code=400,
            detail="Name cannot be empty",
        )

    user.name = name

    try:
        await db.commit()
        await db.refresh(user)
    except Exception:
        await db.rollback()
        raise

    return user
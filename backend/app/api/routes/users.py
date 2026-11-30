import secrets
import uuid

from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import selectinload
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import current_user, require_permission
from app.core.config import settings
from app.core.security import hash_otp, hash_password, verify_otp
from app.db.session import get_db
from app.models import (
    EmailVerificationCode,
    User,
    UserPermission,
    UserRole,
    UserStatus,
)
from app.schemas import (
    EmailVerificationResult,
    EmailVerificationSendResponse,
    EmailVerificationStatus,
    EmailVerificationVerify,
    Message,
    UserCreate,
    UserOut,
    UserStatusUpdate,
    UserUpdate,
)
from app.services.email import send_verification_email

router = APIRouter(
    prefix="/users"
)
# ---------------------------------------------------------
# PROFILE EMAIL VERIFICATION
# ---------------------------------------------------------

@router.get(
    "/me/email-verification/status",
    response_model=EmailVerificationStatus,
    tags=["User - Profile"],
)
async def get_email_verification_status(
    user: User = Depends(current_user),
):
    return EmailVerificationStatus(
        email=user.email,
        email_verified=user.email_verified,
    )

@router.post(
    "/me/email-verification/send",
    response_model=EmailVerificationSendResponse,
    tags=["User - Profile"],
)
async def send_email_verification_otp(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(current_user),
):
    if not user.email:
        raise HTTPException(
            status_code=400,
            detail="Add an email address to your profile first",
        )
    if user.email_verified:
        raise HTTPException(
            status_code=409,
            detail="Email is already verified",
        )
    now = datetime.now(timezone.utc)
    latest_code = await db.scalar(
        select(EmailVerificationCode)
        .where(
            EmailVerificationCode.user_id == user.id
        )
        .order_by(
            EmailVerificationCode.created_at.desc()
        )
        .limit(1)
    )

    if latest_code and latest_code.created_at:
        elapsed = (
            now - latest_code.created_at
        ).total_seconds()

        if (
            elapsed
            < settings.EMAIL_VERIFICATION_RESEND_SECONDS
        ):
            wait_seconds = int(
                settings.EMAIL_VERIFICATION_RESEND_SECONDS
                - elapsed
            )

            raise HTTPException(
                status_code=429,
                detail=(
                    f"Please wait {wait_seconds} seconds "
                    "before requesting another code"
                ),
            )

    await db.execute(
        update(EmailVerificationCode)
        .where(
            EmailVerificationCode.user_id == user.id,
            EmailVerificationCode.used.is_(False),
        )
        .values(
            used=True
        )
    )

    otp = f"{secrets.randbelow(1_000_000):06d}"

    verification = EmailVerificationCode(
        user_id=user.id,
        email=user.email.lower(),
        code_hash=hash_otp(otp),
        expires_at=(
            now
            + timedelta(
                minutes=
                    settings.EMAIL_VERIFICATION_TTL_MINUTES
            )
        ),
        used=False,
        attempts=0,
    )

    db.add(verification)

    try:
        await db.flush()

        await send_verification_email(
            recipient=user.email,
            user_name=user.name,
            otp=otp,
        )

        await db.commit()

    except HTTPException:
        await db.rollback()
        raise

    except Exception:
        await db.rollback()

        raise HTTPException(
            status_code=503,
            detail="Unable to send verification email",
        )

    return EmailVerificationSendResponse(
        message="Verification code sent to your email",
        expires_in_seconds=(
            settings.EMAIL_VERIFICATION_TTL_MINUTES
            * 60
        ),
    )


@router.post(
    "/me/email-verification/verify",
    response_model=EmailVerificationResult,
    tags=["User - Profile"],
)
async def verify_email_otp(
    data: EmailVerificationVerify,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(current_user),
):
    if not user.email:
        raise HTTPException(
            status_code=400,
            detail=(
                "No email address is associated "
                "with this account"
            ),
        )

    if user.email_verified:
        return EmailVerificationResult(
            message="Email is already verified",
            email_verified=True,
        )

    verification = await db.scalar(
        select(EmailVerificationCode)
        .where(
            EmailVerificationCode.user_id == user.id,
            EmailVerificationCode.email
            == user.email.lower(),
            EmailVerificationCode.used.is_(False),
        )
        .order_by(
            EmailVerificationCode.created_at.desc()
        )
        .limit(1)
    )

    if not verification:
        raise HTTPException(
            status_code=400,
            detail="Request a verification code first",
        )

    now = datetime.now(timezone.utc)

    if verification.expires_at <= now:
        verification.used = True

        await db.commit()

        raise HTTPException(
            status_code=400,
            detail="Verification code has expired",
        )

    if (
        verification.attempts
        >= settings.EMAIL_VERIFICATION_MAX_ATTEMPTS
    ):
        verification.used = True

        await db.commit()

        raise HTTPException(
            status_code=429,
            detail=(
                "Too many incorrect attempts. "
                "Request a new code"
            ),
        )

    if not verify_otp(
        data.otp,
        verification.code_hash,
    ):
        verification.attempts += 1

        remaining = (
            settings.EMAIL_VERIFICATION_MAX_ATTEMPTS
            - verification.attempts
        )

        if remaining <= 0:
            verification.used = True

        await db.commit()

        if remaining <= 0:
            raise HTTPException(
                status_code=429,
                detail=(
                    "Too many incorrect attempts. "
                    "Request a new code"
                ),
            )

        raise HTTPException(
            status_code=400,
            detail=(
                f"Invalid verification code. "
                f"{remaining} attempts remaining"
            ),
        )

    verification.used = True
    user.email_verified = True

    await db.commit()
    await db.refresh(user)

    return EmailVerificationResult(
        message="Email verified successfully",
        email_verified=True,
    )


# ---------------------------------------------------------
# CUSTOMER MANAGEMENT
# ---------------------------------------------------------

@router.get(
    "",
    response_model=dict,
    tags=["Admin - User Management"],
)
async def list_users(
    search: str | None = None,
    status: UserStatus | None = Query(default=None),
    is_active: bool | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    size: int = Query(default=20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    _: User = Depends(
        require_permission("users.view")
    ),
):
    
    # Eager-load permissions before UserOut serialization.
    query = select(User).options(
    selectinload(User.permissions).selectinload(UserPermission.permission)
).where(
    User.role == UserRole.CUSTOMER
)   

    count_query = (
        select(func.count())
        .select_from(User)
        .where(
            User.role == UserRole.CUSTOMER
        )
    )

    if is_active is not None:
        query = query.where(
        User.is_active == is_active
    )

    count_query = count_query.where(
        User.is_active == is_active
    )

    if status is not None:
        query = query.where(
        User.status == status
    )

    count_query = count_query.where(
        User.status == status
    )   

    if search:
        term = f"%{search.strip()}%"

        condition = (
            User.name.ilike(term)
            | User.email.ilike(term)
            | User.phone.ilike(term)
        )

        query = query.where(
            condition
        )

        count_query = count_query.where(
            condition
        )

    total = (
        await db.scalar(
            count_query
        )
    ) or 0

    users = (
        await db.scalars(
            query
            .order_by(
                User.created_at.desc()
            )
            .offset(
                (page - 1) * size
            )
            .limit(size)
        )
    ).all()

    return {
        "items": [
            UserOut.model_validate(user)
            for user in users
        ],
        "total": total,
        "page": page,
        "size": size,
    }


# ---------------------------------------------------------
# CURRENT USER PROFILE
# ---------------------------------------------------------

@router.get(
    "/me",
    response_model=UserOut,
    tags=["User - Profile"],
)
async def get_my_profile(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(current_user),
):
    profile = await db.scalar(
        select(User).where(User.id == user.id)
    )

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="User not found",
        )

    return UserOut.model_validate(
        {
            "id": profile.id,
            "name": profile.name,
            "email": profile.email,
            "phone": profile.phone,
            "role": profile.role,
            "status": profile.status,
            "is_active": profile.is_active,
            "email_verified": profile.email_verified,
            "created_at": profile.created_at,
            "permissions": [],
        }
    )


@router.patch(
    "/me",
    response_model=UserOut,
    tags=["User - Profile"],
)
async def update_my_profile(
    data: UserUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(current_user),
):
    values = data.model_dump(
        exclude_unset=True,
        exclude={"is_active"},
    )

    if "name" in values:
        values["name"] = values["name"].strip()

    if "email" in values:
        email = str(values["email"]).lower().strip()

        existing_email = await db.scalar(
            select(User.id).where(
                func.lower(User.email) == email,
                User.id != user.id,
            )
        )

        if existing_email:
            raise HTTPException(
                status_code=409,
                detail="Email already exists",
            )

        # Changing email requires verification again.
        if email != (user.email or "").lower():
            user.email_verified = False

        values["email"] = email

    if "phone" in values:
        phone = (
            values["phone"].strip()
            if values["phone"]
            else None
        )

        if phone:
            existing_phone = await db.scalar(
                select(User.id).where(
                    User.phone == phone,
                    User.id != user.id,
                )
            )

            if existing_phone:
                raise HTTPException(
                    status_code=409,
                    detail="Phone number already exists",
                )

        values["phone"] = phone

    if "password" in values:
        password = values.pop("password")

        if password:
            user.password_hash = hash_password(password)

    for key, value in values.items():
        setattr(user, key, value)

    try:
        await db.commit()
    except Exception:
        await db.rollback()
        raise

    # Reload the updated user after committing.
    profile = await db.scalar(
        select(User).where(User.id == user.id)
    )

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="User not found",
        )

    return UserOut.model_validate(
        {
            "id": profile.id,
            "name": profile.name,
            "email": profile.email,
            "phone": profile.phone,
            "role": profile.role,
            "status": profile.status,
            "is_active": profile.is_active,
            "email_verified": profile.email_verified,
            "created_at": profile.created_at,
            "permissions": [],
        }
    )


@router.get(
    "/{user_id}",
    response_model=UserOut,
    tags=["Admin - User Management"],
)
async def get_user(
    user_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(
        require_permission("users.view")
    ),
):
    # Fetch one customer with permissions eagerly loaded for UserOut.
    user = await db.scalar(
        select(User)
        .options(
            selectinload(User.permissions).selectinload(
                UserPermission.permission
            )
        )
        .where(
            User.id == user_id,
            User.role == UserRole.CUSTOMER,
        )
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="Customer not found",
        )

    return user

@router.patch(
    "/{user_id}/status",
    response_model=UserOut,
    tags=["Admin - User Management"],
)
async def update_status(
    user_id: uuid.UUID,
    data: UserStatusUpdate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(
        require_permission("users.update")
    ),
):
    user = await db.scalar(
        select(User).where(
            User.id == user_id,
            User.role == UserRole.CUSTOMER,
        )
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="Customer not found",
        )

    user.status = data.status

    try:
        await db.commit()
        await db.refresh(user)
    except Exception:
        await db.rollback()
        raise

    return user


@router.post(
    "",
    response_model=UserOut,
    status_code=201,
    tags=["Admin - User Management"],
)
async def create_user(
    data: UserCreate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(
        require_permission(
            "users.create"
        )
    ),
):
    try:
        requested_role = UserRole(
            data.role
        )

    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid role",
        )

    if requested_role != UserRole.CUSTOMER:
        raise HTTPException(
            status_code=400,
            detail=(
                "This endpoint is only for customer users. "
                "Use /admins for staff accounts."
            ),
        )

    email = (
        str(data.email)
        .lower()
        .strip()
    )

    phone = (
        data.phone.strip()
        if data.phone
        else None
    )

    existing_email = await db.scalar(
        select(User.id).where(
            func.lower(User.email)
            == email
        )
    )

    if existing_email:
        raise HTTPException(
            status_code=409,
            detail="Email already exists",
        )

    if phone:
        existing_phone = await db.scalar(
            select(User.id).where(
                User.phone == phone
            )
        )

        if existing_phone:
            raise HTTPException(
                status_code=409,
                detail="Phone number already exists",
            )

    user = User(
    name=data.name.strip(),
    email=email,
    phone=phone,
    password_hash=hash_password(data.password),
    role=UserRole.CUSTOMER,
    status=UserStatus.PENDING,
    is_active=True,
    email_verified=False,
)

    try:
        db.add(user)

        await db.commit()
        await db.refresh(user)

    except Exception:
        await db.rollback()
        raise

    return user


@router.patch(
    "/{user_id}",
    response_model=UserOut,
    tags=["Admin - User Management"],
)
async def update_user(
    user_id: uuid.UUID,
    data: UserUpdate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(
        require_permission(
            "users.update"
        )
    ),
):
    user = await db.scalar(
        select(User).where(
            User.id == user_id,
            User.role == UserRole.CUSTOMER,
        )
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="Customer not found",
        )

    values = data.model_dump(
        exclude_unset=True,
        exclude={
            "password",
        },
    )

    if "email" in values:
        email = (
            str(values["email"])
            .lower()
            .strip()
        )

        existing_email = await db.scalar(
            select(User.id).where(
                func.lower(User.email)
                == email,
                User.id != user.id,
            )
        )

        if existing_email:
            raise HTTPException(
                status_code=409,
                detail="Email already exists",
            )

        if email != (
            user.email or ""
        ).lower():
            user.email_verified = False

        values["email"] = email

    if "phone" in values:
        phone = (
            values["phone"].strip()
            if values["phone"]
            else None
        )

        if phone:
            existing_phone = await db.scalar(
                select(User.id).where(
                    User.phone == phone,
                    User.id != user.id,
                )
            )

            if existing_phone:
                raise HTTPException(
                    status_code=409,
                    detail="Phone number already exists",
                )

        values["phone"] = phone

    for key, value in values.items():
        setattr(
            user,
            key,
            value,
        )

    if data.password is not None:
        user.password_hash = hash_password(
            data.password
        )

    try:
        await db.commit()
        await db.refresh(user)

    except Exception:
        await db.rollback()
        raise

    return user


# @router.patch(
#     "/{user_id}/status",
#     response_model=UserOut,
#     tags=["Admin - User Management"],
# )
# async def update_status(
#     user_id: uuid.UUID,
#     is_active: bool,
#     db: AsyncSession = Depends(get_db),
#     _: User = Depends(
#         require_permission(
#             "users.update"
#         )
#     ),
# ):
    user = await db.scalar(
        select(User).where(
            User.id == user_id,
            User.role == UserRole.CUSTOMER,
        )
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="Customer not found",
        )

    user.is_active = is_active

    try:
        await db.commit()
        await db.refresh(user)

    except Exception:
        await db.rollback()
        raise

    return user


@router.delete(
    "/{user_id}",
    response_model=Message,
    tags=["Admin - User Management"],
)
async def delete_user(
    user_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(
        require_permission(
            "users.delete"
        )
    ),
):
    user = await db.scalar(
        select(User).where(
            User.id == user_id,
            User.role == UserRole.CUSTOMER,
        )
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="Customer not found",
        )

    try:
        await db.delete(user)
        await db.commit()

    except Exception:
        await db.rollback()
        raise

    return Message(
        message="Customer deleted successfully"
    )
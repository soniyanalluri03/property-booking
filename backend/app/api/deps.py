import uuid

from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import decode_token
from app.db.session import get_db
from app.models import Permission, PropertyUser, User, UserPermission, UserRole


oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="/api/v1/auth/login"
)


async def current_user(
    token: str = Depends(oauth2_scheme),
    db: AsyncSession = Depends(get_db),
) -> User:
    try:
        payload = decode_token(token)
        uid = uuid.UUID(payload["sub"])
    except Exception:
        raise HTTPException(
            status_code=401,
            detail="Invalid authentication credentials",
        )

    user = await db.scalar(
        select(User).where(
            User.id == uid,
            User.is_active.is_(True),
        )
    )

    if not user:
        raise HTTPException(
            status_code=401,
            detail="User not found or inactive",
        )

    return user


def require_roles(*roles: UserRole):
    async def dependency(
        user: User = Depends(current_user),
    ) -> User:
        if user.role == UserRole.SUPER_ADMIN:
            return user

        if user.role not in roles:
            raise HTTPException(
                status_code=403,
                detail="Insufficient permissions",
            )

        return user

    return dependency


async def has_permission(
    user: User,
    permission_code: str,
    db: AsyncSession,
) -> bool:
    if user.role == UserRole.SUPER_ADMIN:
        return True

    permission = await db.scalar(
        select(UserPermission.id)
        .join(
            Permission,
            Permission.id == UserPermission.permission_id,
        )
        .where(
            UserPermission.user_id == user.id,
            Permission.code == permission_code,
            Permission.is_active.is_(True),
        )
        .limit(1)
    )

    return permission is not None


def require_permission(permission_code: str):
    async def dependency(
        user: User = Depends(current_user),
        db: AsyncSession = Depends(get_db),
    ) -> User:
        if user.role == UserRole.SUPER_ADMIN:
            return user

        allowed = await has_permission(
            user=user,
            permission_code=permission_code,
            db=db,
        )

        if not allowed:
            raise HTTPException(
                status_code=403,
                detail=f"Permission required: {permission_code}",
            )

        return user

    return dependency


def require_permission_or_roles(
    permission_code: str,
    *allowed_roles: UserRole,
):
    async def dependency(
        user: User = Depends(current_user),
        db: AsyncSession = Depends(get_db),
    ) -> User:
        if user.role == UserRole.SUPER_ADMIN:
            return user

        eligible_roles = {
            UserRole.ADMIN,
            UserRole.ACCOUNTANT,
            *allowed_roles,
        }

        if user.role not in eligible_roles:
            raise HTTPException(
                status_code=403,
                detail="Insufficient permissions",
            )

        allowed = await has_permission(
            user=user,
            permission_code=permission_code,
            db=db,
        )

        if not allowed:
            raise HTTPException(
                status_code=403,
                detail=f"Permission required: {permission_code}",
            )

        return user

    return dependency


async def require_property_access(
    property_id: uuid.UUID,
    user: User = Depends(current_user),
    db: AsyncSession = Depends(get_db),
) -> User:
    if user.role in (
        UserRole.SUPER_ADMIN,
        UserRole.ADMIN,
    ):
        return user

    property_user_id = await db.scalar(
        select(PropertyUser.id)
        .where(
            PropertyUser.property_id == property_id,
            PropertyUser.user_id == user.id,
        )
        .limit(1)
    )

    if not property_user_id:
        raise HTTPException(
            status_code=403,
            detail="You do not have access to this property",
        )

    return user
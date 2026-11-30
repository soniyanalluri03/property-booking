import uuid

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.deps import require_permission
from app.core.security import hash_password
from app.db.session import get_db
from app.models import (
    Permission,
    Property,
    PropertyUser,
    User,
    UserPermission,
    UserRole,
)
from app.schemas.admin import (
    ADMIN_ROLE_VALUES,
    AdminCreate,
    AdminDeleteOut,
    AdminListOut,
    AdminOut,
    AdminPermissionOut,
    AdminUpdate,
)


router = APIRouter(
    prefix="/admins",
    tags=["Admin Management"],
)


STAFF_ROLES = (
    UserRole.SUPER_ADMIN,
    UserRole.ADMIN,
    UserRole.PROPERTY_OWNER,
    UserRole.PROPERTY_MANAGER,
    UserRole.ACCOUNTANT,
)


PROPERTY_ROLES = (
    UserRole.PROPERTY_OWNER,
    UserRole.PROPERTY_MANAGER,
)


PERMISSION_ROLES = (
    UserRole.ADMIN,
    UserRole.ACCOUNTANT,
    UserRole.PROPERTY_OWNER,
    UserRole.PROPERTY_MANAGER,
)

OWNER_DEFAULT_PERMISSION_CODES = (
    "dashboard.view",
    "dashboard.earnings",
    "dashboard.statistics",
    "properties.view",
    "properties.create",
    "properties.update",
    "properties.delete",
    "rooms.view",
    "rooms.create",
    "rooms.update",
    "rooms.delete",
    "inventory.view",
    "inventory.create",
    "inventory.update",
    "inventory.delete",
    "block_dates.view",
    "block_dates.create",
    "block_dates.update",
    "block_dates.delete",
    "bookings.view",
    "bookings.create",
    "bookings.update",
    "reviews.view",
)

def parse_staff_role(
    role_value: str,
) -> UserRole:
    normalized = str(
        role_value or ""
    ).strip().lower()

    if normalized not in ADMIN_ROLE_VALUES:
        raise HTTPException(
            status_code=400,
            detail="Invalid admin role",
        )

    try:
        role = UserRole(normalized)

    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid admin role",
        )

    if role not in STAFF_ROLES:
        raise HTTPException(
            status_code=400,
            detail=(
                "Customer role is not allowed "
                "in Admin Management"
            ),
        )

    return role


def property_link_role(
    role: UserRole,
) -> str:
    if role == UserRole.PROPERTY_OWNER:
        return "owner"

    if role == UserRole.PROPERTY_MANAGER:
        return "manager"

    raise HTTPException(
        status_code=400,
        detail=(
            "This role cannot be assigned "
            "to properties"
        ),
    )


def ensure_actor_can_manage_role(
    actor: User,
    role: UserRole,
):
    if actor.role == UserRole.SUPER_ADMIN:
        return

    if role == UserRole.SUPER_ADMIN:
        raise HTTPException(
            status_code=403,
            detail=(
                "Only a Super Admin can manage "
                "Super Admin accounts"
            ),
        )


async def ensure_super_admin_safety(
    db: AsyncSession,
    admin: User,
    target_role: UserRole,
    target_is_active: bool,
):
    if admin.role != UserRole.SUPER_ADMIN:
        return

    removing_active_super_admin = (
        target_role != UserRole.SUPER_ADMIN
        or target_is_active is False
    )

    if not removing_active_super_admin:
        return

    remaining = await db.scalar(
        select(func.count())
        .select_from(User)
        .where(
            User.role == UserRole.SUPER_ADMIN,
            User.is_active.is_(True),
            User.id != admin.id,
        )
    )

    if (remaining or 0) == 0:
        raise HTTPException(
            status_code=400,
            detail=(
                "At least one active Super Admin "
                "must remain"
            ),
        )


async def ensure_super_admin_delete_safety(
    db: AsyncSession,
    admin: User,
):
    if (
        admin.role != UserRole.SUPER_ADMIN
        or not admin.is_active
    ):
        return

    remaining = await db.scalar(
        select(func.count())
        .select_from(User)
        .where(
            User.role == UserRole.SUPER_ADMIN,
            User.is_active.is_(True),
            User.id != admin.id,
        )
    )

    if (remaining or 0) == 0:
        raise HTTPException(
            status_code=400,
            detail=(
                "You cannot delete the last "
                "active Super Admin"
            ),
        )


async def get_staff(
    db: AsyncSession,
    staff_id: uuid.UUID,
) -> User | None:
    return await db.scalar(
        select(User)
        .where(
            User.id == staff_id,
            User.role.in_(STAFF_ROLES),
        )
        .options(
            selectinload(
                User.permissions
            ).selectinload(
                UserPermission.permission
            ),
            selectinload(
                User.properties
            ),
        )
    )


def serialize_admin(
    user: User,
) -> AdminOut:
    permissions = sorted(
        [
            AdminPermissionOut.model_validate(
                link.permission
            )
            for link in user.permissions
            if link.permission
        ],
        key=lambda item: (
            item.module,
            item.code,
        ),
    )

    property_ids = [
        link.property_id
        for link in user.properties
    ]

    return AdminOut(
        id=user.id,
        name=user.name,
        email=user.email,
        phone=user.phone,
        role=user.role.value,
        aadhar=user.aadhar,
        pan=user.pan,
        is_active=user.is_active,
        email_verified=user.email_verified,
        created_at=user.created_at,
        property_ids=property_ids,
        permissions=permissions,
    )


async def validate_property_ids(
    db: AsyncSession,
    property_ids: list[uuid.UUID],
) -> list[uuid.UUID]:
    unique_ids = list(
        dict.fromkeys(property_ids)
    )

    if not unique_ids:
        return []

    existing_ids = set(
        (
            await db.scalars(
                select(Property.id).where(
                    Property.id.in_(
                        unique_ids
                    )
                )
            )
        ).all()
    )

    missing_ids = [
        property_id
        for property_id in unique_ids
        if property_id not in existing_ids
    ]

    if missing_ids:
        raise HTTPException(
            status_code=404,
            detail={
                "message": (
                    "One or more properties "
                    "were not found"
                ),
                "property_ids": [
                    str(property_id)
                    for property_id
                    in missing_ids
                ],
            },
        )

    return unique_ids


async def get_owner_default_permissions(
    db: AsyncSession,
) -> list[Permission]:
    permissions = list(
        (
            await db.scalars(
                select(Permission).where(
                    Permission.code.in_(
                        OWNER_DEFAULT_PERMISSION_CODES
                    ),
                    Permission.is_active.is_(True),
                )
            )
        ).all()
    )

    permission_by_code = {
        permission.code: permission
        for permission in permissions
    }

    missing = [
        code
        for code in OWNER_DEFAULT_PERMISSION_CODES
        if code not in permission_by_code
    ]

    if missing:
        raise HTTPException(
            status_code=500,
            detail={
                "message": "Owner default permissions are missing",
                "permissions": missing,
            },
        )

    return [
        permission_by_code[code]
        for code in OWNER_DEFAULT_PERMISSION_CODES
    ]

async def validate_permissions(
    db: AsyncSession,
    permission_ids: list[uuid.UUID],
) -> list[Permission]:
    unique_ids = list(
        dict.fromkeys(permission_ids)
    )

    if not unique_ids:
        return []

    permissions = list(
        (
            await db.scalars(
                select(Permission).where(
                    Permission.id.in_(
                        unique_ids
                    ),
                    Permission.is_active.is_(
                        True
                    ),
                )
            )
        ).all()
    )

    found_ids = {
        permission.id
        for permission in permissions
    }

    missing_ids = [
        permission_id
        for permission_id in unique_ids
        if permission_id not in found_ids
    ]

    if missing_ids:
        raise HTTPException(
            status_code=400,
            detail={
                "message": (
                    "One or more permissions "
                    "are invalid or inactive"
                ),
                "permission_ids": [
                    str(permission_id)
                    for permission_id
                    in missing_ids
                ],
            },
        )

    return permissions


async def ensure_actor_can_assign_permissions(
    db: AsyncSession,
    actor: User,
    permissions: list[Permission],
):
    if actor.role == UserRole.SUPER_ADMIN:
        return

    actor_permission_ids = set(
        (
            await db.scalars(
                select(
                    UserPermission.permission_id
                ).where(
                    UserPermission.user_id
                    == actor.id
                )
            )
        ).all()
    )

    invalid_permissions = [
        permission.code
        for permission in permissions
        if permission.id
        not in actor_permission_ids
    ]

    if invalid_permissions:
        raise HTTPException(
            status_code=403,
            detail={
                "message": (
                    "You cannot assign permissions "
                    "that you do not have"
                ),
                "permissions":
                    invalid_permissions,
            },
        )


async def check_unique_email(
    db: AsyncSession,
    email: str,
    exclude_user_id: uuid.UUID | None = None,
):
    query = select(
        User.id
    ).where(
        func.lower(
            User.email
        ) == email.lower()
    )

    if exclude_user_id:
        query = query.where(
            User.id != exclude_user_id
        )

    existing = await db.scalar(
        query
    )

    if existing:
        raise HTTPException(
            status_code=409,
            detail="Email already exists",
        )


async def check_unique_phone(
    db: AsyncSession,
    phone: str | None,
    exclude_user_id: uuid.UUID | None = None,
):
    if not phone:
        return

    query = select(
        User.id
    ).where(
        User.phone == phone
    )

    if exclude_user_id:
        query = query.where(
            User.id != exclude_user_id
        )

    existing = await db.scalar(
        query
    )

    if existing:
        raise HTTPException(
            status_code=409,
            detail="Phone number already exists",
        )


async def replace_property_assignments(
    db: AsyncSession,
    user: User,
    role: UserRole,
    property_ids: list[uuid.UUID],
):
    await db.execute(
        delete(PropertyUser).where(
            PropertyUser.user_id
            == user.id
        )
    )

    if role not in PROPERTY_ROLES:
        return

    link_role = property_link_role(
        role
    )

    for property_id in property_ids:
        db.add(
            PropertyUser(
                property_id=property_id,
                user_id=user.id,
                role=link_role,
            )
        )


async def replace_permissions(
    db: AsyncSession,
    user: User,
    role: UserRole,
    permissions: list[Permission],
):
    await db.execute(
        delete(UserPermission).where(
            UserPermission.user_id
            == user.id
        )
    )

    if role not in PERMISSION_ROLES:
        return

    for permission in permissions:
        db.add(
            UserPermission(
                user_id=user.id,
                permission_id=permission.id,
            )
        )


@router.get(
    "/roles",
)
async def list_admin_roles(
    _: User = Depends(
        require_permission(
            "admins.view"
        )
    ),
):
    return [
        {
            "value": "super_admin",
            "label": "Super Admin",
        },
        {
            "value": "admin",
            "label": "Admin",
        },
        {
            "value": "property_owner",
            "label": "Property Owner",
        },
        {
            "value": "property_manager",
            "label": "Property Manager",
        },
        {
            "value": "accountant",
            "label": "Accountant",
        },
    ]


@router.get(
    "/permissions",
    response_model=list[
        AdminPermissionOut
    ],
)
async def list_admin_permissions(
    db: AsyncSession = Depends(
        get_db
    ),
    _: User = Depends(
        require_permission(
            "admins.view"
        )
    ),
):
    permissions = (
        await db.scalars(
            select(Permission)
            .where(
                Permission.is_active.is_(
                    True
                )
            )
            .order_by(
                Permission.module,
                Permission.name,
            )
        )
    ).all()

    return list(permissions)


@router.get(
    "",
    response_model=AdminListOut,
)
async def list_admins(
    search: str | None = None,
    role: str | None = Query(
        default=None
    ),
    is_active: bool | None = Query(
        default=None
    ),
    page: int = Query(
        default=1,
        ge=1,
    ),
    size: int = Query(
        default=20,
        ge=1,
        le=100,
    ),
    db: AsyncSession = Depends(
        get_db
    ),
    _: User = Depends(
        require_permission(
            "admins.view"
        )
    ),
):
    query = (
        select(User)
        .where(
            User.role.in_(
                STAFF_ROLES
            )
        )
        .options(
            selectinload(
                User.permissions
            ).selectinload(
                UserPermission.permission
            ),
            selectinload(
                User.properties
            ),
        )
    )

    count_query = (
        select(func.count())
        .select_from(User)
        .where(
            User.role.in_(
                STAFF_ROLES
            )
        )
    )

    if role:
        selected_role = (
            parse_staff_role(role)
        )

        query = query.where(
            User.role
            == selected_role
        )

        count_query = (
            count_query.where(
                User.role
                == selected_role
            )
        )

    if is_active is not None:
        query = query.where(
            User.is_active
            == is_active
        )

        count_query = (
            count_query.where(
                User.is_active
                == is_active
            )
        )

    if search:
        term = (
            f"%{search.strip()}%"
        )

        search_condition = (
            User.name.ilike(term)
            | User.email.ilike(term)
            | User.phone.ilike(term)
        )

        query = query.where(
            search_condition
        )

        count_query = (
            count_query.where(
                search_condition
            )
        )

    total = (
        await db.scalar(
            count_query
        )
    ) or 0

    rows = (
        await db.scalars(
            query
            .order_by(
                User.created_at.desc()
            )
            .offset(
                (page - 1)
                * size
            )
            .limit(size)
        )
    ).all()

    return AdminListOut(
        items=[
            serialize_admin(row)
            for row in rows
        ],
        total=total,
        page=page,
        size=size,
    )


@router.post(
    "",
    response_model=AdminOut,
    status_code=201,
)
async def create_admin(
    data: AdminCreate,
    db: AsyncSession = Depends(
        get_db
    ),
    actor: User = Depends(
        require_permission(
            "admins.create"
        )
    ),
):
    role = parse_staff_role(
        data.role
    )

    ensure_actor_can_manage_role(
        actor,
        role,
    )

    email = (
        data.email.lower().strip()
    )

    phone = (
        data.phone.strip()
        if data.phone
        else None
    )

    await check_unique_email(
        db,
        email,
    )

    await check_unique_phone(
        db,
        phone,
    )

    if (
        data.property_ids
        and role not in PROPERTY_ROLES
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                "Property assignments are only "
                "allowed for Property Owner "
                "and Property Manager"
            ),
        )

    property_ids = (
        await validate_property_ids(
            db,
            data.property_ids,
        )
        if role in PROPERTY_ROLES
        else []
    )

    if (
        data.permission_ids
        and role not in PERMISSION_ROLES
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                "Permissions are only assignable to "
                "Admin, Accountant, Property Owner "
                "and Property Manager roles"
            ),
        )
    
    if role == UserRole.PROPERTY_OWNER and not data.permission_ids:
        permissions = await get_owner_default_permissions(db)
    elif role in PERMISSION_ROLES:
        permissions = await validate_permissions(
            db,
            data.permission_ids,
        )
    else:
        permissions = []

    await ensure_actor_can_assign_permissions(
        db,
        actor,
        permissions,
    )

    user = User(
        name=data.name.strip(),
        email=email,
        phone=phone,
        password_hash=hash_password(
            data.password
        ),
        role=role,
        is_active=data.is_active,
        email_verified=False,
        aadhar=data.aadhar,
        pan=data.pan,
    )

    try:
        db.add(user)

        await db.flush()

        await replace_property_assignments(
            db,
            user,
            role,
            property_ids,
        )

        await replace_permissions(
            db,
            user,
            role,
            permissions,
        )

        await db.commit()

    except Exception:
        await db.rollback()
        raise

    user = await get_staff(
        db,
        user.id,
    )

    if not user:
        raise HTTPException(
            status_code=500,
            detail=(
                "Staff account was created "
                "but could not be loaded"
            ),
        )

    return serialize_admin(
        user
    )


@router.get(
    "/{admin_id}",
    response_model=AdminOut,
)
async def get_admin(
    admin_id: uuid.UUID,
    db: AsyncSession = Depends(
        get_db
    ),
    _: User = Depends(
        require_permission(
            "admins.view"
        )
    ),
):
    admin = await get_staff(
        db,
        admin_id,
    )

    if not admin:
        raise HTTPException(
            status_code=404,
            detail=(
                "Admin/staff account "
                "not found"
            ),
        )

    return serialize_admin(
        admin
    )


@router.patch(
    "/{admin_id}",
    response_model=AdminOut,
)
async def update_admin(
    admin_id: uuid.UUID,
    data: AdminUpdate,
    db: AsyncSession = Depends(
        get_db
    ),
    actor: User = Depends(
        require_permission(
            "admins.update"
        )
    ),
):
    admin = await get_staff(
        db,
        admin_id,
    )

    if not admin:
        raise HTTPException(
            status_code=404,
            detail=(
                "Admin/staff account "
                "not found"
            ),
        )

    ensure_actor_can_manage_role(
        actor,
        admin.role,
    )

    target_role = (
        parse_staff_role(
            data.role
        )
        if data.role is not None
        else admin.role
    )

    ensure_actor_can_manage_role(
        actor,
        target_role,
    )

    if (
        actor.id == admin.id
        and target_role != admin.role
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                "You cannot change "
                "your own role"
            ),
        )

    if (
        actor.id == admin.id
        and data.is_active is False
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                "You cannot deactivate "
                "your own account"
            ),
        )

    target_is_active = (
        data.is_active
        if data.is_active is not None
        else admin.is_active
    )

    await ensure_super_admin_safety(
        db,
        admin,
        target_role,
        target_is_active,
    )

    if (
        data.property_ids
        and target_role
        not in PROPERTY_ROLES
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                "Property assignments are only "
                "allowed for Property Owner "
                "and Property Manager"
            ),
        )

    if (
        data.permission_ids
        and target_role not in PERMISSION_ROLES
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                "Permissions are only assignable to "
                "Admin, Accountant, Property Owner "
                "and Property Manager roles"
            ),
        )

    role_changed = (
        target_role != admin.role
    )

    existing_property_ids = [
        link.property_id
        for link in admin.properties
    ]

    existing_permissions = [
        link.permission
        for link in admin.permissions
        if link.permission
    ]

    updates = data.model_dump(
        exclude_unset=True,
        exclude={
            "password",
            "role",
            "permission_ids",
            "property_ids",
        },
    )

    if "email" in updates:
        email = (
            str(
                updates["email"]
            )
            .lower()
            .strip()
        )

        await check_unique_email(
            db,
            email,
            admin.id,
        )

        if email != (
            admin.email or ""
        ).lower():
            admin.email_verified = False

        updates["email"] = email

    if "phone" in updates:
        phone = (
            updates["phone"].strip()
            if updates["phone"]
            else None
        )

        await check_unique_phone(
            db,
            phone,
            admin.id,
        )

        updates["phone"] = phone

    for key, value in updates.items():
        setattr(
            admin,
            key,
            value,
        )

    if data.password is not None:
        admin.password_hash = (
            hash_password(
                data.password
            )
        )

    property_ids = (
        existing_property_ids
        if target_role in PROPERTY_ROLES
        else []
    )

    if data.property_ids is not None:
        property_ids = (
            await validate_property_ids(
                db,
                data.property_ids,
            )
            if target_role
            in PROPERTY_ROLES
            else []
        )

    if (
        role_changed
        or data.property_ids
        is not None
        or target_role
        not in PROPERTY_ROLES
    ):
        await replace_property_assignments(
            db,
            admin,
            target_role,
            property_ids,
        )

    if (
        role_changed
        and target_role == UserRole.PROPERTY_OWNER
        and data.permission_ids is None
    ):

     #Owner gets default permissions when changing into Owner.
       permissions = await get_owner_default_permissions(db)
    elif data.permission_ids is not None:
       permissions = (
                await validate_permissions(
                    db,
                    data.permission_ids,
                )
                if target_role in PERMISSION_ROLES
                else []
            )
    elif target_role in PERMISSION_ROLES:
            permissions = existing_permissions
    else:
            permissions = []



    if (
        role_changed
        or data.permission_ids
        is not None
        or target_role
        not in PERMISSION_ROLES
    ):
        await ensure_actor_can_assign_permissions(
            db,
            actor,
            permissions,
        )

        await replace_permissions(
            db,
            admin,
            target_role,
            permissions,
        )

    admin.role = target_role

    try:
        await db.commit()

    except Exception:
        await db.rollback()
        raise

    admin = await get_staff(
        db,
        admin.id,
    )

    if not admin:
        raise HTTPException(
            status_code=500,
            detail=(
                "Staff account was updated "
                "but could not be loaded"
            ),
        )

    return serialize_admin(
        admin
    )


@router.delete(
    "/{admin_id}",
    response_model=AdminDeleteOut,
)
async def delete_admin(
    admin_id: uuid.UUID,
    db: AsyncSession = Depends(
        get_db
    ),
    actor: User = Depends(
        require_permission(
            "admins.delete"
        )
    ),
):
    if actor.id == admin_id:
        raise HTTPException(
            status_code=400,
            detail=(
                "You cannot delete "
                "your own account"
            ),
        )

    admin = await get_staff(
        db,
        admin_id,
    )

    if not admin:
        raise HTTPException(
            status_code=404,
            detail=(
                "Admin/staff account "
                "not found"
            ),
        )

    ensure_actor_can_manage_role(
        actor,
        admin.role,
    )

    await ensure_super_admin_delete_safety(
        db,
        admin,
    )

    try:
        await db.delete(admin)
        await db.commit()

    except Exception:
        await db.rollback()
        raise

    return AdminDeleteOut(
        message=(
            "Admin/staff account "
            "deleted successfully"
        )
    )
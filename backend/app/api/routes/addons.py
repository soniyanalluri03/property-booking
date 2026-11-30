import uuid

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import require_roles
from app.db.session import get_db
from app.models import AddOn, Property, UserRole
from app.models.entities import PropertyTypeMaster
from app.schemas import AddOnCreate, AddOnUpdate, AddOnOut


router = APIRouter(
    prefix="/addons",
    tags=["Add-ons"],
)


admin_or_owner = Depends(
    require_roles(
        UserRole.SUPER_ADMIN,
        UserRole.ADMIN,
        UserRole.PROPERTY_OWNER,
        UserRole.PROPERTY_MANAGER,
    )
)


async def get_property_type_master(
    db: AsyncSession,
    property_type_code: str,
):
    return await db.scalar(
        select(PropertyTypeMaster).where(
            func.lower(PropertyTypeMaster.code)
            == str(property_type_code).strip().lower()
        )
    )


async def validate_addons_allowed(
    db: AsyncSession,
    property_row: Property,
):
    property_type_master = (
        await get_property_type_master(
            db,
            property_row.property_type,
        )
    )

    if not property_type_master:
        raise HTTPException(
            status_code=400,
            detail="Invalid property type",
        )

    if not property_type_master.is_active:
        raise HTTPException(
            status_code=400,
            detail="Property type is inactive",
        )

    if not property_type_master.addons_allowed:
        raise HTTPException(
            status_code=400,
            detail=(
                f"Add-ons are not allowed for "
                f"{property_type_master.name}"
            ),
        )

    return property_type_master


@router.post(
    "",
    response_model=AddOnOut,
    status_code=201,
)
async def create_addon(
    data: AddOnCreate,
    db: AsyncSession = Depends(get_db),
    _=admin_or_owner,
):
    property_row = await db.get(
        Property,
        data.property_id,
    )

    if not property_row:
        raise HTTPException(
            status_code=404,
            detail="Property not found",
        )

    await validate_addons_allowed(
        db,
        property_row,
    )

    name = data.name.strip()

    existing = await db.scalar(
        select(AddOn).where(
            AddOn.property_id == data.property_id,
            AddOn.name.ilike(name),
        )
    )

    if existing:
        raise HTTPException(
            status_code=409,
            detail=(
                "This add-on already exists "
                "for this property"
            ),
        )

    row = AddOn(
        property_id=data.property_id,
        name=name,
        price=data.price,
        per_person=data.per_person,
        max_quantity=data.max_quantity,
        is_active=data.is_active,
    )

    db.add(row)

    try:
        await db.commit()
        await db.refresh(row)

    except Exception:
        await db.rollback()
        raise

    return row


@router.get(
    "",
    response_model=list[AddOnOut],
)
async def list_addons(
    property_id: uuid.UUID | None = Query(
        default=None
    ),
    active_only: bool = True,
    db: AsyncSession = Depends(get_db),
):
    query = select(AddOn)

    if property_id is not None:
        query = query.where(
            AddOn.property_id == property_id
        )

    if active_only:
        query = query.where(
            AddOn.is_active.is_(True)
        )

    result = await db.scalars(
        query.order_by(
            AddOn.name
        )
    )

    return list(
        result.all()
    )


@router.get(
    "/property/{property_id}",
    response_model=list[AddOnOut],
)
async def list_property_addons(
    property_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    property_row = await db.get(
        Property,
        property_id,
    )

    if not property_row:
        raise HTTPException(
            status_code=404,
            detail="Property not found",
        )

    property_type_master = (
        await get_property_type_master(
            db,
            property_row.property_type,
        )
    )

    if not property_type_master:
        return []

    if not property_type_master.is_active:
        return []

    if not property_type_master.addons_allowed:
        return []

    result = await db.scalars(
        select(AddOn)
        .where(
            AddOn.property_id == property_id,
            AddOn.is_active.is_(True),
        )
        .order_by(
            AddOn.name
        )
    )

    return list(
        result.all()
    )


@router.get(
    "/{addon_id}",
    response_model=AddOnOut,
)
async def get_addon(
    addon_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    row = await db.get(
        AddOn,
        addon_id,
    )

    if not row:
        raise HTTPException(
            status_code=404,
            detail="Add-on not found",
        )

    return row


@router.patch(
    "/{addon_id}",
    response_model=AddOnOut,
)
async def update_addon(
    addon_id: uuid.UUID,
    data: AddOnUpdate,
    db: AsyncSession = Depends(get_db),
    _=admin_or_owner,
):
    row = await db.get(
        AddOn,
        addon_id,
    )

    if not row:
        raise HTTPException(
            status_code=404,
            detail="Add-on not found",
        )

    property_row = await db.get(
        Property,
        row.property_id,
    )

    if not property_row:
        raise HTTPException(
            status_code=404,
            detail="Property not found",
        )

    await validate_addons_allowed(
        db,
        property_row,
    )

    updates = data.model_dump(
        exclude_unset=True
    )

    if "name" in updates:
        updates["name"] = (
            updates["name"].strip()
        )

        existing = await db.scalar(
            select(AddOn).where(
                AddOn.property_id
                == row.property_id,

                AddOn.name.ilike(
                    updates["name"]
                ),

                AddOn.id != addon_id,
            )
        )

        if existing:
            raise HTTPException(
                status_code=409,
                detail=(
                    "This add-on already "
                    "exists for this property"
                ),
            )

    for field, value in updates.items():
        setattr(
            row,
            field,
            value,
        )

    try:
        await db.commit()
        await db.refresh(row)

    except Exception:
        await db.rollback()
        raise

    return row


@router.delete(
    "/{addon_id}"
)
async def delete_addon(
    addon_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _=admin_or_owner,
):
    row = await db.get(
        AddOn,
        addon_id,
    )

    if not row:
        raise HTTPException(
            status_code=404,
            detail="Add-on not found",
        )

    try:
        await db.delete(row)
        await db.commit()

    except Exception:
        await db.rollback()
        raise

    return {
        "message":
            "Add-on deleted successfully"
    }
import uuid
from datetime import date, timedelta

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import require_permission_or_roles, require_property_access
from app.db.session import get_db
from app.models import Property, PropertyBlockedDate, RoomInventory, RoomType, User, UserRole
from app.schemas import InventoryUpsert


router = APIRouter(prefix="/inventory", tags=["Room Inventory & Block Dates"])

# Owners/managers can manage only assigned properties
PROPERTY_TEAM_ROLES = (UserRole.PROPERTY_OWNER, UserRole.PROPERTY_MANAGER)


def get_property_type(value):
    raw = getattr(value, "value", value)
    return str(raw or "").strip().lower()


class RoomBlockCreate(BaseModel):
    date: date
    blocked_rooms: int = Field(ge=1)


class RoomBlockRangeCreate(BaseModel):
    start_date: date
    end_date: date
    blocked_rooms: int = Field(ge=1)


class RoomBlockUpdate(BaseModel):
    blocked_rooms: int = Field(ge=0)


class PropertyBlockCreate(BaseModel):
    date: date
    reason: str | None = Field(default=None, max_length=255)


class PropertyBlockUpdate(BaseModel):
    reason: str | None = Field(default=None, max_length=255)


@router.get("/{room_type_id}")
async def get_inventory(
    room_type_id: uuid.UUID,
    start: date,
    end: date,
    db: AsyncSession = Depends(get_db),
):
    if end < start:
        raise HTTPException(status_code=400, detail="End date must be after start date")

    rows = (
        await db.scalars(
            select(RoomInventory)
            .where(
                RoomInventory.room_type_id == room_type_id,
                RoomInventory.date >= start,
                RoomInventory.date <= end,
            )
            .order_by(RoomInventory.date)
        )
    ).all()

    return [
        {
            "id": row.id,
            "date": row.date,
            "available_rooms": row.available_rooms,
            "blocked_rooms": row.blocked_rooms,
            "effective_available_rooms": 0 if row.closed else max(row.available_rooms - row.blocked_rooms, 0),
            "price": row.price,
            "closed": row.closed,
        }
        for row in rows
    ]


@router.put("/{room_type_id}")
async def upsert_inventory(
    room_type_id: uuid.UUID,
    items: list[InventoryUpsert],
    db: AsyncSession = Depends(get_db),
    user: User = Depends(
        require_permission_or_roles("inventory.update", *PROPERTY_TEAM_ROLES)
    ),
):
    room = await db.get(RoomType, room_type_id)

    if not room:
        raise HTTPException(status_code=404, detail="Room type not found")

    # Verify access to the room's property
    await require_property_access(room.property_id, user, db)

    for item in items:
        row = await db.scalar(
            select(RoomInventory).where(
                RoomInventory.room_type_id == room_type_id,
                RoomInventory.date == item.date,
            )
        )

        if row:
            for key, value in item.model_dump().items():
                setattr(row, key, value)
        else:
            db.add(RoomInventory(room_type_id=room_type_id, **item.model_dump()))

    await db.commit()

    return {"message": "Inventory updated", "count": len(items)}


async def get_resort_room(db: AsyncSession, room_type_id: uuid.UUID):
    room = await db.get(RoomType, room_type_id)

    if not room:
        raise HTTPException(status_code=404, detail="Room type not found")

    property_obj = await db.get(Property, room.property_id)

    if not property_obj:
        raise HTTPException(status_code=404, detail="Property not found")

    if get_property_type(property_obj.property_type) != "resort":
        raise HTTPException(
            status_code=400,
            detail="Room blocking is only available for Resort properties",
        )

    return room


async def get_authorized_resort_room(
    db: AsyncSession,
    user: User,
    room_type_id: uuid.UUID,
):
    # Validate both room type and assigned-property access
    room = await get_resort_room(db, room_type_id)
    await require_property_access(room.property_id, user, db)
    return room


@router.get("/rooms/{room_type_id}/block-dates")
async def get_room_block_dates(
    room_type_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(
        require_permission_or_roles("block_dates.view", *PROPERTY_TEAM_ROLES)
    ),
):
    room = await get_authorized_resort_room(db, user, room_type_id)

    rows = (
        await db.scalars(
            select(RoomInventory)
            .where(
                RoomInventory.room_type_id == room.id,
                RoomInventory.blocked_rooms > 0,
            )
            .order_by(RoomInventory.date)
        )
    ).all()

    return [
        {
            "id": row.id,
            "room_type_id": row.room_type_id,
            "date": row.date,
            "total_rooms": room.total_rooms,
            "available_rooms": row.available_rooms,
            "blocked_rooms": row.blocked_rooms,
            "effective_available_rooms": max(row.available_rooms - row.blocked_rooms, 0),
        }
        for row in rows
    ]


@router.post("/rooms/{room_type_id}/block-dates", status_code=201)
async def create_room_block_date(
    room_type_id: uuid.UUID,
    data: RoomBlockCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(
        require_permission_or_roles("block_dates.create", *PROPERTY_TEAM_ROLES)
    ),
):
    room = await get_authorized_resort_room(db, user, room_type_id)

    if data.blocked_rooms > room.total_rooms:
        raise HTTPException(
            status_code=400,
            detail=f"Blocked rooms cannot exceed total rooms ({room.total_rooms})",
        )

    row = await db.scalar(
        select(RoomInventory).where(
            RoomInventory.room_type_id == room_type_id,
            RoomInventory.date == data.date,
        )
    )

    if row:
        if row.blocked_rooms > 0:
            raise HTTPException(
                status_code=409,
                detail="Rooms are already blocked for this date. Use update instead.",
            )

        if data.blocked_rooms > row.available_rooms:
            raise HTTPException(
                status_code=400,
                detail=f"Blocked rooms cannot exceed currently available rooms ({row.available_rooms})",
            )

        row.blocked_rooms = data.blocked_rooms
    else:
        row = RoomInventory(
            room_type_id=room_type_id,
            date=data.date,
            available_rooms=room.total_rooms,
            blocked_rooms=data.blocked_rooms,
            price=None,
            closed=False,
        )
        db.add(row)

    await db.commit()
    await db.refresh(row)

    return {
        "message": "Rooms blocked successfully",
        "id": row.id,
        "room_type_id": room_type_id,
        "date": row.date,
        "total_rooms": room.total_rooms,
        "available_rooms": row.available_rooms,
        "blocked_rooms": row.blocked_rooms,
        "effective_available_rooms": max(row.available_rooms - row.blocked_rooms, 0),
    }


@router.post("/rooms/{room_type_id}/block-range", status_code=201)
async def create_room_block_range(
    room_type_id: uuid.UUID,
    data: RoomBlockRangeCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(
        require_permission_or_roles("block_dates.create", *PROPERTY_TEAM_ROLES)
    ),
):
    if data.end_date < data.start_date:
        raise HTTPException(
            status_code=400,
            detail="End date must be greater than or equal to start date",
        )

    room = await get_authorized_resort_room(db, user, room_type_id)

    if data.blocked_rooms > room.total_rooms:
        raise HTTPException(
            status_code=400,
            detail=f"Blocked rooms cannot exceed total rooms ({room.total_rooms})",
        )

    dates = []
    current_date = data.start_date

    while current_date <= data.end_date:
        dates.append(current_date)
        current_date += timedelta(days=1)

    existing_rows = (
        await db.scalars(
            select(RoomInventory).where(
                RoomInventory.room_type_id == room_type_id,
                RoomInventory.date.in_(dates),
            )
        )
    ).all()

    rows_by_date = {row.date: row for row in existing_rows}

    # Validate all dates before saving
    for block_date in dates:
        row = rows_by_date.get(block_date)
        available_rooms = row.available_rooms if row else room.total_rooms

        if data.blocked_rooms > available_rooms:
            raise HTTPException(
                status_code=400,
                detail=(
                    f"Cannot block {data.blocked_rooms} room(s) on {block_date}. "
                    f"Only {available_rooms} room(s) are currently available."
                ),
            )

    updated_rows = []

    for block_date in dates:
        row = rows_by_date.get(block_date)

        if row:
            row.blocked_rooms = data.blocked_rooms
        else:
            row = RoomInventory(
                room_type_id=room_type_id,
                date=block_date,
                available_rooms=room.total_rooms,
                blocked_rooms=data.blocked_rooms,
                price=None,
                closed=False,
            )
            db.add(row)

        updated_rows.append(row)

    await db.commit()

    return {
        "message": "Rooms blocked successfully",
        "room_type_id": room_type_id,
        "start_date": data.start_date,
        "end_date": data.end_date,
        "blocked_rooms": data.blocked_rooms,
        "days_updated": len(updated_rows),
        "dates": [row.date for row in updated_rows],
    }


@router.patch("/rooms/{room_type_id}/block-dates/{block_date}")
async def update_room_block_date(
    room_type_id: uuid.UUID,
    block_date: date,
    data: RoomBlockUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(
        require_permission_or_roles("block_dates.update", *PROPERTY_TEAM_ROLES)
    ),
):
    room = await get_authorized_resort_room(db, user, room_type_id)

    row = await db.scalar(
        select(RoomInventory).where(
            RoomInventory.room_type_id == room_type_id,
            RoomInventory.date == block_date,
        )
    )

    if not row:
        raise HTTPException(status_code=404, detail="Inventory record not found for this date")

    if data.blocked_rooms > room.total_rooms:
        raise HTTPException(
            status_code=400,
            detail=f"Blocked rooms cannot exceed total rooms ({room.total_rooms})",
        )

    if data.blocked_rooms > row.available_rooms:
        raise HTTPException(
            status_code=400,
            detail=f"Blocked rooms cannot exceed currently available rooms ({row.available_rooms})",
        )

    row.blocked_rooms = data.blocked_rooms

    await db.commit()
    await db.refresh(row)

    return {
        "message": "Blocked rooms updated successfully",
        "date": row.date,
        "available_rooms": row.available_rooms,
        "blocked_rooms": row.blocked_rooms,
        "effective_available_rooms": max(row.available_rooms - row.blocked_rooms, 0),
    }


@router.delete("/rooms/{room_type_id}/block-dates/{block_date}")
async def delete_room_block_date(
    room_type_id: uuid.UUID,
    block_date: date,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(
        require_permission_or_roles("block_dates.delete", *PROPERTY_TEAM_ROLES)
    ),
):
    await get_authorized_resort_room(db, user, room_type_id)

    row = await db.scalar(
        select(RoomInventory).where(
            RoomInventory.room_type_id == room_type_id,
            RoomInventory.date == block_date,
        )
    )

    if not row or row.blocked_rooms <= 0:
        raise HTTPException(status_code=404, detail="Blocked date not found")

    # Keep inventory row and remove only the manual block
    row.blocked_rooms = 0
    await db.commit()

    return {"message": "Room block removed successfully"}


async def get_whole_property(db: AsyncSession, property_id: uuid.UUID):
    property_obj = await db.get(Property, property_id)

    if not property_obj:
        raise HTTPException(status_code=404, detail="Property not found")

    if get_property_type(property_obj.property_type) not in (
        "farm",
        "farmhouse",
        "function_hall",
    ):
        raise HTTPException(
            status_code=400,
            detail="Whole property date blocking is only available for Farmhouse and Function Hall",
        )

    return property_obj


@router.get("/properties/{property_id}/block-dates")
async def get_property_block_dates(
    property_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _role_user: User = Depends(
        require_permission_or_roles("block_dates.view", *PROPERTY_TEAM_ROLES)
    ),
    _property_user: User = Depends(require_property_access),
):
    property_obj = await get_whole_property(db, property_id)

    rows = (
        await db.scalars(
            select(PropertyBlockedDate)
            .where(PropertyBlockedDate.property_id == property_id)
            .order_by(PropertyBlockedDate.date)
        )
    ).all()

    return {
        "property_id": property_obj.id,
        "property_name": property_obj.name,
        "property_type": get_property_type(property_obj.property_type),
        "blocked_dates": [
            {"id": row.id, "date": row.date, "reason": row.reason}
            for row in rows
        ],
    }


@router.post("/properties/{property_id}/block-dates", status_code=201)
async def create_property_block_date(
    property_id: uuid.UUID,
    data: PropertyBlockCreate,
    db: AsyncSession = Depends(get_db),
    _role_user: User = Depends(
        require_permission_or_roles("block_dates.create", *PROPERTY_TEAM_ROLES)
    ),
    _property_user: User = Depends(require_property_access),
):
    property_obj = await get_whole_property(db, property_id)

    existing = await db.scalar(
        select(PropertyBlockedDate).where(
            PropertyBlockedDate.property_id == property_id,
            PropertyBlockedDate.date == data.date,
        )
    )

    if existing:
        raise HTTPException(
            status_code=409,
            detail="This property is already blocked for the selected date",
        )

    blocked = PropertyBlockedDate(
        property_id=property_id,
        date=data.date,
        reason=data.reason,
    )

    db.add(blocked)
    await db.commit()
    await db.refresh(blocked)

    return {
        "message": "Property date blocked successfully",
        "id": blocked.id,
        "property_id": property_obj.id,
        "property_type": get_property_type(property_obj.property_type),
        "date": blocked.date,
        "reason": blocked.reason,
    }


@router.patch("/properties/{property_id}/block-dates/{block_date}")
async def update_property_block_date(
    property_id: uuid.UUID,
    block_date: date,
    data: PropertyBlockUpdate,
    db: AsyncSession = Depends(get_db),
    _role_user: User = Depends(
        require_permission_or_roles("block_dates.update", *PROPERTY_TEAM_ROLES)
    ),
    _property_user: User = Depends(require_property_access),
):
    await get_whole_property(db, property_id)

    blocked = await db.scalar(
        select(PropertyBlockedDate).where(
            PropertyBlockedDate.property_id == property_id,
            PropertyBlockedDate.date == block_date,
        )
    )

    if not blocked:
        raise HTTPException(status_code=404, detail="Blocked date not found")

    blocked.reason = data.reason

    await db.commit()
    await db.refresh(blocked)

    return {
        "message": "Blocked date updated successfully",
        "id": blocked.id,
        "date": blocked.date,
        "reason": blocked.reason,
    }


@router.delete("/properties/{property_id}/block-dates/{block_date}")
async def delete_property_block_date(
    property_id: uuid.UUID,
    block_date: date,
    db: AsyncSession = Depends(get_db),
    _role_user: User = Depends(
        require_permission_or_roles("block_dates.delete", *PROPERTY_TEAM_ROLES)
    ),
    _property_user: User = Depends(require_property_access),
):
    await get_whole_property(db, property_id)

    blocked = await db.scalar(
        select(PropertyBlockedDate).where(
            PropertyBlockedDate.property_id == property_id,
            PropertyBlockedDate.date == block_date,
        )
    )

    if not blocked:
        raise HTTPException(status_code=404, detail="Blocked date not found")

    await db.delete(blocked)
    await db.commit()

    return {"message": "Property block removed successfully"}
import uuid
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, Query

from sqlalchemy import (
    delete,
    func,
    select,
)

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.db.session import get_db

from app.models import (
    Property,
    PropertyStatus,
    PropertyImage,
    RoomType,
    PropertyUser,
    UserRole,
    User,
)

from app.models.entities import (
    RoomImage,
    PropertyTypeMaster,
)

from app.schemas import (
    HotelCreate,
    HotelUpdate,
    RoomCreate,
    RoomUpdate,
    RoomOut,
)
from app.schemas.common import PropertyTransferRequest
from app.api.deps import (
    require_permission,
    require_permission_or_roles,
    require_property_access,
)

from app.services.helpers import slugify


# =========================================================
# ROUTER
# =========================================================

router = APIRouter(
    prefix="/properties",
    tags=["Properties"],
)


# =========================================================
# PROPERTY TYPE MASTER HELPER
# =========================================================

async def get_property_type_master(
    db: AsyncSession,
    code: str,
    active_only: bool = True,
):
    """
    Find Property Type Master using its code.

    Matching is case-insensitive.

    Example:
        FARM
        farm
        Farm

    all resolve to the same master record.
    """

    normalized_code = (
        str(code or "")
        .strip()
        .lower()
    )

    if not normalized_code:
        return None

    query = (
        select(PropertyTypeMaster)
        .where(
            func.lower(
                PropertyTypeMaster.code
            ) == normalized_code
        )
    )

    if active_only:
        query = query.where(
            PropertyTypeMaster.is_active.is_(True)
        )

    return await db.scalar(query)


# =========================================================
# PROPERTY TYPE MASTER VALIDATION
# =========================================================

def validate_property_type_rules(
    property_type_master: PropertyTypeMaster,
    *,
    room_count: int,
    min_guests,
    max_guests,
    extra_guest_price,
):
    """
    Validate property fields using Property Type Master.

    There are NO hardcoded:

        resort
        farmhouse
        function_hall

    rules here.

    Everything below comes from PropertyTypeMaster.
    """

    type_name = (
        property_type_master.name
        or property_type_master.code
    )

    # =====================================================
    # ROOMS
    # =====================================================

    if (
        property_type_master.rooms_required
        and room_count <= 0
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                f"At least one room type is "
                f"required for {type_name}"
            ),
        )

    if (
        not property_type_master.rooms_required
        and room_count > 0
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                f"Room types are not allowed "
                f"for {type_name}"
            ),
        )

    # =====================================================
    # MIN GUESTS
    # =====================================================

    if (
        property_type_master.min_guests_required
        and min_guests is None
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                f"min_guests is required "
                f"for {type_name}"
            ),
        )

    # =====================================================
    # MAX GUESTS
    # =====================================================

    if (
        property_type_master.max_guests_required
        and max_guests is None
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                f"max_guests is required "
                f"for {type_name}"
            ),
        )

    # =====================================================
    # MIN / MAX RELATIONSHIP
    # =====================================================

    if (
        min_guests is not None
        and max_guests is not None
        and max_guests < min_guests
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                "max_guests must be greater "
                "than or equal to min_guests"
            ),
        )

    # =====================================================
    # EXTRA GUEST PRICE
    # =====================================================

    if (
        property_type_master.extra_guest_price_required
        and extra_guest_price is None
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                f"extra_guest_price is required "
                f"for {type_name}"
            ),
        )

    if (
        not property_type_master.extra_guests_allowed
        and extra_guest_price is not None
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                f"Extra guest pricing is not "
                f"allowed for {type_name}"
            ),
        )


# =========================================================
# SERIALIZER
# =========================================================

def serialize(
    p: Property,
) -> dict:

    return {
        "id": p.id,
        "name": p.name,
        "slug": p.slug,

        # Dynamic Master Data code
        "property_type": p.property_type,

        "city": p.city,
        "area": p.area,
        "address": p.address,
        "state": p.state,
        "pincode": p.pincode,
        "country": p.country,

        "embed_url": p.embed_url,
        "description": p.description,

        # =================================================
        # PRICING / GUESTS
        # =================================================

        "base_price": p.base_price,

        "min_guests": p.min_guests,
        "max_guests": p.max_guests,

        "extra_guest_price":
            p.extra_guest_price,

        # Calculated only.
        # This is NOT stored in database.
        "max_extra_guests": (
            p.max_guests - p.min_guests
            if (
                p.min_guests is not None
                and p.max_guests is not None
                and p.max_guests >= p.min_guests
            )
            else 0
        ),

        "max_capacity":
            p.max_capacity,

        "rating":
            p.rating,

        "traveller_categories":
            p.traveller_categories,

        "amenities":
            p.amenities,

        "meal_options":
            p.meal_options,

        "free_cancellation":
            p.free_cancellation,

        "pay_at_property":
            p.pay_at_property,

        "area_info":
            p.area_info,

        "house_rules":
            p.house_rules,

        "status":
            p.status.value,

        "is_featured":
            p.is_featured,

        "pets_allowed": p.pets_allowed,    

            "created_at":
            p.created_at,

# Expose the current person for the Admin transfer UI.
"created_by": (
    {
        "id": p.created_by.id,
        "name": p.created_by.name,
        "email": p.created_by.email,
        "role": p.created_by.role.value,
    }
    if p.created_by
    else None
),

        # =================================================
        # PROPERTY IMAGES
        # =================================================

        "images": [
            {
                "id": str(
                    image.id
                ),

                "category":
                    image.category,

                "url":
                    image.url,

                "sort_order":
                    image.sort_order,
            }
            for image in p.images
        ],

        # =================================================
        # ROOM TYPES
        # =================================================

        "room_types": [
            {
                "id":
                    room.id,

                "property_id":
                    room.property_id,

                "name":
                    room.name,

                "description":
                    room.description,

                "price":
                    room.price,

                "original_price":
                    room.original_price,

                "taxes":
                    room.taxes,

                "bed_type":
                    room.bed_type,

                "bed_count":
                    room.bed_count,

                "max_adults": room.max_adults,
                "max_children": room.max_children,
                "max_extra_beds": room.max_extra_beds,
                "extra_bed_price": room.extra_bed_price, "extra_bed_available": room.extra_bed_available,
                "size": room.size,

                "total_rooms":
                    room.total_rooms,

                "amenities":
                    room.amenities,

                "meal_options":
                    room.meal_options,

                "is_active":
                    room.is_active,

                "images": [
                    {
                        "id": str(
                            image.id
                        ),

                        "category":
                            image.category,

                        "url":
                            image.url,

                        "sort_order":
                            image.sort_order,
                    }
                    for image in room.images
                ],
            }
            for room in p.rooms
        ],
    }


# =========================================================
# LIST PROPERTIES
# =========================================================

@router.get(
    "",
    response_model=dict,
)
async def list_properties(
    city: str | None = None,
    area: str | None = None,
    property_type: str | None = None,
    status: str | None = "active",
    search: str | None = None,

    min_price: Decimal | None = None,
    max_price: Decimal | None = None,

    amenities: list[str] = Query(
        default=[]
    ),

    page: int = Query(
        1,
        ge=1,
    ),

    size: int = Query(
        20,
        ge=1,
        le=100,
    ),

    db: AsyncSession = Depends(
        get_db
    ),
):
    q = (
        select(Property)
       .options(
    selectinload(
        Property.created_by
    ),

    selectinload(
        Property.images
    ),

    selectinload(
        Property.rooms
    ).selectinload(
        RoomType.images
    ),
)
    )

    count = (
        select(
            func.count(
                func.distinct(
                    Property.id
                )
            )
        )
        .select_from(Property)
    )

    filters = []

    # =====================================================
    # CITY
    # =====================================================

    if city:
        filters.append(
            Property.city.ilike(
                f"%{city}%"
            )
        )

    # =====================================================
    # AREA
    # =====================================================

    if area:
        filters.append(
            Property.area.ilike(
                f"%{area}%"
            )
        )

    # =====================================================
    # PROPERTY TYPE
    # =====================================================

    if property_type:
        property_type_master = (
            await get_property_type_master(
                db,
                property_type,
                active_only=False,
            )
        )

        if not property_type_master:
            raise HTTPException(
                status_code=400,
                detail=(
                    "Invalid property type"
                ),
            )

        filters.append(
            Property.property_type
            == property_type_master.code
        )

    # =====================================================
    # STATUS
    # =====================================================

    if status:
        try:
            property_status = (
                PropertyStatus(
                    status
                )
            )

        except ValueError:
            raise HTTPException(
                status_code=400,
                detail=(
                    "Invalid property status"
                ),
            )

        filters.append(
            Property.status
            == property_status
        )

    # =====================================================
    # SEARCH
    # =====================================================

    if search:
        filters.append(
            Property.name.ilike(
                f"%{search}%"
            )
            |
            Property.city.ilike(
                f"%{search}%"
            )
            |
            Property.area.ilike(
                f"%{search}%"
            )
        )

    # =====================================================
    # APPLY FILTERS
    # =====================================================

    for condition in filters:
        q = q.where(
            condition
        )

        count = count.where(
            condition
        )

    # =====================================================
    # PRICE FILTER
    # =====================================================

    if (
        min_price is not None
        or max_price is not None
    ):
        q = q.join(
            RoomType,
            RoomType.property_id
            == Property.id,
            isouter=True,
        )

        count = count.join(
            RoomType,
            RoomType.property_id
            == Property.id,
            isouter=True,
        )

        if min_price is not None:
            price_filter = (
                (
                    RoomType.price
                    >= min_price
                )
                |
                (
                    Property.base_price
                    >= min_price
                )
            )

            q = q.where(
                price_filter
            )

            count = count.where(
                price_filter
            )

        if max_price is not None:
            price_filter = (
                (
                    RoomType.price
                    <= max_price
                )
                |
                (
                    Property.base_price
                    <= max_price
                )
            )

            q = q.where(
                price_filter
            )

            count = count.where(
                price_filter
            )

        q = q.distinct()

    # =====================================================
    # AMENITIES
    # =====================================================

    for amenity in amenities:
        q = q.where(
            Property.amenities.contains(
                [amenity]
            )
        )

        count = count.where(
            Property.amenities.contains(
                [amenity]
            )
        )

    # =====================================================
    # PAGINATION
    # =====================================================

    total = await db.scalar(
        count
    )

    properties = (
        await db.scalars(
            q.order_by(
                Property.is_featured.desc(),
                Property.rating.desc(),
            )
            .offset(
                (page - 1) * size
            )
            .limit(size)
        )
    ).unique().all()

    return {
        "items": [
            serialize(property_row)
            for property_row
            in properties
        ],

        "total":
            total or 0,

        "page":
            page,

        "size":
            size,
    }


# =========================================================
# GET PROPERTY BY SLUG
# =========================================================

@router.get(
    "/slug/{slug}"
)
async def get_property_slug(
    slug: str,

    db: AsyncSession = Depends(
        get_db
    ),
):
    property_row = await db.scalar(
        select(Property)
        .where(
            Property.slug == slug
        )
       .options(
    selectinload(
        Property.created_by
    ),

    selectinload(
        Property.images
    ),

    selectinload(
        Property.rooms
    ).selectinload(
        RoomType.images
    ),
)
    )

    if not property_row:
        raise HTTPException(
            status_code=404,
            detail="Property not found",
        )

    return serialize(
        property_row
    )


# =========================================================
# PROPERTY ASSIGNMENT OPTIONS
# =========================================================

@router.get(
    "/assignment/options"
)
async def property_assignment_options(
    db: AsyncSession = Depends(get_db),
    _: User = Depends(
        require_permission(
            "owners.assign_properties"
        )
    ),
):
    # Return active Super Admin, Admin and Property Owner users.
    users = (
        await db.scalars(
            select(User)
            .where(
                User.is_active.is_(True),
                User.role.in_(
                    [
                        UserRole.SUPER_ADMIN,
                        UserRole.ADMIN,
                        UserRole.PROPERTY_OWNER,
                    ]
                ),
            )
            .order_by(
                User.name.asc()
            )
        )
    ).all()

    return [
        {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role.value,
        }
        for user in users
    ]

# =========================================================
# GET PROPERTY BY ID
# =========================================================

@router.get(
    "/{property_id}"
)
async def get_property(
    property_id: uuid.UUID,

    db: AsyncSession = Depends(
        get_db
    ),
):
    property_row = await db.scalar(
        select(Property)
        .where(
            Property.id
            == property_id
        )
       .options(
    selectinload(
        Property.created_by
    ),

    selectinload(
        Property.images
    ),

    selectinload(
        Property.rooms
    ).selectinload(
        RoomType.images
    ),
)
    )

    if not property_row:
        raise HTTPException(
            status_code=404,
            detail="Property not found",
        )

    return serialize(
        property_row
    )


# =========================================================
# CREATE PROPERTY
# =========================================================

@router.post(
    "",
    status_code=201,
)
async def create_property(
    data: HotelCreate,

    db: AsyncSession = Depends(
        get_db
    ),

    user: User = Depends(
        require_permission_or_roles(
            "properties.create",
            UserRole.PROPERTY_OWNER,
        )
    ),
):
    # =====================================================
    # GENERATE UNIQUE SLUG
    # =====================================================

    base = slugify(
        f"{data.city}-"
        f"{data.area}-"
        f"{data.name}"
    )

    slug = base
    number = 1

    while await db.scalar(
        select(
            Property.id
        ).where(
            Property.slug
            == slug
        )
    ):
        number += 1

        slug = (
            f"{base}-{number}"
        )

    # =====================================================
    # PROPERTY TYPE MASTER
    # =====================================================

    property_type_master = (
        await get_property_type_master(
            db,
            data.property_type,
            active_only=True,
        )
    )

    if not property_type_master:
        raise HTTPException(
            status_code=400,
            detail=(
                "Invalid or inactive "
                "property type"
            ),
        )

    # =====================================================
    # PROPERTY STATUS
    # =====================================================

    try:
        property_status = (
            PropertyStatus(
                data.status
                or "draft"
            )
        )

    except ValueError:
        raise HTTPException(
            status_code=400,
            detail=(
                "Invalid property status"
            ),
        )

    # =====================================================
    # NESTED DATA
    # =====================================================

    images = (
        data.images
        or []
    )

    room_types = (
        data.room_types
        or []
    )

    # =====================================================
    # MASTER DATA VALIDATION
    # =====================================================

    validate_property_type_rules(
        property_type_master,

        room_count=len(
            room_types
        ),

        min_guests=
            data.min_guests,

        max_guests=
            data.max_guests,

        extra_guest_price=
            data.extra_guest_price,
    )

    # =====================================================
    # PROPERTY PAYLOAD
    # =====================================================

    payload = data.model_dump(
        exclude={
            "owner_id",
            "images",
            "room_types",
            "status",
            "property_type",
        }
    )

    # =====================================================
    # CREATE PROPERTY
    # =====================================================

    property_row = Property(
    **payload,

    property_type=
        property_type_master.code,

    slug=slug,

    status=
        property_status,

    created_by_id=
        user.id,
)

    db.add(
        property_row
    )

    try:
        await db.flush()

        # =================================================
        # OWNER
        # =================================================

        owner_id = None

        # Property owner creating
        # their own property.
        if (
            user.role
            == UserRole.PROPERTY_OWNER
        ):
            owner_id = (
                user.id
            )

        # Admin/Super Admin may assign
        # an owner.
        elif (
            data.owner_id
            is not None
        ):
            owner = await db.scalar(
                select(User)
                .where(
                    User.id
                    == data.owner_id,

                    User.role
                    == UserRole.PROPERTY_OWNER,

                    User.is_active.is_(
                        True
                    ),
                )
            )

            if not owner:
                raise HTTPException(
                    status_code=400,
                    detail=(
                        "Invalid or inactive "
                        "property owner"
                    ),
                )

            owner_id = (
                owner.id
            )

        # =================================================
        # PROPERTY OWNER RELATIONSHIP
        # =================================================

        if owner_id is not None:
            db.add(
                PropertyUser(
                    property_id=
                        property_row.id,

                    user_id=
                        owner_id,

                    role="owner",
                )
            )

        # =================================================
        # PROPERTY IMAGES
        # =================================================

        for image in images:
            db.add(
                PropertyImage(
                    property_id=
                        property_row.id,

                    **image.model_dump(),
                )
            )

        # =================================================
        # ROOM TYPES
        # =================================================

        for room in room_types:
            room_images = (
                room.images
                or []
            )

            room_payload = (
                room.model_dump(
                    exclude={
                        "images"
                    }
                )
            )

            room_row = RoomType(
                property_id=
                    property_row.id,

                **room_payload,
            )

            db.add(
                room_row
            )

            # Need room ID before
            # inserting room images.
            await db.flush()

            # =============================================
            # ROOM IMAGES
            # =============================================

            for image in room_images:
                db.add(
                    RoomImage(
                        room_type_id=
                            room_row.id,

                        **image.model_dump(),
                    )
                )

        await db.commit()

    except Exception:
        await db.rollback()
        raise

    return await get_property(
        property_row.id,
        db,
    )


# =========================================================
# TRANSFER PROPERTY
# =========================================================

@router.patch(
    "/{property_id}/transfer"
)
async def transfer_property(
    property_id: uuid.UUID,
    data: PropertyTransferRequest,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(
        require_permission(
            "owners.assign_properties"
        )
    ),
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

    target_user = await db.scalar(
        select(User).where(
            User.id == data.user_id,
            User.is_active.is_(True),
            User.role.in_(
                [
                    UserRole.SUPER_ADMIN,
                    UserRole.ADMIN,
                    UserRole.PROPERTY_OWNER,
                ]
            ),
        )
    )

    if not target_user:
        raise HTTPException(
            status_code=400,
            detail="Invalid or inactive transfer user",
        )

    # Remove the existing property-owner assignment before transfer.
    await db.execute(
        delete(PropertyUser).where(
            PropertyUser.property_id == property_id,
            PropertyUser.role == "owner",
        )
    )

    # Property Owners also need a property assignment for scoped access.
    if target_user.role == UserRole.PROPERTY_OWNER:
        db.add(
            PropertyUser(
                property_id=property_id,
                user_id=target_user.id,
                role="owner",
            )
        )

    property_row.created_by_id = target_user.id

    try:
        await db.commit()
    except Exception:
        await db.rollback()
        raise

    return await get_property(
        property_id,
        db,
    )

# =========================================================
# UPDATE PROPERTY
# =========================================================

@router.patch(
    "/{property_id}"
)
async def update_property(
    property_id: uuid.UUID,

    data: HotelUpdate,

    db: AsyncSession = Depends(
        get_db
    ),

    _role_user: User = Depends(
        require_permission_or_roles(
            "properties.update",
            UserRole.PROPERTY_OWNER,
            UserRole.PROPERTY_MANAGER,
        )
    ),

    _property_user: User = Depends(
        require_property_access
    ),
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
    values = data.model_dump(
        exclude_unset=True
    )
    images = values.pop(
    "images",
    None,
)
        # =====================================================
    # REGENERATE SLUG WHEN PROPERTY NAME/LOCATION CHANGES
    # =====================================================

    new_name = values.get("name", property_row.name)
    new_city = values.get("city", property_row.city)
    new_area = values.get("area", property_row.area)

    slug_fields_changed = (
        new_name != property_row.name
        or new_city != property_row.city
        or new_area != property_row.area
    )

    if slug_fields_changed:
        base_slug = slugify(
            f"{new_city}-{new_area}-{new_name}"
        )

        new_slug = base_slug
        number = 1

        while await db.scalar(
            select(Property.id).where(
                Property.slug == new_slug,
                Property.id != property_id
            )
        ):
            number += 1
            new_slug = f"{base_slug}-{number}"

        values["slug"] = new_slug

    # =====================================================
    # PROPERTY TYPE MASTER
    # =====================================================

    if "property_type" in values:
        property_type_master = (
            await get_property_type_master(
                db,
                values[
                    "property_type"
                ],
                active_only=True,
            )
        )

        if not property_type_master:
            raise HTTPException(
                status_code=400,
                detail=(
                    "Invalid or inactive "
                    "property type"
                ),
            )

        # Store canonical code
        values[
            "property_type"
        ] = (
            property_type_master.code
        )

    else:
        # Existing properties can still
        # resolve their rules even if the
        # master type was later disabled.
        property_type_master = (
            await get_property_type_master(
                db,
                property_row.property_type,
                active_only=False,
            )
        )

        if not property_type_master:
            raise HTTPException(
                status_code=400,
                detail=(
                    "Property has an invalid "
                    "property type"
                ),
            )

    # =====================================================
    # STATUS
    # =====================================================

    if "status" in values:
        try:
            values[
                "status"
            ] = PropertyStatus(
                values["status"]
            )

        except ValueError:
            raise HTTPException(
                status_code=400,
                detail=(
                    "Invalid property status"
                ),
            )

    # =====================================================
    # BUILD FINAL VALUES
    # Existing DB values + submitted values
    # =====================================================

    min_guests = values.get(
        "min_guests",
        property_row.min_guests,
    )

    max_guests = values.get(
        "max_guests",
        property_row.max_guests,
    )

    extra_guest_price = values.get(
        "extra_guest_price",
        property_row.extra_guest_price,
    )

    # =====================================================
    # EXISTING ROOM COUNT
    # =====================================================

    existing_room_count = (
        await db.scalar(
            select(
                func.count(
                    RoomType.id
                )
            )
            .where(
                RoomType.property_id
                == property_id
            )
        )
    ) or 0

    # =====================================================
    # MASTER DATA VALIDATION
    # =====================================================

    validate_property_type_rules(
        property_type_master,

        room_count=
            existing_room_count,

        min_guests=
            min_guests,

        max_guests=
            max_guests,

        extra_guest_price=
            extra_guest_price,
    )

    # =====================================================
    # APPLY UPDATE
    # =====================================================

    for key, value in (
        values.items()
    ):
        setattr(
            property_row,
            key,
            value,
        )
    if images is not None:
     await db.execute(
        delete(
            PropertyImage
        ).where(
            PropertyImage.property_id
            == property_id
        )
    )

    for image in images:
        image_data = (
            image.model_dump()
            if hasattr(
                image,
                "model_dump"
            )
            else image
        )

        db.add(
            PropertyImage(
                property_id=property_id,
                **image_data,
            )
        )    

    try:
        await db.commit()

    except Exception:
        await db.rollback()
        raise

    return await get_property(
        property_row.id,
        db,
    )


# DELETE PROPERTY
@router.delete("/{property_id}", status_code=204)
async def delete_property(
    property_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _role_user: User = Depends(
        require_permission_or_roles("properties.delete", UserRole.PROPERTY_OWNER)
    ),
    _property_user: User = Depends(require_property_access),
):
    # Owner can delete only an assigned property
    property_row = await db.get(Property, property_id)

    if not property_row:
        raise HTTPException(status_code=404, detail="Property not found")
    try:
        await db.delete(property_row)
        await db.commit()
    except Exception:
        await db.rollback()
        raise

# =========================================================
# ADD ROOM
# =========================================================

@router.post(
    "/{property_id}/rooms",
    response_model=RoomOut,
    status_code=201,
)
async def add_room(
    property_id: uuid.UUID,

    data: RoomCreate,

    db: AsyncSession = Depends(
        get_db
    ),

    _role_user: User = Depends(
        require_permission_or_roles(
            "rooms.create",
            UserRole.PROPERTY_OWNER,
            UserRole.PROPERTY_MANAGER,
        )
    ),

    _property_user: User = Depends(
        require_property_access
    ),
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

    # =====================================================
    # PROPERTY TYPE MASTER
    # =====================================================

    property_type_master = (
        await get_property_type_master(
            db,
            property_row.property_type,
            active_only=False,
        )
    )

    if not property_type_master:
        raise HTTPException(
            status_code=400,
            detail=(
                "Property has an invalid "
                "property type"
            ),
        )

    # =====================================================
    # CHECK WHETHER ROOMS ARE ALLOWED
    # =====================================================

    if not (
        property_type_master
        .rooms_required
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                f"Rooms are not allowed "
                f"for "
                f"{property_type_master.name}"
            ),
        )

    # =====================================================
    # ROOM IMAGES
    # =====================================================

    images = (
        data.images
        or []
    )

    room_payload = (
        data.model_dump(
            exclude={
                "images"
            }
        )
    )

    room = RoomType(
        property_id=
            property_id,

        **room_payload,
    )

    db.add(
        room
    )

    try:
        await db.flush()

        for image in images:
            db.add(
                RoomImage(
                    room_type_id=
                        room.id,

                    **image.model_dump(),
                )
            )

        await db.commit()

    except Exception:
        await db.rollback()
        raise

    # =====================================================
    # RELOAD ROOM WITH IMAGES
    # =====================================================

    room = await db.scalar(
        select(RoomType)
        .where(
            RoomType.id
            == room.id
        )
        .options(
            selectinload(
                RoomType.images
            )
        )
    )

    return room


# =========================================================
# UPDATE ROOM
# =========================================================

@router.patch(
    "/{property_id}/rooms/{room_id}",
    response_model=RoomOut,
)
async def update_room(
    property_id: uuid.UUID,
    room_id: uuid.UUID,

    data: RoomUpdate,

    db: AsyncSession = Depends(
        get_db
    ),

    _role_user: User = Depends(
        require_permission_or_roles(
            "rooms.update",
            UserRole.PROPERTY_OWNER,
            UserRole.PROPERTY_MANAGER,
        )
    ),

    _property_user: User = Depends(
        require_property_access
    ),
):
    room = await db.scalar(
        select(RoomType)
        .where(
            RoomType.id
            == room_id,

            RoomType.property_id
            == property_id,
        )
        .options(
            selectinload(
                RoomType.images
            )
        )
    )

    if not room:
        raise HTTPException(
            status_code=404,
            detail=(
                "Room not found "
                "for this property"
            ),
        )

    values = data.model_dump(
        exclude_unset=True
    )

    images = values.pop(
        "images",
        None,
    )

    # =====================================================
    # UPDATE ROOM FIELDS
    # =====================================================

    for key, value in (
        values.items()
    ):
        setattr(
            room,
            key,
            value,
        )

    # =====================================================
    # REPLACE ROOM IMAGES
    # =====================================================

    if images is not None:
        await db.execute(
            delete(
                RoomImage
            ).where(
                RoomImage.room_type_id
                == room.id
            )
        )

        for image in images:
            image_data = (
                image.model_dump()
                if hasattr(
                    image,
                    "model_dump"
                )
                else image
            )

            db.add(
                RoomImage(
                    room_type_id=
                        room.id,

                    **image_data,
                )
            )

    try:
        await db.commit()

    except Exception:
        await db.rollback()
        raise

    # =====================================================
    # RELOAD
    # =====================================================

    room = await db.scalar(
        select(RoomType)
        .where(
            RoomType.id
            == room.id
        )
        .options(
            selectinload(
                RoomType.images
            )
        )
    )

    return room


# =========================================================
# DELETE ROOM
# =========================================================

@router.delete(
    "/{property_id}/rooms/{room_id}",
    status_code=204,
)
async def delete_room(
    property_id: uuid.UUID,
    room_id: uuid.UUID,

    db: AsyncSession = Depends(
        get_db
    ),

    _role_user: User = Depends(
        require_permission_or_roles(
            "rooms.delete",
            UserRole.PROPERTY_OWNER,
            UserRole.PROPERTY_MANAGER,
        )
    ),

    _property_user: User = Depends(
        require_property_access
    ),
):
    room = await db.scalar(
        select(RoomType)
        .where(
            RoomType.id
            == room_id,

            RoomType.property_id
            == property_id,
        )
    )

    if not room:
        raise HTTPException(
            status_code=404,
            detail=(
                "Room not found "
                "for this property"
            ),
        )

    try:
        # Room images normally cascade,
        # but keeping the explicit delete
        # matches your existing behavior.
        await db.execute(
            delete(
                RoomImage
            ).where(
                RoomImage.room_type_id
                == room.id
            )
        )

        await db.delete(
            room
        )

        await db.commit()

    except Exception:
        await db.rollback()
        raise
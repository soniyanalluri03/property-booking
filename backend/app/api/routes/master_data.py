import uuid
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.api.deps import require_roles
from app.models.entities import (
    UserRole,
    Country,
    State,
    City,
    RoomAmenity,
    PropertyAmenity,
    PaymentMethod,
    PropertyTypeMaster,
)

from app.schemas.common import (
    Message,

    CountryCreate,
    CountryUpdate,
    CountryOut,

    StateCreate,
    StateUpdate,
    StateOut,

    CityCreate,
    CityUpdate,
    CityOut,

    RoomAmenityCreate,
    RoomAmenityUpdate,
    RoomAmenityOut,

    PropertyAmenityCreate,
    PropertyAmenityUpdate,
    PropertyAmenityOut,

    PaymentMethodCreate,
    PaymentMethodUpdate,
    PaymentMethodOut,

    PropertyTypeMasterCreate,
    PropertyTypeMasterUpdate,
    PropertyTypeMasterOut,
)


router = APIRouter(
    prefix="/master",
    tags=["Master Data"],
)


# Only SUPER ADMIN / ADMIN can add, edit and delete master data
admin_access = require_roles(
    UserRole.SUPER_ADMIN,
    UserRole.ADMIN,
)


# ============================================================
# COMMON HELPERS
# ============================================================

async def commit_or_conflict(
    db: AsyncSession,
    message: str = "Record already exists",
):
    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=409,
            detail=message,
        )


def apply_update(row, data):
    values = data.model_dump(exclude_unset=True)

    for field, value in values.items():
        setattr(row, field, value)


# ============================================================
# COUNTRY
# ============================================================

@router.post(
    "/countries",
    response_model=CountryOut,
    status_code=201,
)
async def create_country(
    data: CountryCreate,
    db: AsyncSession = Depends(get_db),
    _=Depends(admin_access),
):
    country = Country(
        name=data.name.strip(),
        code=data.code.strip().upper() if data.code else None,
        is_active=data.is_active,
    )

    db.add(country)

    await commit_or_conflict(
        db,
        "Country name or code already exists",
    )

    await db.refresh(country)

    return country


@router.get(
    "/countries",
    response_model=list[CountryOut],
)
async def list_countries(
    active_only: bool = Query(default=False),
    db: AsyncSession = Depends(get_db),
):
    query = select(Country)

    if active_only:
        query = query.where(
            Country.is_active.is_(True)
        )

    query = query.order_by(Country.name.asc())

    result = await db.execute(query)

    return result.scalars().all()


@router.get(
    "/countries/{country_id}",
    response_model=CountryOut,
)
async def get_country(
    country_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    country = await db.get(
        Country,
        country_id,
    )

    if not country:
        raise HTTPException(
            status_code=404,
            detail="Country not found",
        )

    return country


@router.put(
    "/countries/{country_id}",
    response_model=CountryOut,
)
async def update_country(
    country_id: uuid.UUID,
    data: CountryUpdate,
    db: AsyncSession = Depends(get_db),
    _=Depends(admin_access),
):
    country = await db.get(
        Country,
        country_id,
    )

    if not country:
        raise HTTPException(
            status_code=404,
            detail="Country not found",
        )

    values = data.model_dump(exclude_unset=True)

    if "name" in values and values["name"]:
        values["name"] = values["name"].strip()

    if "code" in values and values["code"]:
        values["code"] = values["code"].strip().upper()

    for field, value in values.items():
        setattr(country, field, value)

    await commit_or_conflict(
        db,
        "Country name or code already exists",
    )

    await db.refresh(country)

    return country


@router.delete(
    "/countries/{country_id}",
    response_model=Message,
)
async def delete_country(
    country_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _=Depends(admin_access),
):
    country = await db.get(
        Country,
        country_id,
    )

    if not country:
        raise HTTPException(
            status_code=404,
            detail="Country not found",
        )

    # Do not accidentally delete all states/cities
    result = await db.execute(
        select(State.id)
        .where(State.country_id == country_id)
        .limit(1)
    )

    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=409,
            detail="Cannot delete country because states are linked to it",
        )

    await db.delete(country)
    await db.commit()

    return Message(
        message="Country deleted successfully"
    )


# ============================================================
# STATE
# ============================================================

@router.post(
    "/states",
    response_model=StateOut,
    status_code=201,
)
async def create_state(
    data: StateCreate,
    db: AsyncSession = Depends(get_db),
    _=Depends(admin_access),
):
    country = await db.get(
        Country,
        data.country_id,
    )

    if not country:
        raise HTTPException(
            status_code=404,
            detail="Country not found",
        )

    state = State(
        country_id=data.country_id,
        name=data.name.strip(),
        code=data.code.strip().upper() if data.code else None,
        is_active=data.is_active,
    )

    db.add(state)

    await commit_or_conflict(
        db,
        "This state already exists for the selected country",
    )

    await db.refresh(state)

    return state


@router.get(
    "/states",
    response_model=list[StateOut],
)
async def list_states(
    country_id: uuid.UUID | None = Query(default=None),
    active_only: bool = Query(default=False),
    db: AsyncSession = Depends(get_db),
):
    query = select(State)

    if country_id:
        query = query.where(
            State.country_id == country_id
        )

    if active_only:
        query = query.where(
            State.is_active.is_(True)
        )

    query = query.order_by(State.name.asc())

    result = await db.execute(query)

    return result.scalars().all()


@router.get(
    "/states/{state_id}",
    response_model=StateOut,
)
async def get_state(
    state_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    state = await db.get(
        State,
        state_id,
    )

    if not state:
        raise HTTPException(
            status_code=404,
            detail="State not found",
        )

    return state


@router.put(
    "/states/{state_id}",
    response_model=StateOut,
)
async def update_state(
    state_id: uuid.UUID,
    data: StateUpdate,
    db: AsyncSession = Depends(get_db),
    _=Depends(admin_access),
):
    state = await db.get(
        State,
        state_id,
    )

    if not state:
        raise HTTPException(
            status_code=404,
            detail="State not found",
        )

    values = data.model_dump(exclude_unset=True)

    if "country_id" in values:
        country = await db.get(
            Country,
            values["country_id"],
        )

        if not country:
            raise HTTPException(
                status_code=404,
                detail="Country not found",
            )

    if "name" in values and values["name"]:
        values["name"] = values["name"].strip()

    if "code" in values and values["code"]:
        values["code"] = values["code"].strip().upper()

    for field, value in values.items():
        setattr(state, field, value)

    await commit_or_conflict(
        db,
        "This state already exists for the selected country",
    )

    await db.refresh(state)

    return state


@router.delete(
    "/states/{state_id}",
    response_model=Message,
)
async def delete_state(
    state_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _=Depends(admin_access),
):
    state = await db.get(
        State,
        state_id,
    )

    if not state:
        raise HTTPException(
            status_code=404,
            detail="State not found",
        )

    result = await db.execute(
        select(City.id)
        .where(City.state_id == state_id)
        .limit(1)
    )

    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=409,
            detail="Cannot delete state because cities are linked to it",
        )

    await db.delete(state)
    await db.commit()

    return Message(
        message="State deleted successfully"
    )


# ============================================================
# CITY
# ============================================================

@router.post(
    "/cities",
    response_model=CityOut,
    status_code=201,
)
async def create_city(
    data: CityCreate,
    db: AsyncSession = Depends(get_db),
    _=Depends(admin_access),
):
    state = await db.get(
        State,
        data.state_id,
    )

    if not state:
        raise HTTPException(
            status_code=404,
            detail="State not found",
        )

    city = City(
        state_id=data.state_id,
        name=data.name.strip(),
        is_active=data.is_active,
    )

    db.add(city)

    await commit_or_conflict(
        db,
        "This city already exists for the selected state",
    )

    await db.refresh(city)

    return city


@router.get(
    "/cities",
    response_model=list[CityOut],
)
async def list_cities(
    state_id: uuid.UUID | None = Query(default=None),
    active_only: bool = Query(default=False),
    db: AsyncSession = Depends(get_db),
):
    query = select(City)

    if state_id:
        query = query.where(
            City.state_id == state_id
        )

    if active_only:
        query = query.where(
            City.is_active.is_(True)
        )

    query = query.order_by(City.name.asc())

    result = await db.execute(query)

    return result.scalars().all()


@router.get(
    "/cities/{city_id}",
    response_model=CityOut,
)
async def get_city(
    city_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    city = await db.get(
        City,
        city_id,
    )

    if not city:
        raise HTTPException(
            status_code=404,
            detail="City not found",
        )

    return city


@router.put(
    "/cities/{city_id}",
    response_model=CityOut,
)
async def update_city(
    city_id: uuid.UUID,
    data: CityUpdate,
    db: AsyncSession = Depends(get_db),
    _=Depends(admin_access),
):
    city = await db.get(
        City,
        city_id,
    )

    if not city:
        raise HTTPException(
            status_code=404,
            detail="City not found",
        )

    values = data.model_dump(exclude_unset=True)

    if "state_id" in values:
        state = await db.get(
            State,
            values["state_id"],
        )

        if not state:
            raise HTTPException(
                status_code=404,
                detail="State not found",
            )

    if "name" in values and values["name"]:
        values["name"] = values["name"].strip()

    for field, value in values.items():
        setattr(city, field, value)

    await commit_or_conflict(
        db,
        "This city already exists for the selected state",
    )

    await db.refresh(city)

    return city


@router.delete(
    "/cities/{city_id}",
    response_model=Message,
)
async def delete_city(
    city_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _=Depends(admin_access),
):
    city = await db.get(
        City,
        city_id,
    )

    if not city:
        raise HTTPException(
            status_code=404,
            detail="City not found",
        )

    await db.delete(city)
    await db.commit()

    return Message(
        message="City deleted successfully"
    )


# ============================================================
# ROOM AMENITIES
# ============================================================

@router.post(
    "/room-amenities",
    response_model=RoomAmenityOut,
    status_code=201,
)
async def create_room_amenity(
    data: RoomAmenityCreate,
    db: AsyncSession = Depends(get_db),
    _=Depends(admin_access),
):
    amenity = RoomAmenity(
        name=data.name.strip(),
        icon=data.icon,
        is_active=data.is_active,
    )

    db.add(amenity)

    await commit_or_conflict(
        db,
        "Room amenity already exists",
    )

    await db.refresh(amenity)

    return amenity


@router.get(
    "/room-amenities",
    response_model=list[RoomAmenityOut],
)
async def list_room_amenities(
    active_only: bool = Query(default=False),
    db: AsyncSession = Depends(get_db),
):
    query = select(RoomAmenity)

    if active_only:
        query = query.where(
            RoomAmenity.is_active.is_(True)
        )

    query = query.order_by(
        RoomAmenity.name.asc()
    )

    result = await db.execute(query)

    return result.scalars().all()


@router.put(
    "/room-amenities/{amenity_id}",
    response_model=RoomAmenityOut,
)
async def update_room_amenity(
    amenity_id: uuid.UUID,
    data: RoomAmenityUpdate,
    db: AsyncSession = Depends(get_db),
    _=Depends(admin_access),
):
    amenity = await db.get(
        RoomAmenity,
        amenity_id,
    )

    if not amenity:
        raise HTTPException(
            status_code=404,
            detail="Room amenity not found",
        )

    apply_update(amenity, data)

    await commit_or_conflict(
        db,
        "Room amenity already exists",
    )

    await db.refresh(amenity)

    return amenity


@router.delete(
    "/room-amenities/{amenity_id}",
    response_model=Message,
)
async def delete_room_amenity(
    amenity_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _=Depends(admin_access),
):
    amenity = await db.get(
        RoomAmenity,
        amenity_id,
    )

    if not amenity:
        raise HTTPException(
            status_code=404,
            detail="Room amenity not found",
        )

    await db.delete(amenity)
    await db.commit()

    return Message(
        message="Room amenity deleted successfully"
    )


# ============================================================
# PROPERTY AMENITIES
# ============================================================

@router.post(
    "/property-amenities",
    response_model=PropertyAmenityOut,
    status_code=201,
)
async def create_property_amenity(
    data: PropertyAmenityCreate,
    db: AsyncSession = Depends(get_db),
    _=Depends(admin_access),
):
    amenity = PropertyAmenity(
        name=data.name.strip(),
        icon=data.icon,
        is_active=data.is_active,
    )

    db.add(amenity)

    await commit_or_conflict(
        db,
        "Property amenity already exists",
    )

    await db.refresh(amenity)

    return amenity


@router.get(
    "/property-amenities",
    response_model=list[PropertyAmenityOut],
)
async def list_property_amenities(
    active_only: bool = Query(default=False),
    db: AsyncSession = Depends(get_db),
):
    query = select(PropertyAmenity)

    if active_only:
        query = query.where(
            PropertyAmenity.is_active.is_(True)
        )

    query = query.order_by(
        PropertyAmenity.name.asc()
    )

    result = await db.execute(query)

    return result.scalars().all()


@router.put(
    "/property-amenities/{amenity_id}",
    response_model=PropertyAmenityOut,
)
async def update_property_amenity(
    amenity_id: uuid.UUID,
    data: PropertyAmenityUpdate,
    db: AsyncSession = Depends(get_db),
    _=Depends(admin_access),
):
    amenity = await db.get(
        PropertyAmenity,
        amenity_id,
    )

    if not amenity:
        raise HTTPException(
            status_code=404,
            detail="Property amenity not found",
        )

    apply_update(amenity, data)

    await commit_or_conflict(
        db,
        "Property amenity already exists",
    )

    await db.refresh(amenity)

    return amenity


@router.delete(
    "/property-amenities/{amenity_id}",
    response_model=Message,
)
async def delete_property_amenity(
    amenity_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _=Depends(admin_access),
):
    amenity = await db.get(
        PropertyAmenity,
        amenity_id,
    )

    if not amenity:
        raise HTTPException(
            status_code=404,
            detail="Property amenity not found",
        )

    await db.delete(amenity)
    await db.commit()

    return Message(
        message="Property amenity deleted successfully"
    )


# ============================================================
# PAYMENT METHODS
# ============================================================

@router.post(
    "/payment-methods",
    response_model=PaymentMethodOut,
    status_code=201,
)
async def create_payment_method(
    data: PaymentMethodCreate,
    db: AsyncSession = Depends(get_db),
    _=Depends(admin_access),
):
    payment_method = PaymentMethod(
        name=data.name.strip(),
        code=data.code.strip().upper(),
        is_active=data.is_active,
    )

    db.add(payment_method)

    await commit_or_conflict(
        db,
        "Payment method name or code already exists",
    )

    await db.refresh(payment_method)

    return payment_method


@router.get(
    "/payment-methods",
    response_model=list[PaymentMethodOut],
)
async def list_payment_methods(
    active_only: bool = Query(default=False),
    db: AsyncSession = Depends(get_db),
):
    query = select(PaymentMethod)

    if active_only:
        query = query.where(
            PaymentMethod.is_active.is_(True)
        )

    query = query.order_by(
        PaymentMethod.name.asc()
    )

    result = await db.execute(query)

    return result.scalars().all()


@router.put(
    "/payment-methods/{payment_method_id}",
    response_model=PaymentMethodOut,
)
async def update_payment_method(
    payment_method_id: uuid.UUID,
    data: PaymentMethodUpdate,
    db: AsyncSession = Depends(get_db),
    _=Depends(admin_access),
):
    payment_method = await db.get(
        PaymentMethod,
        payment_method_id,
    )

    if not payment_method:
        raise HTTPException(
            status_code=404,
            detail="Payment method not found",
        )

    values = data.model_dump(exclude_unset=True)

    if "name" in values and values["name"]:
        values["name"] = values["name"].strip()

    if "code" in values and values["code"]:
        values["code"] = values["code"].strip().upper()

    for field, value in values.items():
        setattr(payment_method, field, value)

    await commit_or_conflict(
        db,
        "Payment method name or code already exists",
    )

    await db.refresh(payment_method)

    return payment_method


@router.delete(
    "/payment-methods/{payment_method_id}",
    response_model=Message,
)
async def delete_payment_method(
    payment_method_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _=Depends(admin_access),
):
    payment_method = await db.get(
        PaymentMethod,
        payment_method_id,
    )

    if not payment_method:
        raise HTTPException(
            status_code=404,
            detail="Payment method not found",
        )

    await db.delete(payment_method)
    await db.commit()

    return Message(
        message="Payment method deleted successfully"
    )


# ============================================================
# PROPERTY TYPE MASTER
# ============================================================

def validate_property_type_rules(values: dict):
    if (
        values.get("extra_guest_price_required")
        and not values.get("extra_guests_allowed")
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                "extra_guest_price_required cannot be true "
                "when extra_guests_allowed is false"
            ),
        )

    if (
        values.get("addons_required")
        and not values.get("addons_allowed")
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                "addons_required cannot be true "
                "when addons_allowed is false"
            ),
        )


@router.post(
    "/property-types",
    response_model=PropertyTypeMasterOut,
    status_code=201,
)
async def create_property_type(
    data: PropertyTypeMasterCreate,
    db: AsyncSession = Depends(get_db),
    _=Depends(admin_access),
):
    values = data.model_dump()

    validate_property_type_rules(values)

    values["name"] = values["name"].strip()
    values["code"] = values["code"].strip().upper()

    property_type = PropertyTypeMaster(
        **values
    )

    db.add(property_type)

    await commit_or_conflict(
        db,
        "Property type name or code already exists",
    )

    await db.refresh(property_type)

    return property_type


@router.get(
    "/property-types",
    response_model=list[PropertyTypeMasterOut],
)
async def list_property_types(
    active_only: bool = Query(default=False),
    db: AsyncSession = Depends(get_db),
):
    query = select(PropertyTypeMaster)

    if active_only:
        query = query.where(
            PropertyTypeMaster.is_active.is_(True)
        )

    query = query.order_by(
        PropertyTypeMaster.name.asc()
    )

    result = await db.execute(query)

    return result.scalars().all()


@router.get(
    "/property-types/{property_type_id}",
    response_model=PropertyTypeMasterOut,
)
async def get_property_type(
    property_type_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    property_type = await db.get(
        PropertyTypeMaster,
        property_type_id,
    )

    if not property_type:
        raise HTTPException(
            status_code=404,
            detail="Property type not found",
        )

    return property_type


@router.put(
    "/property-types/{property_type_id}",
    response_model=PropertyTypeMasterOut,
)
async def update_property_type(
    property_type_id: uuid.UUID,
    data: PropertyTypeMasterUpdate,
    db: AsyncSession = Depends(get_db),
    _=Depends(admin_access),
):
    property_type = await db.get(
        PropertyTypeMaster,
        property_type_id,
    )

    if not property_type:
        raise HTTPException(
            status_code=404,
            detail="Property type not found",
        )

    update_values = data.model_dump(
        exclude_unset=True
    )

    # Build complete state for validation
    final_values = {
        "extra_guests_allowed":
            update_values.get(
                "extra_guests_allowed",
                property_type.extra_guests_allowed,
            ),

        "extra_guest_price_required":
            update_values.get(
                "extra_guest_price_required",
                property_type.extra_guest_price_required,
            ),

        "addons_allowed":
            update_values.get(
                "addons_allowed",
                property_type.addons_allowed,
            ),

        "addons_required":
            update_values.get(
                "addons_required",
                property_type.addons_required,
            ),
    }

    validate_property_type_rules(
        final_values
    )

    if (
        "name" in update_values
        and update_values["name"]
    ):
        update_values["name"] = (
            update_values["name"].strip()
        )

    if (
        "code" in update_values
        and update_values["code"]
    ):
        update_values["code"] = (
            update_values["code"]
            .strip()
            .upper()
        )

    for field, value in update_values.items():
        setattr(
            property_type,
            field,
            value,
        )

    await commit_or_conflict(
        db,
        "Property type name or code already exists",
    )

    await db.refresh(property_type)

    return property_type


@router.delete(
    "/property-types/{property_type_id}",
    response_model=Message,
)
async def delete_property_type(
    property_type_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _=Depends(admin_access),
):
    property_type = await db.get(
        PropertyTypeMaster,
        property_type_id,
    )

    if not property_type:
        raise HTTPException(
            status_code=404,
            detail="Property type not found",
        )

    await db.delete(property_type)
    await db.commit()

    return Message(
        message="Property type deleted successfully"
    )
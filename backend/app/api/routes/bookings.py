import uuid

from datetime import date, timedelta
from decimal import Decimal
from app.core.config import settings
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
)

from sqlalchemy import (
    select,
    func,
)

from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db

from app.models import (
    Property,
    PropertyBlockedDate,
    AddOn,
    BookingAddOn,
    Booking,
    RoomType,
    RoomInventory,
    Coupon,
    BookingStatus,
    PaymentStatus,
    User,
    UserRole,
)

from app.schemas import (
    BookingCreate,
    BookingOut,
    BookingStatusUpdate,
)

from app.api.deps import (
    current_user,
    require_permission,
)

from app.services.helpers import (
    booking_number,
    calculate_discount,
)
from app.services.email import send_booking_confirmation_email
from app.services.sms_service import (
    send_booking_confirmed_sms,
    send_booking_cancelled_sms,
)


router = APIRouter(
    prefix="/bookings",
    tags=["Bookings"],
)

def normalize_property_type(value) -> str:
    raw = getattr(
        value,
        "value",
        value,
    )

    return (
        str(raw or "")
        .strip()
        .lower()
        .replace("-", "_")
        .replace(" ", "_")
    )


ROOM_BASED_PROPERTY_TYPES = {
    "resort",
    "hotel",
    "hotels",
}


FARMHOUSE_PROPERTY_TYPES = {
    "farm",
    "farmhouse",
    "farm_house",
}


FUNCTION_HALL_PROPERTY_TYPES = {
    "function_hall",
    "functionhall",
}

# =========================================================
# EXTRA GUEST CHARGE
# =========================================================

def calculate_extra_guest_charge(
    property_row: Property,
    guest_count: int,
) -> Decimal:
    """
    Example:

    min_guests = 16
    max_guests = 20
    extra_guest_price = 500
    guest_count = 18

    extra_guests = 2
    extra charge = 1000

    Extra guest charge is applied ONCE
    per booking, not per night.
    """

    if property_row.min_guests is None:
        return Decimal("0")

    if guest_count <= property_row.min_guests:
        return Decimal("0")

    extra_guests = (
        guest_count
        - property_row.min_guests
    )

    if property_row.extra_guest_price is None:
        raise HTTPException(
            status_code=400,
            detail=(
                "Extra guest price is not configured "
                "for this property"
            ),
        )

    return (
        property_row.extra_guest_price
        * extra_guests
    )


# =========================================================
# PROPERTY GUEST LIMIT VALIDATION
# =========================================================

def validate_property_guest_limits(
    property_row: Property,
    guest_count: int,
) -> None:

    if (
        property_row.min_guests is not None
        and guest_count < property_row.min_guests
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                f"Minimum "
                f"{property_row.min_guests} "
                f"guests are required"
            ),
        )

    if (
        property_row.max_guests is not None
        and guest_count > property_row.max_guests
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                f"Maximum "
                f"{property_row.max_guests} "
                f"guests are allowed"
            ),
        )


# =========================================================
# WHOLE PROPERTY BLOCKED DATE VALIDATION
# =========================================================

async def validate_property_blocked_dates(
    db: AsyncSession,
    property_id: uuid.UUID,
    check_in,
    check_out,
) -> None:
    """
    Used for farmhouse / function hall.

    Check-in is inclusive.
    Check-out is exclusive.
    """

    blocked_date = await db.scalar(
        select(PropertyBlockedDate)
        .where(
            PropertyBlockedDate.property_id
            == property_id,

            PropertyBlockedDate.date
            >= check_in,

            PropertyBlockedDate.date
            < check_out,
        )
        .order_by(
            PropertyBlockedDate.date
        )
    )

    if blocked_date:
        raise HTTPException(
            status_code=409,
            detail=(
                f"Property is unavailable on "
                f"{blocked_date.date}"
            ),
        )


# =========================================================
# ADD-ON PROCESSING
# =========================================================

async def process_addons(
    db: AsyncSession,
    property_id: uuid.UUID,
    addons,
    guest_count: int,
):
    selected_addons = []
    addon_total_amount = Decimal("0")

    for item in addons or []:

        addon_id = getattr(
            item,
            "addon_id",
            item,
        )

        addon = await db.get(
            AddOn,
            addon_id,
        )

        if (
            not addon
            or addon.property_id != property_id
            or not addon.is_active
        ):
            raise HTTPException(
                status_code=400,
                detail=(
                    f"Invalid add-on: "
                    f"{addon_id}"
                ),
            )

        # -------------------------------------------------
        # PER PERSON ADD-ON
        # -------------------------------------------------

        if addon.per_person:

            quantity = guest_count

        # -------------------------------------------------
        # NORMAL QUANTITY ADD-ON
        # -------------------------------------------------

        else:

            requested_quantity = getattr(
                item,
                "quantity",
                1,
            )

            try:
                quantity = int(
                    requested_quantity or 1
                )
            except (
                TypeError,
                ValueError,
            ):
                raise HTTPException(
                    status_code=400,
                    detail=(
                        f"Invalid quantity for "
                        f"{addon.name}"
                    ),
                )

            if quantity < 1:
                raise HTTPException(
                    status_code=400,
                    detail=(
                        "Add-on quantity must "
                        "be at least 1"
                    ),
                )

            max_quantity = max(
                1,
                int(
                    addon.max_quantity
                    or 1
                ),
            )

            if quantity > max_quantity:
                raise HTTPException(
                    status_code=400,
                    detail=(
                        f"{addon.name} allows "
                        f"a maximum quantity of "
                        f"{max_quantity}"
                    ),
                )

        # -------------------------------------------------
        # ADD-ON PRICE
        # -------------------------------------------------

        addon_total = (
            addon.price
            * quantity
        )

        addon_total_amount += (
            addon_total
        )

        selected_addons.append(
            (
                addon,
                quantity,
                addon_total,
            )
        )

    return (
        addon_total_amount,
        selected_addons,
    )


# =========================================================
# CREATE BOOKING
# =========================================================

@router.post(
    "",
    response_model=BookingOut,
    status_code=201,
)
async def create_booking(
    data: BookingCreate,
    db: AsyncSession = Depends(get_db),
    user: User | None = Depends(current_user),
):

    # =====================================================
    # PROPERTY
    # =====================================================

    property_row = await db.get(
        Property,
        data.property_id,
    )

    if not property_row:
        raise HTTPException(
            status_code=404,
            detail="Property not found",
        )
    
    property_type = normalize_property_type(
      property_row.property_type
)

    # =====================================================
    # DATES
    # =====================================================

    if data.check_out <= data.check_in:
        raise HTTPException(
            status_code=400,
            detail=(
                "Check-out date must be "
                "after check-in date"
            ),
        )

    nights = (
        data.check_out
        - data.check_in
    ).days


    # =====================================================
    # GUEST COUNT
    # =====================================================

    # Backend is authoritative.
    # Do not trust a separate guest_count from frontend.

    guest_count = (
        int(data.adults or 0)
        + int(data.children or 0)
    )

    if guest_count < 1:
        raise HTTPException(
            status_code=400,
            detail=(
                "At least one guest "
                "is required"
            ),
        )


    # =====================================================
    # INITIAL VALUES
    # =====================================================

    total_base = Decimal("0")
    taxes = Decimal("0")

    room = None

    inventory_rows = []

    selected_addons = []
    extra_beds = 0


    # =====================================================
    # RESORT
    # =====================================================

    if (
    property_type
    in ROOM_BASED_PROPERTY_TYPES
):

        # -------------------------------------------------
        # ROOM REQUIRED
        # -------------------------------------------------

        if not data.room_type_id:
            raise HTTPException(
                status_code=400,
                detail=(
                    "Room type is required "
                    "for resort booking"
                ),
            )

        if (
            not data.rooms
            or data.rooms < 1
        ):
            raise HTTPException(
                status_code=400,
                detail=(
                    "At least one room "
                    "is required"
                ),
            )


        # -------------------------------------------------
        # ROOM
        # -------------------------------------------------

        room = await db.get(
            RoomType,
            data.room_type_id,
        )

        if (
            not room
            or room.property_id
            != data.property_id
            or not room.is_active
        ):
            raise HTTPException(
                status_code=400,
                detail=(
                    "Invalid room selection"
                ),
            )



       # -------------------------------------------------
        # -------------------------------------------------
        # ROOM CAPACITY + EXTRA BEDS
        # -------------------------------------------------

        extra_beds = int(data.extra_beds or 0)
        if extra_beds < 0:
            raise HTTPException(
                status_code=400,
                detail="Extra bed quantity cannot be negative",
            )

        adult_excess = max(
            0,
            data.adults - (data.rooms * room.max_adults),
        )
        child_excess = max(
            0,
            data.children - (data.rooms * room.max_children),
        )
        required_extra_beds = adult_excess + child_excess

        max_extra_beds_per_room = int(room.max_extra_beds or 0)
        max_extra_beds = (
            data.rooms * max_extra_beds_per_room
            if room.extra_bed_available
            else 0
        )

        if extra_beds > max_extra_beds:
            raise HTTPException(
                status_code=400,
                detail=(
                    f"Maximum extra beds allowed for "
                    f"{data.rooms} room(s) is {max_extra_beds}"
                ),
            )

        if required_extra_beds > extra_beds:
            if not room.extra_bed_available or max_extra_beds <= 0:
                raise HTTPException(
                    status_code=400,
                    detail="Extra beds are not available for this room",
                )

            raise HTTPException(
                status_code=400,
                detail=(
                    f"Please select at least {required_extra_beds} "
                    f"extra bed(s) for {guest_count} guests"
                ),
            )

        # ROOM INVENTORY / PRICE
        # -------------------------------------------------

        for offset in range(nights):

            booking_date = (
                data.check_in
                + timedelta(
                    days=offset
                )
            )

            inventory = await db.scalar(
                select(RoomInventory)
                .where(
                    RoomInventory.room_type_id
                    == room.id,

                    RoomInventory.date
                    == booking_date,
                )
                .with_for_update()
            )


            # ---------------------------------------------
            # AVAILABLE ROOMS
            #
            # available_rooms already decreases when
            # bookings are created.
            #
            # blocked_rooms is admin-blocked inventory.
            # ---------------------------------------------

            if inventory:

                available = max(
                    inventory.available_rooms
                    - inventory.blocked_rooms,
                    0,
                )

            else:

                available = (
                    room.total_rooms
                )


            # ---------------------------------------------
            # CLOSED / NOT ENOUGH ROOMS
            # ---------------------------------------------

            if (
                (
                    inventory
                    and inventory.closed
                )
                or available < data.rooms
            ):
                raise HTTPException(
                    status_code=409,
                    detail=(
                        f"Rooms unavailable on "
                        f"{booking_date}"
                    ),
                )


            # ---------------------------------------------
            # DATE PRICE
            # ---------------------------------------------

            daily_price = (
                inventory.price
                if (
                    inventory
                    and inventory.price
                    is not None
                )
                else room.price
            )


            total_base += (
                daily_price
                * data.rooms
            )


            inventory_rows.append(
                (
                    booking_date,
                    inventory,
                )
            )


        # -------------------------------------------------
        # TAX
        # -------------------------------------------------

        taxes = (
            room.taxes
            * data.rooms
            * nights
        )





        # -------------------------------------------------
        # -------------------------------------------------
        # EXTRA BED CHARGE
        # -------------------------------------------------

        extra_bed_charge = Decimal("0")

        if extra_beds > 0:
            if not room.extra_bed_available:
                raise HTTPException(
                    status_code=400,
                    detail="Extra beds are not available for this room.",
                )

            if room.extra_bed_price is None:
                raise HTTPException(
                    status_code=400,
                    detail="Extra bed price is not configured for this room.",
                )

            extra_bed_charge = (
                room.extra_bed_price
                * extra_beds
                * nights
            )

        total_base += extra_bed_charge

        # RESORT ADD-ONS
        # -------------------------------------------------

        addon_total, selected_addons = (
            await process_addons(
                db,
                data.property_id,
                getattr(
                    data,
                    "addons",
                    None,
                ),
                guest_count,
            )
        )

        total_base += addon_total


    # =====================================================
    # FARMHOUSE
    # =====================================================

    elif (
    property_type
    in FARMHOUSE_PROPERTY_TYPES
    ):

        # -------------------------------------------------
        # ROOM NOT ALLOWED
        # -------------------------------------------------
        if data.room_type_id:
            raise HTTPException(
                status_code=400,
                detail=(
                    "Room type is not required "
                    "for farmhouse booking"
                ),
            )
        validate_property_guest_limits(
            property_row,
            guest_count,
        )
        # -------------------------------------------------
        # BASE PRICE
        # -------------------------------------------------

        if property_row.base_price is None:
            raise HTTPException(
                status_code=400,
                detail=(
                    "Farmhouse base price "
                    "is not configured"
                ),
            )


        # -------------------------------------------------
        # BLOCKED PROPERTY DATES
        # -------------------------------------------------
        await validate_property_blocked_dates(
            db,
            data.property_id,
            data.check_in,
            data.check_out,
        )

        # -------------------------------------------------
        # PROPERTY PRICE
        # -------------------------------------------------
        total_base = (
            property_row.base_price
            * nights
        )


        # -------------------------------------------------
        # FARMHOUSE ADD-ONS
        # -------------------------------------------------
        addon_total, selected_addons = (
            await process_addons(
                db,
                data.property_id,
                getattr(
                    data,
                    "addons",
                    None,
                ),
                guest_count,
            )
        )
        total_base += addon_total


    # =====================================================
    # FUNCTION HALL
    # =====================================================
    elif (
    property_type
    in FUNCTION_HALL_PROPERTY_TYPES
    ):

        # -------------------------------------------------
        # ROOM NOT ALLOWED
        # -------------------------------------------------
        if data.room_type_id:
            raise HTTPException(
                status_code=400,
                detail=(
                    "Room type is not required "
                    "for function hall booking"
                ),
            )


        # -------------------------------------------------
        # ADD-ONS NOT ALLOWED
        # -------------------------------------------------
        if getattr(
            data,
            "addons",
            None,
        ):
            raise HTTPException(
                status_code=400,
                detail=(
                    "Add-ons are not available "
                    "for function halls"
                ),
            )


        # -------------------------------------------------
        # BASE PRICE
        # -------------------------------------------------
        if property_row.base_price is None:
            raise HTTPException(
                status_code=400,
                detail=(
                    "Function hall base price "
                    "is not configured"
                ),
            )


        # -------------------------------------------------
        # BLOCKED PROPERTY DATES
        # -------------------------------------------------
        await validate_property_blocked_dates(
            db,
            data.property_id,
            data.check_in,
            data.check_out,
        )


        # -------------------------------------------------
        # CAPACITY
        # -------------------------------------------------
        if (
            property_row.max_capacity
            is not None
            and guest_count
            > property_row.max_capacity
        ):
            raise HTTPException(
                status_code=400,
                detail=(
                    f"Maximum capacity is "
                    f"{property_row.max_capacity}"
                ),
            )


        # -------------------------------------------------
        # PRICE
        # -------------------------------------------------

        total_base = (
            property_row.base_price
            * nights
        )


    # =====================================================
    # UNSUPPORTED PROPERTY
    # =====================================================

    else:
     raise HTTPException(
        status_code=400,
        detail=(
            "Unsupported property type: "
            f"{property_row.property_type}"
        ),
    )

    # =====================================================
    # COUPON
    # =====================================================

    coupon = None

    if data.coupon_code:

        coupon = await db.scalar(
            select(Coupon)
            .where(
                func.upper(
                    Coupon.code
                )
                == data.coupon_code.upper()
            )
        )


    discount = calculate_discount(
        coupon,
        total_base,
    )


    # =====================================================
    # FINAL TOTAL
    # =====================================================

    total_amount = (
        total_base
        - discount
        + taxes
    )


    # =====================================================
    # ADDRESS
    # =====================================================

    address = (
        data.address.model_dump()
        if hasattr(
            data.address,
            "model_dump",
        )
        else data.address
    )


    # =====================================================
    # GST
    # =====================================================

    gst_info = (
        data.gst_info.model_dump()
        if hasattr(
            data.gst_info,
            "model_dump",
        )
        else data.gst_info
    )


    # =====================================================
    # CREATE BOOKING
    # =====================================================

    booking = Booking(
        booking_number=booking_number(),

        user_id=(
            user.id
            if user
            else None
        ),

        property_id=(
            data.property_id
        ),

        room_type_id=(
            room.id
            if room
            else None
        ),

        check_in=data.check_in,

        check_out=data.check_out,

        rooms=(
    data.rooms
    if (
        property_type
        in ROOM_BASED_PROPERTY_TYPES
    )
    else None
),

        adults=data.adults,
        children=data.children,
        child_ages=data.child_ages,
        extra_beds=extra_beds,

        guest_count=guest_count,

        guest_name=(
            data.guest_name
        ),

        guest_email=(
            data.guest_email
        ),

        guest_phone=(
            data.guest_phone
        ),

        special_request=(
            data.special_request
        ),

        address=address,

        gst_info=gst_info,

        subtotal=total_base,

        discount=discount,

        taxes=taxes,

        total_amount=total_amount,

        coupon_code=(
            coupon.code
            if coupon
            else None
        ),

        payment_method=(
            data.payment_method
        ),

        booking_status=(
            BookingStatus.CONFIRMED
            if (
                data.payment_method
                == "pay_at_property"
            )
            else BookingStatus.PENDING
        ),
    )


    db.add(booking)

    await db.flush()


    # =====================================================
    # SAVE BOOKING ADD-ONS
    # =====================================================

    for (
        addon,
        quantity,
        addon_total,
    ) in selected_addons:

        db.add(
            BookingAddOn(
                booking_id=(
                    booking.id
                ),

                addon_id=(
                    addon.id
                ),

                quantity=quantity,

                unit_price=(
                    addon.price
                ),

                total_price=(
                    addon_total
                ),
            )
        )


    # =====================================================
    # UPDATE ROOM INVENTORY
    # =====================================================

    if room:

        for (
            booking_date,
            inventory,
        ) in inventory_rows:

            # ---------------------------------------------
            # CREATE INVENTORY ROW IF IT DOES NOT EXIST
            # ---------------------------------------------

            if not inventory:

                inventory = (
                    RoomInventory(
                        room_type_id=(
                            room.id
                        ),

                        date=(
                            booking_date
                        ),

                        available_rooms=(
                            room.total_rooms
                        ),

                        blocked_rooms=0,

                        price=None,

                        closed=False,
                    )
                )

                db.add(inventory)


            # ---------------------------------------------
            # REDUCE ACTUAL AVAILABLE ROOMS
            # ---------------------------------------------

            inventory.available_rooms -= (
                data.rooms
            )


    # =====================================================
    # SAVE
    # =====================================================

    try:
        await db.commit()
    except Exception:
        await db.rollback()
        raise

    await db.refresh(
        booking
    )

    if booking.booking_status == BookingStatus.CONFIRMED:
        if booking.guest_email:
            try:
                await send_booking_confirmation_email(
                    recipient=booking.guest_email,
                    user_name=booking.guest_name or "Guest",
                    booking_number=booking.booking_number,
                    property_name=property_row.name,
                    check_in=booking.check_in,
                    check_out=booking.check_out,
                    guests=booking.guest_count,
                    rooms=booking.rooms,
                    total_amount=booking.total_amount,
                    payment_method=booking.payment_method,
                )
            except Exception:
                pass

        if booking.guest_phone:
            try:
                await send_booking_confirmed_sms(
                    mobile_number=booking.guest_phone,
                    booking_id=booking.booking_number,
                    details_url=(f"{settings.FRONTEND_URL.rstrip('/')}"f"/booking/{booking.booking_number}"),
                )
            except Exception:
                pass

    return booking


# =========================================================
# MY BOOKINGS
# =========================================================

@router.get(
    "/my",
    response_model=list[BookingOut],
)
async def my_bookings(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(current_user),
):

    if not user:
        raise HTTPException(
            status_code=401,
            detail=(
                "Authentication required"
            ),
        )

    result = await db.scalars(
        select(Booking)
        .where(
            Booking.user_id
            == user.id
        )
        .order_by(
            Booking.created_at.desc()
        )
    )

    return list(
        result.all()
    )


# =========================================================
# LIST BOOKINGS
# =========================================================

@router.get(
    "",
    response_model=dict,
)
async def list_bookings(
    property_id: uuid.UUID | None = None,

    status: str | None = None,

    page: int = Query(
        1,
        ge=1,
    ),

    size: int = Query(
        20,
        ge=1,
        le=100,
    ),

    db: AsyncSession = Depends(get_db),

   _=Depends(
    require_permission("bookings.view")
),
):

    query = select(
        Booking
    )

    count_query = (
        select(
            func.count()
        )
        .select_from(
            Booking
        )
    )


    if property_id:

        query = query.where(
            Booking.property_id
            == property_id
        )

        count_query = (
            count_query.where(
                Booking.property_id
                == property_id
            )
        )


    if status:

        try:

            booking_status = (
                BookingStatus(
                    status
                )
            )

        except ValueError:

            raise HTTPException(
                status_code=400,
                detail=(
                    "Invalid booking status"
                ),
            )


        query = query.where(
            Booking.booking_status
            == booking_status
        )

        count_query = (
            count_query.where(
                Booking.booking_status
                == booking_status
            )
        )


    total = await db.scalar(
        count_query
    )


    rows = await db.scalars(
        query
        .order_by(
            Booking.created_at.desc()
        )
        .offset(
            (page - 1)
            * size
        )
        .limit(
            size
        )
    )


    return {
        "items": [
            BookingOut.model_validate(
                row
            )
            for row in rows.all()
        ],

        "total": (
            total or 0
        ),

        "page": page,

        "size": size,
    }


@router.patch("/{booking_id}/cancel", response_model=BookingOut)
async def cancel_my_booking(
    booking_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(current_user),
):
    booking = await db.scalar(
        select(Booking)
        .where(Booking.id == booking_id)
        .with_for_update()
    )

    if not booking or booking.user_id != user.id:
        raise HTTPException(
            status_code=404,
            detail="Booking not found",
        )

    if booking.booking_status == BookingStatus.CANCELLED:
        raise HTTPException(
            status_code=409,
            detail="Booking is already cancelled",
        )

    if booking.booking_status not in {
        BookingStatus.PENDING,
        BookingStatus.CONFIRMED,
    }:
        raise HTTPException(
            status_code=400,
            detail="This booking cannot be cancelled",
        )

    if booking.check_in <= date.today():
        raise HTTPException(
            status_code=400,
            detail="Bookings cannot be cancelled on or after check-in",
        )

    previous_status = booking.booking_status

    try:
        if booking.room_type_id and booking.rooms:
            for offset in range(
                (booking.check_out - booking.check_in).days
            ):
                booking_date = booking.check_in + timedelta(days=offset)

                inventory = await db.scalar(
                    select(RoomInventory)
                    .where(
                        RoomInventory.room_type_id == booking.room_type_id,
                        RoomInventory.date == booking_date,
                    )
                    .with_for_update()
                )

                if inventory:
                    inventory.available_rooms += booking.rooms

        booking.booking_status = BookingStatus.CANCELLED
        await db.commit()
        await db.refresh(booking)
    except Exception:
        await db.rollback()
        raise

    if previous_status != BookingStatus.CANCELLED and booking.guest_phone:
        try:
            await send_booking_cancelled_sms(
                mobile_number=booking.guest_phone,
                booking_id=booking.booking_number,
                details_url=(
                    f"{settings.FRONTEND_URL.rstrip('/')}"
                    f"/booking/{booking.booking_number}"
                ),
            )
        except Exception:
            pass

    return booking

# =========================================================
# UPDATE BOOKING STATUS
# =========================================================

@router.patch(
    "/{booking_id}/status",
    response_model=BookingOut,
)
async def update_booking_status(
    booking_id: uuid.UUID,

    data: BookingStatusUpdate,

    db: AsyncSession = Depends(
        get_db
    ),

   _=Depends(
    require_permission("bookings.update")
),
):

    booking = await db.get(
        Booking,
        booking_id,
    )


    if not booking:

        raise HTTPException(
            status_code=404,
            detail=(
                "Booking not found"
            ),
        )

    previous_status = booking.booking_status
    if data.booking_status:

        try:

            booking.booking_status = (
                BookingStatus(
                    data.booking_status
                )
            )

        except ValueError:

            raise HTTPException(
                status_code=400,
                detail=(
                    "Invalid booking status"
                ),
            )


    if data.payment_status:

        try:

            booking.payment_status = (
                PaymentStatus(
                    data.payment_status
                )
            )

        except ValueError:

            raise HTTPException(
                status_code=400,
                detail=(
                    "Invalid payment status"
                ),
            )
        await db.commit()

        await db.refresh(
            booking
        )

        property_row = await db.get(
            Property,
            booking.property_id,
        )

        if (
            previous_status != BookingStatus.CONFIRMED
            and booking.booking_status == BookingStatus.CONFIRMED
        ):
            if booking.guest_email:
                try:
                    await send_booking_confirmation_email(
                        recipient=booking.guest_email,
                        user_name=booking.guest_name or "Guest",
                        booking_number=booking.booking_number,
                        property_name=(
                            property_row.name
                            if property_row
                            else "stayluxe Property"
                        ),
                        check_in=booking.check_in,
                        check_out=booking.check_out,
                        guests=booking.guest_count,
                        rooms=booking.rooms,
                        total_amount=booking.total_amount,
                        payment_method=booking.payment_method,
                    )
                except Exception:
                    pass

            if booking.guest_phone:
                try:
                    await send_booking_confirmed_sms(
                        mobile_number=booking.guest_phone,
                        booking_id=booking.booking_number,
                        details_url=(
                            f"{settings.FRONTEND_URL.rstrip('/')}"
                            f"/booking/{booking.booking_number}"
                        ),
                    )
                except Exception:
                    pass

        elif (
            previous_status != BookingStatus.CANCELLED
            and booking.booking_status == BookingStatus.CANCELLED
        ):
            if booking.guest_phone:
                try:
                    await send_booking_cancelled_sms(
                        mobile_number=booking.guest_phone,
                        booking_id=booking.booking_number,
                        details_url=(
                            f"{settings.FRONTEND_URL.rstrip('/')}"
                            f"/booking/{booking.booking_number}"
                        ),
                    )
                except Exception:
                    pass

        return booking

# =========================================================
# DELETE BOOKING (SOFT DELETE)
# =========================================================

@router.delete("/{booking_id}")
async def delete_booking(
    booking_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    _=Depends(require_permission("bookings.delete")),
):
    booking = await db.get(Booking, booking_id)

    if not booking or booking.is_deleted:
        raise HTTPException(
            status_code=404,
            detail="Booking not found",
        )

    booking.is_deleted = True

    try:
        await db.commit()
    except Exception:
        await db.rollback()
        raise

    return {
        "message": "Booking deleted successfully",
        "booking_id": str(booking.id),
    }    

@router.get("/public/{booking_number}")
async def get_public_booking_ticket(
    booking_number: str,
    db: AsyncSession = Depends(get_db),
):
    booking = await db.scalar(
        select(Booking).where(
            Booking.booking_number == booking_number
        )
    )

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found",
        )

    property_row = await db.get(
        Property,
        booking.property_id,
    )

    room = None
    if booking.room_type_id:
        room = await db.get(
            RoomType,
            booking.room_type_id,
        )

    property_type = (
        getattr(property_row.property_type, "value", property_row.property_type)
        if property_row
        else None
    )

    booking_status = getattr(
        booking.booking_status,
        "value",
        booking.booking_status,
    )

    payment_status = getattr(
        getattr(booking, "payment_status", None),
        "value",
        getattr(booking, "payment_status", None),
    )

    nights = (booking.check_out - booking.check_in).days

    return {
        "booking": {
            "booking_reference": booking.booking_number,
            "booking_status": booking_status,
            "payment_status": payment_status,
            "check_in": booking.check_in,
            "check_out": booking.check_out,
            "nights": nights,
            "adults": booking.adults,
            "children": booking.children,
            "child_ages": booking.child_ages or [],
            "guest_count": booking.guest_count,
            "rooms": booking.rooms,
            "guest_name": booking.guest_name,
            "guest_email": booking.guest_email,
            "guest_phone": booking.guest_phone,
            "room_type_name": getattr(room, "name", None),
            "property": {
                "name": getattr(property_row, "name", None),
                "area": getattr(property_row, "area", None),
                "city": getattr(property_row, "city", None),
                "state": getattr(property_row, "state", None),
                "property_type": property_type,
                "image_url": (
                    getattr(property_row, "image_url", None)
                    or getattr(property_row, "cover_image", None)
                ),
            } if property_row else None,
            "subtotal": booking.subtotal,
            "discount_amount": booking.discount,
            "tax_amount": booking.taxes,
            "total_amount": booking.total_amount,
        }
    }

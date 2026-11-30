import uuid

from datetime import date, timedelta

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import require_roles
from app.db.session import get_db
from app.models import (
    Booking,
    BookingStatus,
    PaymentStatus,
    Property,
    PropertyStatus,
    User,
    UserRole,
)


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)


DASHBOARD_ROLES = (
    UserRole.SUPER_ADMIN,
    UserRole.ADMIN,
    UserRole.PROPERTY_OWNER,
    UserRole.PROPERTY_MANAGER,
    UserRole.ACCOUNTANT,
)


# =========================================================
# ADMIN DASHBOARD SUMMARY
# =========================================================

@router.get("/summary")
async def summary(
    db: AsyncSession = Depends(get_db),
    _=Depends(
        require_roles(
            *DASHBOARD_ROLES
        )
    ),
):
    today = date.today()

    total_customers = await db.scalar(
        select(func.count())
        .select_from(User)
        .where(
            User.role
            == UserRole.CUSTOMER
        )
    )

    total_owners = await db.scalar(
        select(func.count())
        .select_from(User)
        .where(
            User.role
            == UserRole.PROPERTY_OWNER
        )
    )

    total_admins = await db.scalar(
        select(func.count())
        .select_from(User)
        .where(
            User.role
            == UserRole.ADMIN
        )
    )

    total_properties = await db.scalar(
        select(func.count())
        .select_from(Property)
    )

    active_properties = await db.scalar(
        select(func.count())
        .select_from(Property)
        .where(
            Property.status
            == PropertyStatus.ACTIVE
        )
    )

    pending_properties = await db.scalar(
        select(func.count())
        .select_from(Property)
        .where(
            Property.status
            == PropertyStatus.PENDING
        )
    )

    total_bookings = await db.scalar(
        select(func.count())
        .select_from(Booking)
    )

    confirmed_bookings = await db.scalar(
        select(func.count())
        .select_from(Booking)
        .where(
            Booking.booking_status
            == BookingStatus.CONFIRMED
        )
    )

    pending_bookings = await db.scalar(
        select(func.count())
        .select_from(Booking)
        .where(
            Booking.booking_status
            == BookingStatus.PENDING
        )
    )

    cancelled_bookings = await db.scalar(
        select(func.count())
        .select_from(Booking)
        .where(
            Booking.booking_status
            == BookingStatus.CANCELLED
        )
    )

    today_bookings = await db.scalar(
        select(func.count())
        .select_from(Booking)
        .where(
            func.date(
                Booking.created_at
            ) == today
        )
    )

    upcoming_bookings = await db.scalar(
        select(func.count())
        .select_from(Booking)
        .where(
            Booking.check_in >= today,
            Booking.booking_status.in_(
                [
                    BookingStatus.PENDING,
                    BookingStatus.CONFIRMED,
                ]
            ),
        )
    )

    total_revenue = await db.scalar(
        select(
            func.coalesce(
                func.sum(
                    Booking.total_amount
                ),
                0,
            )
        )
        .select_from(Booking)
        .where(
            Booking.payment_status
            == PaymentStatus.PAID
        )
    )

    today_revenue = await db.scalar(
        select(
            func.coalesce(
                func.sum(
                    Booking.total_amount
                ),
                0,
            )
        )
        .select_from(Booking)
        .where(
            Booking.payment_status
            == PaymentStatus.PAID,
            func.date(
                Booking.created_at
            ) == today,
        )
    )

    return {
        "users": {
            "customers":
                total_customers or 0,
            "owners":
                total_owners or 0,
            "admins":
                total_admins or 0,
        },
        "properties": {
            "total":
                total_properties or 0,
            "active":
                active_properties or 0,
            "pending":
                pending_properties or 0,
        },
        "bookings": {
            "total":
                total_bookings or 0,
            "confirmed":
                confirmed_bookings or 0,
            "pending":
                pending_bookings or 0,
            "cancelled":
                cancelled_bookings or 0,
            "today":
                today_bookings or 0,
            "upcoming":
                upcoming_bookings or 0,
        },
        "earnings": {
            "total_revenue":
                total_revenue or 0,
            "today_revenue":
                today_revenue or 0,
        },
    }


# =========================================================
# ADMIN EARNINGS CHART
# =========================================================

@router.get("/earnings")
async def earnings(
    property_id: uuid.UUID | None = None,
    days: int = Query(
        default=30,
        ge=1,
        le=365,
    ),
    db: AsyncSession = Depends(get_db),
    _=Depends(
        require_roles(
            *DASHBOARD_ROLES
        )
    ),
):
    start_date = (
        date.today()
        - timedelta(
            days=days - 1
        )
    )

    filters = [
        func.date(
            Booking.created_at
        ) >= start_date,
        Booking.payment_status
        == PaymentStatus.PAID,
    ]

    if property_id is not None:
        filters.append(
            Booking.property_id
            == property_id
        )

    rows = (
        await db.execute(
            select(
                func.date(
                    Booking.created_at
                ).label("day"),
                func.coalesce(
                    func.sum(
                        Booking.total_amount
                    ),
                    0,
                ).label("amount"),
            )
            .select_from(Booking)
            .where(*filters)
            .group_by(
                func.date(
                    Booking.created_at
                )
            )
            .order_by(
                func.date(
                    Booking.created_at
                )
            )
        )
    ).all()

    return [
        {
            "date": row.day,
            "amount": row.amount,
        }
        for row in rows
    ]
import uuid
from datetime import date, timedelta
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.deps import require_permission
from app.db.session import get_db
from app.models import (
     Booking, BookingStatus, PaymentStatus, Property, PropertyStatus,
    PropertyUser, Review, User,
)
from app.schemas.owner import OwnerDashboardOut


router = APIRouter(prefix="/owner", tags=["Owners"])
class OwnerBookingStatusUpdate(BaseModel):
    booking_status: str
    payment_status: str


def owner_property_ids(user_id: uuid.UUID):
    return select(PropertyUser.property_id).where(
        PropertyUser.user_id == user_id,
        PropertyUser.role == "owner",
    )


async def validate_owner_property(
    db: AsyncSession,
    user_id: uuid.UUID,
    property_id: uuid.UUID,
):
    has_access = await db.scalar(
        select(PropertyUser.id).where(
            PropertyUser.user_id == user_id,
            PropertyUser.property_id == property_id,
            PropertyUser.role == "owner",
        )
    )

    if not has_access:
        raise HTTPException(
            status_code=403,
            detail="You do not have access to this property",
        )


@router.get("/dashboard", response_model=OwnerDashboardOut)
async def owner_dashboard(
    db: AsyncSession = Depends(get_db),
    # Owner dashboard requires the dashboard.view permission.
    user: User = Depends(require_permission("dashboard.view")),
):
    property_ids = owner_property_ids(user.id)

    total_properties = await db.scalar(
        select(func.count(Property.id)).where(
            Property.id.in_(property_ids)
        )
    )

    active_properties = await db.scalar(
        select(func.count(Property.id)).where(
            Property.id.in_(property_ids),
            Property.status == PropertyStatus.ACTIVE,
        )
    )

    total_bookings = await db.scalar(
        select(func.count(Booking.id)).where(
            Booking.property_id.in_(property_ids)
        )
    )

    upcoming_bookings = await db.scalar(
        select(func.count(Booking.id)).where(
            Booking.property_id.in_(property_ids),
            Booking.check_in >= date.today(),
            Booking.booking_status.in_([
                BookingStatus.PENDING,
                BookingStatus.CONFIRMED,
            ]),
        )
    )

    total_revenue = await db.scalar(
        select(
            func.coalesce(func.sum(Booking.total_amount), 0)
        ).where(
            Booking.property_id.in_(property_ids),
            Booking.payment_status == PaymentStatus.PAID,
        )
    )

    return OwnerDashboardOut(
        total_properties=total_properties or 0,
        active_properties=active_properties or 0,
        total_bookings=total_bookings or 0,
        upcoming_bookings=upcoming_bookings or 0,
        total_revenue=total_revenue or Decimal("0"),
    )

#Owner properties
@router.get("/properties")
async def owner_properties(
    db: AsyncSession = Depends(get_db),
    # Property management requires properties.view permission.
    user: User = Depends(require_permission("properties.view")),
):
    property_ids = list(
        (
            await db.scalars(
                owner_property_ids(user.id)
            )
        ).all()
    )

    if not property_ids:
        return {"items": [], "total": 0}

    properties = (
        await db.scalars(
            select(Property)
            .where(Property.id.in_(property_ids))
            .options(selectinload(Property.images))
            .order_by(Property.name.asc())
        )
    ).unique().all()

    booking_rows = (
        await db.execute(
            select(
                Booking.property_id,
                func.count(Booking.id).label("booking_count"),
            )
            .where(Booking.property_id.in_(property_ids))
            .group_by(Booking.property_id)
        )
    ).all()

    booking_counts = {
        property_id: count
        for property_id, count in booking_rows
    }

    review_rows = (
        await db.execute(
            select(
                Review.property_id,
                func.count(Review.id).label("review_count"),
                func.avg(Review.rating).label("average_rating"),
            )
            .where(
                Review.property_id.in_(property_ids),
                Review.approved.is_(True),
            )
            .group_by(Review.property_id)
        )
    ).all()

    review_stats = {
        property_id: {
            "count": review_count,
            "rating": round(float(average_rating or 0), 1),
        }
        for property_id, review_count, average_rating in review_rows
    }

    preferred_categories = [
        "facade", "exterior", "entrance", "lobby",
        "rooms", "interior", "other",
    ]

    items = []

    for property_row in properties:
        images = sorted(
            property_row.images or [],
            key=lambda image: image.sort_order or 0,
        )

        image_url = None

        for category in preferred_categories:
            image = next(
                (
                    item for item in images
                    if item.category == category
                ),
                None,
            )

            if image:
                image_url = image.url
                break

        if not image_url and images:
            image_url = images[0].url

        property_type = getattr(
            property_row.property_type,
            "value",
            property_row.property_type,
        )

        status = getattr(
            property_row.status,
            "value",
            property_row.status,
        )

        stats = review_stats.get(
            property_row.id,
            {"count": 0, "rating": 0},
        )

        items.append({
            "id": property_row.id,
            "name": property_row.name,
            "property_type": property_type,
            "city": property_row.city,
            "area": property_row.area,
            "state": property_row.state,
            "status": status,
            "rating": stats["rating"],
            "review_count": stats["count"],
            "is_featured": property_row.is_featured,
            "image_url": image_url,
            "booking_count": booking_counts.get(property_row.id, 0),
        })

    return {
        "items": items,
        "total": len(items),
    }


@router.get("/properties/{property_id}/earnings")
async def owner_property_earnings(
    property_id: uuid.UUID,
    days: int = Query(default=30, ge=1, le=365),
    db: AsyncSession = Depends(get_db),
    
    # Earnings access requires dashboard.earnings permission.
user: User = Depends(require_permission("dashboard.earnings")),
):
    await validate_owner_property(
        db,
        user.id,
        property_id,
    )

    start_date = date.today() - timedelta(days=days - 1)

    rows = (
        await db.execute(
            select(
                func.date(Booking.created_at).label("day"),
                func.coalesce(
                    func.sum(Booking.total_amount),
                    0,
                ).label("amount"),
            )
            .where(
                Booking.property_id == property_id,
                func.date(Booking.created_at) >= start_date,
                Booking.payment_status == PaymentStatus.PAID,
            )
            .group_by(func.date(Booking.created_at))
            .order_by(func.date(Booking.created_at))
        )
    ).all()

    return [
        {
            "date": row.day,
            "amount": row.amount,
        }
        for row in rows
    ]


@router.get("/bookings")
async def owner_bookings(
    db: AsyncSession = Depends(get_db),
   # Booking access requires bookings.view permission.
    user: User = Depends(require_permission("bookings.view")),
):
    property_ids = owner_property_ids(user.id)

    rows = (
        await db.execute(
            select(
                Booking,
                Property.name.label("property_name"),
            )
            .join(Property, Property.id == Booking.property_id)
            .where(Booking.property_id.in_(property_ids))
            .order_by(Booking.created_at.desc())
        )
    ).all()

    items = []

    for booking, property_name in rows:
        booking_status = getattr(
            booking.booking_status,
            "value",
            booking.booking_status,
        )

        payment_status = getattr(
            booking.payment_status,
            "value",
            booking.payment_status,
        )

        items.append({
            "id": booking.id,
            "booking_number": booking.booking_number,
            "property_id": booking.property_id,
            "property_name": property_name,
            "guest_name": booking.guest_name,
            "guest_email": booking.guest_email,
            "guest_phone": booking.guest_phone,
            "check_in": booking.check_in,
            "check_out": booking.check_out,
            "total_amount": booking.total_amount,
            "booking_status": booking_status,
            "payment_status": payment_status,
            "created_at": booking.created_at,
        })

    return {
        "items": items,
        "total": len(items),
    }

@router.patch("/bookings/{booking_id}/status")
async def update_owner_booking_status(
    booking_id: uuid.UUID,
    payload: OwnerBookingStatusUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(require_permission("bookings.view")),
):
    booking = await db.scalar(
        select(Booking).where(Booking.id == booking_id)
    )

    if not booking:
        raise HTTPException(
            status_code=404,
            detail="Booking not found",
        )

    await validate_owner_property(
        db,
        user.id,
        booking.property_id,
    )

    try:
        booking.booking_status = BookingStatus(payload.booking_status)
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail=(
                "Invalid booking status. "
                "Allowed values: pending, confirmed, cancelled, "
                "checked_in, checked_out, no_show"
            ),
        )

    try:
        booking.payment_status = PaymentStatus(payload.payment_status)
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail=(
                "Invalid payment status. "
                "Allowed values: pending, paid, failed, refunded"
            ),
        )

    await db.commit()
    await db.refresh(booking)

    booking_status = getattr(
        booking.booking_status,
        "value",
        booking.booking_status,
    )

    payment_status = getattr(
        booking.payment_status,
        "value",
        booking.payment_status,
    )

    return {
        "id": booking.id,
        "booking_number": booking.booking_number,
        "booking_status": booking_status,
        "payment_status": payment_status,
        "message": "Booking and payment status updated successfully",
    }
    
@router.get("/properties/{property_id}/reviews")
async def owner_property_reviews(
    property_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    # Reviews are read-only for Owners and require reviews.view.
    user: User = Depends(require_permission("reviews.view")),
):
    await validate_owner_property(
        db,
        user.id,
        property_id,
    )

    property_row = await db.get(
        Property,
        property_id,
    )

    if not property_row:
        raise HTTPException(
            status_code=404,
            detail="Property not found",
        )

    rows = (
        await db.execute(
            select(
                Review,
                Booking.guest_name,
                Booking.guest_email,
            )
            .join(Booking, Booking.id == Review.booking_id)
            .where(
                Review.property_id == property_id,
                Review.approved.is_(True),
            )
            .order_by(Review.created_at.desc())
        )
    ).all()

    average_rating = await db.scalar(
        select(func.avg(Review.rating)).where(
            Review.property_id == property_id,
            Review.approved.is_(True),
        )
    )

    items = [
        {
            "id": review.id,
            "booking_id": review.booking_id,
            "guest_name": guest_name,
            "guest_email": guest_email,
            "rating": review.rating,
            "title": review.title,
            "comment": review.comment,
            "response": review.response,
            "approved": review.approved,  # Keeps shared review UI response consistent
            "created_at": review.created_at,
        }
        for review, guest_name, guest_email in rows
    ]

    return {
        "average_rating": round(
            float(average_rating or 0),
            1,
        ),
        "review_count": len(items),
        "items": items,
    }
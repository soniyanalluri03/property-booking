import uuid

from fastapi import APIRouter,Depends,HTTPException
from sqlalchemy import select,func
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.models import Review,Booking,BookingStatus,Property,User,UserRole
from app.schemas import ReviewCreate,ReviewOut
from app.api.deps import current_user,require_roles

router=APIRouter(prefix="/reviews",tags=["Reviews"])
async def recalculate_property_rating(db:AsyncSession,property_id:uuid.UUID):
    average_rating=await db.scalar(
        select(func.avg(Review.rating)).where(
            Review.property_id==property_id,
            Review.approved.is_(True)
        )
    )
    property_row=await db.get(Property,property_id)
    if property_row:
        property_row.rating=round(float(average_rating or 0),1)
        
@router.get("/my", response_model=list[ReviewOut])
async def my_reviews(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(current_user),
):
    if not user:
        raise HTTPException(401, "Authentication required")

    return (
        await db.scalars(
            select(Review)
            .where(Review.user_id == user.id)
            .order_by(Review.created_at.desc())
        )
    ).all()

@router.get("/property/{property_id}",response_model=list[ReviewOut])
async def property_reviews(property_id:uuid.UUID,db:AsyncSession=Depends(get_db)):
    return (
        await db.scalars(
            select(Review).where(
                Review.property_id==property_id,
                Review.approved.is_(True)
            ).order_by(Review.created_at.desc())
        )
    ).all()


@router.get("/property/{property_id}/admin")
async def admin_property_reviews(
    property_id:uuid.UUID,
    db:AsyncSession=Depends(get_db),
    _=Depends(require_roles(UserRole.SUPER_ADMIN,UserRole.ADMIN))
):
    property_row=await db.get(Property,property_id)

    if not property_row:
        raise HTTPException(404,"Property not found")

    rows=(
        await db.execute(
            select(
                Review,
                Booking.guest_name,
                Booking.guest_email,
                Booking.guest_phone
            )
            .join(Booking,Booking.id==Review.booking_id)
            .where(Review.property_id==property_id)
            .order_by(Review.created_at.desc())
        )
    ).all()

    return [
        {
            "id":review.id,
            "booking_id":review.booking_id,
            "property_id":review.property_id,
            "user_id":review.user_id,
            "guest_name":guest_name,
            "guest_email":guest_email,
            "guest_phone":guest_phone,
            "rating":review.rating,
            "title":review.title,
            "comment":review.comment,
            "approved":review.approved,
            "response":review.response,
            "created_at":review.created_at
        }
        for review,guest_name,guest_email,guest_phone in rows
    ]


@router.post("",response_model=ReviewOut,status_code=201)
async def create_review(
    data:ReviewCreate,
    db:AsyncSession=Depends(get_db),
    user:User=Depends(current_user)
):
    if not user:
        raise HTTPException(401,"Authentication required")

    booking=await db.get(Booking,data.booking_id)

    if not booking or booking.user_id!=user.id:
        raise HTTPException(404,"Booking not found")

    if booking.booking_status!=BookingStatus.CHECKED_OUT:
        raise HTTPException(400,"Only completed bookings can be reviewed")

    existing=await db.scalar(
        select(Review.id).where(
            Review.booking_id==booking.id
        )
    )

    if existing:
        raise HTTPException(409,"Review already submitted for this booking")

    review=Review(
        booking_id=booking.id,
        property_id=booking.property_id,
        user_id=user.id,
        rating=data.rating,
        title=data.title,
        comment=data.comment,
        approved=False
    )

    db.add(review)
    await db.commit()
    await db.refresh(review)

    return review


@router.patch("/{review_id}/moderate",response_model=ReviewOut)
async def moderate_review(
    review_id:uuid.UUID,
    approved:bool,
    response:str|None=None,
    db:AsyncSession=Depends(get_db),
    _=Depends(require_roles(UserRole.SUPER_ADMIN,UserRole.ADMIN))
):
    review=await db.get(Review,review_id)

    if not review:
        raise HTTPException(404,"Review not found")

    review.approved=approved
    review.response=response

    await db.flush()

    await recalculate_property_rating(
        db,
        review.property_id
    )

    await db.commit()
    await db.refresh(review)

    return review
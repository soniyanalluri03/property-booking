import uuid
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.models import Coupon, Banner, UserRole
from app.schemas import CouponCreate, CouponOut, CouponValidate, BannerCreate, BannerOut
from app.api.deps import require_roles
from app.services.helpers import calculate_discount

router = APIRouter(prefix="/promotions", tags=["Promotions & Banners"])
admin = Depends(require_roles(UserRole.SUPER_ADMIN, UserRole.ADMIN))


@router.get("/coupons", response_model=list[CouponOut])
async def coupons(db: AsyncSession = Depends(get_db)):
    return (await db.scalars(select(Coupon).order_by(Coupon.created_at.desc()))).all()


@router.post("/coupons", response_model=CouponOut, status_code=201)
async def create_coupon(data: CouponCreate, db: AsyncSession = Depends(get_db), _=admin):
    if await db.scalar(select(Coupon).where(Coupon.code == data.code.upper())):
        raise HTTPException(409, "Coupon code exists")
    row = Coupon(**data.model_dump(exclude={"code"}), code=data.code.upper())
    db.add(row)
    await db.commit()
    await db.refresh(row)
    return row


@router.put("/coupons/{coupon_id}", response_model=CouponOut)
async def update_coupon(coupon_id: uuid.UUID, data: CouponCreate, db: AsyncSession = Depends(get_db), _=admin):
    row = await db.get(Coupon, coupon_id)
    if not row:
        raise HTTPException(404, "Coupon not found")
    for key, value in data.model_dump().items():
        setattr(row, key, value)
    row.code = row.code.upper()
    await db.commit()
    await db.refresh(row)
    return row


@router.delete("/coupons/{coupon_id}", status_code=204)
async def delete_coupon(coupon_id: uuid.UUID, db: AsyncSession = Depends(get_db), _=admin):
    row = await db.get(Coupon, coupon_id)
    if not row:
        raise HTTPException(404, "Coupon not found")
    await db.delete(row)
    await db.commit()


@router.post("/coupons/validate")
async def validate_coupon(data: CouponValidate, db: AsyncSession = Depends(get_db)):
    row = await db.scalar(select(Coupon).where(Coupon.code == data.code.upper()))
    if not row:
        raise HTTPException(400, "Coupon is invalid or not applicable")
    discount = calculate_discount(row, data.amount)
    if discount <= 0:
        raise HTTPException(400, "Coupon is invalid or not applicable")
    return {
        "valid": True,
        "code": row.code,
        "discount": discount,
        "payable": max(Decimal("0"), data.amount - discount),
    }


@router.get("/banners", response_model=list[BannerOut])
async def banners(db: AsyncSession = Depends(get_db)):
    return (await db.scalars(select(Banner).where(Banner.active.is_(True)).order_by(Banner.sort_order))).all()


@router.post("/banners", response_model=BannerOut, status_code=201)
async def create_banner(data: BannerCreate, db: AsyncSession = Depends(get_db), _=admin):
    row = Banner(**data.model_dump())
    db.add(row)
    await db.commit()
    await db.refresh(row)
    return row


@router.put("/banners/{banner_id}", response_model=BannerOut)
async def update_banner(banner_id: uuid.UUID, data: BannerCreate, db: AsyncSession = Depends(get_db), _=admin):
    row = await db.get(Banner, banner_id)
    if not row:
        raise HTTPException(404, "Banner not found")
    for key, value in data.model_dump().items():
        setattr(row, key, value)
    await db.commit()
    await db.refresh(row)
    return row


@router.delete("/banners/{banner_id}", status_code=204)
async def delete_banner(banner_id: uuid.UUID, db: AsyncSession = Depends(get_db), _=admin):
    row = await db.get(Banner, banner_id)
    if not row:
        raise HTTPException(404, "Banner not found")
    await db.delete(row)
    await db.commit()
import uuid
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class OwnerDashboardOut(BaseModel):
    total_properties: int
    active_properties: int
    total_bookings: int
    upcoming_bookings: int
    total_revenue: Decimal


class OwnerCreate(BaseModel):
    name: str = Field(
        min_length=2,
        max_length=150,
    )

    email: EmailStr

    phone: str | None = Field(
        default=None,
        max_length=20,
    )

    password: str = Field(
        min_length=6,
    )

    aadhar: str | None = Field(
        default=None,
        max_length=20,
    )

    pan: str | None = Field(
        default=None,
        max_length=20,
    )

    is_active: bool = True

    property_ids: list[uuid.UUID] = Field(
        default_factory=list,
    )

class OwnerUpdate(BaseModel):
    name: str | None = Field(
        default=None,
        min_length=2,
        max_length=150,
    )

    email: EmailStr | None = None

    phone: str | None = Field(
        default=None,
        max_length=20,
    )

    password: str | None = Field(
        default=None,
        min_length=6,
    )

    aadhar: str | None = Field(
        default=None,
        max_length=20,
    )

    pan: str | None = Field(
        default=None,
        max_length=20,
    )

    is_active: bool | None = None

    property_ids: list[uuid.UUID] | None = None


class OwnerOut(BaseModel):
    id: uuid.UUID
    name: str
    email: EmailStr | None
    phone: str | None
    role: str
    is_active: bool
    email_verified: bool
    created_at: datetime

    property_ids: list[uuid.UUID] = Field(
        default_factory=list,
    )

    model_config = ConfigDict(
        from_attributes=True
    )
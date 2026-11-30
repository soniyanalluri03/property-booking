import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


ADMIN_ROLE_VALUES = (
    "super_admin",
    "admin",
    "property_owner",
    "property_manager",
    "accountant",
)


class AdminPermissionOut(BaseModel):
    id: uuid.UUID
    code: str
    name: str
    module: str
    description: str | None = None
    is_active: bool

    model_config = ConfigDict(
        from_attributes=True
    )


class AdminCreate(BaseModel):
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

    role: str

    aadhar: str | None = Field(
        default=None,
        max_length=20,
    )

    pan: str | None = Field(
        default=None,
        max_length=20,
    )

    is_active: bool = True

    permission_ids: list[uuid.UUID] = Field(
        default_factory=list,
    )

    property_ids: list[uuid.UUID] = Field(
        default_factory=list,
    )


class AdminUpdate(BaseModel):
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

    role: str | None = None

    aadhar: str | None = Field(
        default=None,
        max_length=20,
    )

    pan: str | None = Field(
        default=None,
        max_length=20,
    )

    is_active: bool | None = None

    permission_ids: list[uuid.UUID] | None = None

    property_ids: list[uuid.UUID] | None = None


class AdminOut(BaseModel):
    id: uuid.UUID

    name: str
    email: EmailStr | None
    phone: str | None

    role: str

    aadhar: str | None
    pan: str | None

    is_active: bool
    email_verified: bool

    created_at: datetime

    property_ids: list[uuid.UUID] = Field(
        default_factory=list,
    )

    permissions: list[AdminPermissionOut] = Field(
        default_factory=list,
    )

    model_config = ConfigDict(
        from_attributes=True
    )


class AdminListOut(BaseModel):
    items: list[AdminOut]

    total: int
    page: int
    size: int


class AdminDeleteOut(BaseModel):
    message: str
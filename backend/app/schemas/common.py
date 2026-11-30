import uuid
from datetime import date,datetime
from decimal import Decimal
from pydantic import BaseModel,ConfigDict,EmailStr,Field,model_validator

class ORMModel(BaseModel): model_config=ConfigDict(from_attributes=True)
class Message(BaseModel): message:str
class TokenResponse(BaseModel): access_token:str; token_type:str="bearer"; user:dict
class LoginRequest(BaseModel): email:EmailStr; password:str
class OtpRequest(BaseModel): phone:str=Field(min_length=10,max_length=20)
class OtpVerify(BaseModel): phone: str; otp: str; name: str | None = None; email: EmailStr | None = None

class UserCreate(BaseModel):
    name:str; email:EmailStr; phone:str|None=None; password:str=Field(min_length=6); role:str="customer"; aadhar:str|None=None; pan:str|None=None; property_ids:list[uuid.UUID]=Field(default_factory=list)
class UserUpdate(BaseModel):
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
    is_active: bool | None = None

class UserStatusUpdate(BaseModel):
    status: str    

class PermissionOut(ORMModel):
    id: uuid.UUID
    code: str
    name: str
    module: str
    description: str | None
    is_active: bool


class AdminCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    phone: str | None = Field(default=None, max_length=20)
    password: str = Field(min_length=6)
    is_active: bool = True
    permission_ids: list[uuid.UUID] = Field(default_factory=list)
    max_quantity: int | None = Field(default=None, ge=1)


class AdminUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=150)
    email: EmailStr | None = None
    phone: str | None = Field(default=None, max_length=20)
    password: str | None = Field(default=None, min_length=6)
    is_active: bool | None = None

    # None = don't change permissions
    # [] = remove all permissions
    permission_ids: list[uuid.UUID] | None = None


class AdminOut(BaseModel):
    id: uuid.UUID
    name: str
    email: EmailStr | None
    phone: str | None
    role: str
    is_active: bool
    email_verified: bool
    created_at: datetime
    permissions: list[PermissionOut] = Field(default_factory=list)

class EmailVerificationStatus(BaseModel):
    email: EmailStr | None
    email_verified: bool


class EmailVerificationSendResponse(BaseModel):
    message: str
    expires_in_seconds: int


class EmailVerificationVerify(BaseModel):
    otp: str = Field(
        min_length=6,
        max_length=6,
        pattern=r"^\d{6}$"
    )

class EmailVerificationResult(BaseModel):
    message: str
    email_verified: bool


class RoomImageInput(BaseModel):
    category: str = Field(default="other", min_length=1, max_length=50)
    url: str
    sort_order: int = Field(default=0, ge=0)

class RoomImageOut(ORMModel):
    id: uuid.UUID
    category: str
    url: str
    sort_order: int

class RoomCreate(BaseModel):
    name: str
    description: str | None = None
    price: Decimal = Field(gt=0)
    original_price: Decimal | None = None
    taxes: Decimal = Field(default=0, ge=0)
    bed_type: str | None = None
    bed_count: int = Field(default=1, ge=1)
    max_adults: int = Field(default=2, ge=1)
    max_children: int = Field(default=0, ge=0)
    max_extra_beds: int = Field(default=0, ge=0)    
    extra_bed_price: Decimal | None = Field(default=None, ge=0)
    extra_bed_available: bool = False
    size: str | None = None
    total_rooms: int = Field(default=1, ge=1)
    amenities: list[str] = Field(default_factory=list)
    meal_options: list[str] = Field(default_factory=list)

    # Multiple uploaded room images
    images: list[RoomImageInput] = Field(default_factory=list)
    is_active: bool = True

class RoomUpdate(BaseModel):
     name: str | None = Field(
        default=None,
        min_length=1,
        max_length=150)
     description: str | None = None
     price: Decimal | None = Field(
        default=None,
        gt=0
    )
     original_price: Decimal | None = Field(
        default=None,
        ge=0
    )
     taxes: Decimal | None = Field(
        default=None,
        ge=0
    )
     bed_type: str | None = Field(
        default=None,
        max_length=80
    )
     bed_count: int | None = Field(
        default=None,
        ge=1
    )
     max_adults: int | None = Field(default=None, ge=1)
     max_children: int | None = Field(default=None, ge=0)
     max_extra_beds: int | None = Field(default=None, ge=0)
     extra_bed_price: Decimal | None = Field(default=None, ge=0)
     extra_bed_available: bool | None = None
     size: str | None = Field(default=None,max_length=80)
     total_rooms: int | None = Field(default=None,ge=1)
     amenities: list[str] | None = None
     meal_options: list[str] | None = None
     is_active: bool | None = None
     images: list[RoomImageInput] | None = None

class RoomOut(RoomCreate, ORMModel):
    id: uuid.UUID
    property_id: uuid.UUID
    images: list[RoomImageOut] = Field(default_factory=list)

class AddOnCreate(BaseModel):
    property_id: uuid.UUID
    name: str
    price: Decimal
    per_person: bool = False
    max_quantity: int = Field(
        default=1,
        ge=1
    )
    is_active: bool = True


class AddOnUpdate(BaseModel):
    name: str | None = None
    price: Decimal | None = None
    per_person: bool | None = None
    max_quantity: int | None = Field(default=None, ge=1)
    is_active: bool | None = None


class AddOnOut(BaseModel):
    id: uuid.UUID
    property_id: uuid.UUID
    name: str
    price: Decimal
    per_person: bool
    max_quantity: int
    is_active: bool

    model_config = ConfigDict(from_attributes=True)
class CustomerAddOnOut(ORMModel):
    id:uuid.UUID
    name:str
    price:Decimal
    per_person:bool

class ImageInput(BaseModel):
    category: str = Field(
        default="other",
        min_length=1,
        max_length=50
    )

    url: str
    sort_order: int = Field(default=0, ge=0)



class ImageUpdate(BaseModel):
    category: str | None = Field(
        default=None,
        min_length=1,
        max_length=50
    ) 
    sort_order: int | None = Field(
        default=None,
        ge=0
    )  

class PropertyCreate(BaseModel):
    name: str

    property_type: str = Field(
        min_length=2,
        max_length=50
)
    city: str
    area: str
    address: str
    state: str | None = None
    pincode: str
    country: str = "India"
    embed_url: str | None = None
    description: str

    # --------------------------------
    # PRICING / GUESTS
    # --------------------------------
    base_price: Decimal | None = Field(
        default=None,
        gt=0
    )
    min_guests: int | None = Field(
        default=None,
        ge=1
    )
    max_guests: int | None = Field(
        default=None,
        ge=1
    )
    # Price per guest above min_guests
    extra_guest_price: Decimal | None = Field(
        default=None,
        gt=0
    )
    # Function hall only
    max_capacity: int | None = Field(
        default=None,
        ge=1
    )
    rating: Decimal = Field(
        default=0,
        ge=0,
        le=5
    )
    traveller_categories: list[str] = Field(
        default_factory=list
    )
    amenities: list[str] = Field(
        default_factory=list
    )
    meal_options: list[str] = Field(
        default_factory=list
    )
    free_cancellation: bool = False
    pay_at_property: bool = False
    pets_allowed: bool = False
    area_info: dict = Field(
    default_factory=dict
    )
    house_rules: dict = Field(
        default_factory=dict
    )
    status: str = "draft"
    is_featured: bool = False
    owner_id: uuid.UUID | None = None
    images: list[ImageInput] = Field(
     default_factory=list
    )
    room_types: list[RoomCreate] = Field(
     default_factory=list
    )

    @model_validator(mode="after")
    def validate_property(self):
        if (
            self.min_guests is not None
            and self.max_guests is not None
            and self.max_guests < self.min_guests
        ):
            raise ValueError(
                "max_guests must be greater than or equal to min_guests"
            )
    
        return self

class PropertyUpdate(BaseModel):
    name: str | None = None

    property_type: str | None = Field(
        default=None,
        min_length=2,
        max_length=50
)

    city: str | None = None
    area: str | None = None
    address: str | None = None
    state: str | None = None
    pincode: str | None = None
    country: str | None = None

    embed_url: str | None = None
    description: str | None = None

    base_price: Decimal | None = Field(
        default=None,
        gt=0
    )
    min_guests: int | None = Field(
        default=None,
        ge=1
    )
    max_guests: int | None = Field(
        default=None,
        ge=1
    )
    extra_guest_price: Decimal | None = Field(
        default=None,
        gt=0
    )
    max_capacity: int | None = Field(
        default=None,
        ge=1
    )

    rating: Decimal | None = Field(
        default=None,
        ge=0,
        le=5
    )
    traveller_categories: list[str] | None = None
    amenities: list[str] | None = None
    meal_options: list[str] | None = None
    free_cancellation: bool | None = None
    pay_at_property: bool | None = None
    pets_allowed: bool | None = None
    area_info: dict | None = None
    house_rules: dict | None = None
    status: str | None = None
    is_featured: bool | None = None
    images: list[ImageInput] | None = None

    @model_validator(mode="after")
    def validate_property(self):
    
        # Generic validation only.
        # Property-type-specific rules will
        # be validated from PropertyTypeMaster
        # inside properties.py.
    
        if (
            self.min_guests is not None
            and self.max_guests is not None
            and self.max_guests < self.min_guests
        ):
            raise ValueError(
                "max_guests must be greater than or equal to min_guests"
            )
    
        return self
class PropertyTransferRequest(BaseModel):
    user_id: uuid.UUID

class PropertyOut(ORMModel):
    id: uuid.UUID
    name: str
    slug: str
    property_type: str
    city: str
    area: str
    address: str
    state: str | None
    pincode: str
    country: str
    embed_url: str | None
    description: str
    base_price: Decimal | None
    min_guests: int | None
    max_guests: int | None
    extra_guest_price: Decimal | None
    max_capacity: int | None
    rating: Decimal
    traveller_categories: list
    amenities: list
    meal_options: list
    free_cancellation: bool
    pay_at_property: bool
    pets_allowed: bool
    area_info: dict
    house_rules: dict
    status: str
    is_featured: bool
    images: list[dict] = Field(
        default_factory=list
    )

    room_types: list[RoomOut] = Field(
        default_factory=list
    )

    addons: list[CustomerAddOnOut] = Field(
        default_factory=list
    )
  
class InventoryUpsert(BaseModel):
    date:date; available_rooms:int=Field(ge=0); price:Decimal|None=Field(default=None,ge=0); closed:bool=False

class BookingAddOnInput(BaseModel):
    addon_id:uuid.UUID; quantity:int=Field(default=1,ge=1)

class BookingCreate(BaseModel):
    property_id: uuid.UUID
    room_type_id: uuid.UUID | None = None
    check_in: date
    check_out: date
    rooms: int | None = Field(default=None, ge=1)
    adults: int = Field(default=1, ge=1)
    children: int = Field(default=0, ge=0)
    child_ages: list[int] = Field(default_factory=list)
    extra_beds: int = Field(default=0, ge=0)
    guest_count: int | None = Field(default=None, ge=1)
    guest_name: str
    guest_email: EmailStr
    guest_phone: str
    special_request: str | None = None
    address: dict = Field(default_factory=dict)
    gst_info: dict = Field(default_factory=dict)
    addons: list[BookingAddOnInput] = Field(default_factory=list)
    coupon_code: str | None = None
    payment_method: str = "pay_at_property"

    @model_validator(mode="after")
    def validate_booking(self):
        if self.check_out <= self.check_in:
            raise ValueError("check_out must be after check_in")

        if len(self.child_ages) != self.children:
            raise ValueError("Number of child ages must match the number of children")

        if any(age < 0 or age > 17 for age in self.child_ages):
            raise ValueError("Child ages must be between 0 and 17")

        total_guests = self.adults + self.children

        if self.guest_count is None:
            self.guest_count = total_guests

        if self.guest_count < total_guests:
            raise ValueError("guest_count cannot be less than adults plus children")

        return self

class BookingOut(ORMModel):
    id: uuid.UUID
    booking_number: str
    property_id: uuid.UUID
    room_type_id: uuid.UUID | None
    check_in: date
    check_out: date
    rooms: int | None
    adults: int
    children: int
    child_ages: list[int] = Field(default_factory=list)
    extra_beds: int
    guest_count: int
    guest_name: str
    guest_email: EmailStr
    guest_phone: str
    special_request: str | None
    address: dict
    gst_info: dict
    subtotal: Decimal
    discount: Decimal
    taxes: Decimal
    total_amount: Decimal
    coupon_code: str | None
    payment_method: str
    booking_status: str
    payment_status: str
    created_at: datetime
class BookingStatusUpdate(BaseModel):
    booking_status:str|None=None; payment_status:str|None=None

class CouponCreate(BaseModel):
    code:str; discount_type:str="flat"; discount_value:Decimal=Field(gt=0); min_amount:Decimal=Field(default=0,ge=0); max_discount:Decimal|None=Field(default=None,gt=0); expiry:date|None=None; active:bool=True

class CouponOut(CouponCreate,ORMModel):
    id:uuid.UUID

class CouponValidate(BaseModel):
    code:str; amount:Decimal=Field(gt=0)

class BannerCreate(BaseModel):
    title:str; image_url:str; link:str|None=None; active:bool=True; sort_order:int=0

class BannerOut(BannerCreate,ORMModel):
    id:uuid.UUID

class ReviewCreate(BaseModel):
    booking_id:uuid.UUID; rating:int=Field(ge=1,le=5); title:str|None=None; comment:str

class ReviewOut(ReviewCreate,ORMModel):
    id:uuid.UUID; property_id:uuid.UUID; approved:bool; response:str|None; created_at:datetime

HotelCreate=PropertyCreate
HotelUpdate=PropertyUpdate
HotelOut=PropertyOut


# MASTER DATA SCHEMAS
# COUNTRY
class CountryCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    code: str | None = Field(default=None, max_length=10)
    is_active: bool = True


class CountryUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=100)
    code: str | None = Field(default=None, max_length=10)
    is_active: bool | None = None


class CountryOut(BaseModel):
    id: uuid.UUID
    name: str
    code: str | None
    is_active: bool
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)



# STATE
class StateCreate(BaseModel):
    country_id: uuid.UUID
    name: str = Field(..., min_length=2, max_length=120)
    code: str | None = Field(default=None, max_length=20)
    is_active: bool = True


class StateUpdate(BaseModel):
    country_id: uuid.UUID | None = None
    name: str | None = Field(default=None, min_length=2, max_length=120)
    code: str | None = Field(default=None, max_length=20)
    is_active: bool | None = None


class StateOut(BaseModel):
    id: uuid.UUID
    country_id: uuid.UUID
    name: str
    code: str | None
    is_active: bool
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)


# CITY

class CityCreate(BaseModel):
    state_id:uuid.UUID
    name: str = Field(..., min_length=2, max_length=120)
    is_active: bool = True


class CityUpdate(BaseModel):
    state_id: uuid.UUID | None = None
    name: str | None = Field(default=None, min_length=2, max_length=120)
    is_active: bool | None = None


class CityOut(BaseModel):
    id: uuid.UUID
    state_id: uuid.UUID
    name: str
    is_active: bool
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)



# ROOM AMENITY
class RoomAmenityCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    icon: str | None = Field(default=None, max_length=500)
    is_active: bool = True


class RoomAmenityUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=120)
    icon: str | None = Field(default=None, max_length=500)
    is_active: bool | None = None


class RoomAmenityOut(BaseModel):
    id: uuid.UUID
    name: str
    icon: str | None
    is_active: bool
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)



# PROPERTY AMENITY
class PropertyAmenityCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    icon: str | None = Field(default=None, max_length=500)
    is_active: bool = True


class PropertyAmenityUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=120)
    icon: str | None = Field(default=None, max_length=500)
    is_active: bool | None = None


class PropertyAmenityOut(BaseModel):
    id: uuid.UUID
    name: str
    icon: str | None
    is_active: bool
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)



# PAYMENT METHOD
class PaymentMethodCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    code: str = Field(..., min_length=2, max_length=50)
    is_active: bool = True


class PaymentMethodUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=100)
    code: str | None = Field(default=None, min_length=2, max_length=50)
    is_active: bool | None = None


class PaymentMethodOut(BaseModel):
    id: uuid.UUID
    name: str
    code: str
    is_active: bool
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)



# PROPERTY TYPE MASTER
class PropertyTypeMasterCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    code: str = Field(..., min_length=2, max_length=50)
    rooms_required: bool = False
    min_guests_required: bool = False
    max_guests_required: bool = False
    extra_guests_allowed: bool = False
    extra_guest_price_required: bool = False
    addons_allowed: bool = False
    addons_required: bool = False
    is_active: bool = True


class PropertyTypeMasterUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=100)
    code: str | None = Field(default=None, min_length=2, max_length=50)
    rooms_required: bool | None = None
    min_guests_required: bool | None = None
    max_guests_required: bool | None = None
    extra_guests_allowed: bool | None = None
    extra_guest_price_required: bool | None = None
    addons_allowed: bool | None = None
    addons_required: bool | None = None
    is_active: bool | None = None


class PropertyTypeMasterOut(BaseModel):
    id: uuid.UUID
    name: str
    code: str
    rooms_required: bool
    min_guests_required: bool
    max_guests_required: bool
    extra_guests_allowed: bool
    extra_guest_price_required: bool
    addons_allowed: bool
    addons_required: bool
    is_active: bool
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)

class UserOut(ORMModel):
    id: uuid.UUID
    name: str
    email: EmailStr | None
    phone: str | None
    role: str
    status: str
    is_active: bool
    email_verified: bool
    created_at: datetime

class EmailVerificationSendResponse(BaseModel):
    message: str
    expires_in_seconds: int = 600


class EmailVerificationVerify(BaseModel):
    otp: str = Field(
        min_length=6,
        max_length=6,
        pattern=r"^\d{6}$"
    )


class EmailVerificationStatus(BaseModel):
    email: EmailStr | None
    email_verified: bool



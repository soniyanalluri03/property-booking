import enum, uuid
from datetime import date, datetime
from decimal import Decimal
from sqlalchemy import String, Text, Boolean, Date, DateTime, ForeignKey, Numeric, Integer, Enum, UniqueConstraint, func
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base

class UserRole(str, enum.Enum):
    SUPER_ADMIN = "super_admin"
    ADMIN = "admin"
    PROPERTY_OWNER = "property_owner"
    PROPERTY_MANAGER = "property_manager"
    ACCOUNTANT = "accountant"
    CUSTOMER = "customer"
class UserStatus(str, enum.Enum):
    PENDING = "pending"
    APPROVED = "approved"
    CONFIRMED = "confirmed"
    REJECTED = "rejected"    
class PropertyStatus(str, enum.Enum):
    DRAFT="draft"; PENDING="pending"; ACTIVE="active"; INACTIVE="inactive"; REJECTED="rejected"
class BookingStatus(str, enum.Enum):
    PENDING="pending"; CONFIRMED="confirmed"; CHECKED_IN="checked_in"; CHECKED_OUT="checked_out"; CANCELLED="cancelled"; REFUNDED="refunded"
class PaymentStatus(str, enum.Enum):
    PENDING="pending"; PAID="paid"; FAILED="failed"; REFUNDED="refunded"

class PropertyType(str, enum.Enum):
    RESORT = "resort"
    FARMHOUSE = "farmhouse"
    FUNCTION_HALL = "function_hall"

class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

# MASTER DATA
# LOCATION MASTER
class Country(Base, TimestampMixin):
    __tablename__ = "countries"
    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )
    name: Mapped[str] = mapped_column(
        String(100),
        unique=True,
        index=True,
        nullable=False
    )
    code: Mapped[str | None] = mapped_column(
        String(10),
        unique=True,
        nullable=True
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
    )
    states: Mapped[list["State"]] = relationship(
        back_populates="country",
        cascade="all, delete-orphan"
    )

#States
class State(Base, TimestampMixin):
    __tablename__ = "states"
    __table_args__ = (
        UniqueConstraint(
            "country_id",
            "name",
            name="uq_state_country_name"
        ),
    )
    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )
    country_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("countries.id", ondelete="CASCADE"),
        index=True,
        nullable=False
    )
    name: Mapped[str] = mapped_column(
        String(120),
        nullable=False
    )
    code: Mapped[str | None] = mapped_column(
        String(20),
        nullable=True
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
    )
    country: Mapped["Country"] = relationship(
        back_populates="states"
    )
    cities: Mapped[list["City"]] = relationship(
        back_populates="state",
        cascade="all, delete-orphan"
    )

#Cities
class City(Base, TimestampMixin):
    __tablename__ = "cities"
    __table_args__ = (
        UniqueConstraint(
            "state_id",
            "name",
            name="uq_city_state_name"
        ),
    )
    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )
    state_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("states.id", ondelete="CASCADE"),
        index=True,
        nullable=False
    )
    name: Mapped[str] = mapped_column(
        String(120),
        nullable=False
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
    )
    state: Mapped["State"] = relationship(
        back_populates="cities"
    )



# ROOM AMENITY
class RoomAmenity(Base, TimestampMixin):
    __tablename__ = "room_amenities"
    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )
    name: Mapped[str] = mapped_column(
        String(120),
        unique=True,
        index=True,
        nullable=False
    )
    icon: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
    )



# PROPERTY AMENITY 
class PropertyAmenity(Base, TimestampMixin):
    __tablename__ = "property_amenities"
    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )
    name: Mapped[str] = mapped_column(
        String(120),
        unique=True,
        index=True,
        nullable=False
    )
    icon: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
    )

# PAYMENT METHOD 
class PaymentMethod(Base, TimestampMixin):
    __tablename__ = "payment_methods"
    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )
    name: Mapped[str] = mapped_column(
        String(100),
        unique=True,
        nullable=False
    )
    code: Mapped[str] = mapped_column(
        String(50),
        unique=True,
        index=True,
        nullable=False
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
    )



# PROPERTY TYPE MASTER
class PropertyTypeMaster(Base, TimestampMixin):
    __tablename__ = "property_types"
    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )
    name: Mapped[str] = mapped_column(
        String(100),
        unique=True,
        nullable=False
    )
    code: Mapped[str] = mapped_column(
        String(50),
        unique=True,
        index=True,
        nullable=False
    )

    # Example:
    # Resort -> True
    # Farmhouse -> False
    # Function Hall -> False
    rooms_required: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False
    )
    # Whether property must provide minimum guest count
    min_guests_required: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False
    )
    # Whether property must provide maximum guest count
    max_guests_required: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False
    )
    # Whether extra guests are allowed
    extra_guests_allowed: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False
    )
    # Whether extra guest price must be provided
    extra_guest_price_required: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False
    )
    # Whether this property type supports add-ons
    addons_allowed: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False
    )
    # Whether at least one add-on must be configured
    addons_required: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
    )
# USER
class User(Base, TimestampMixin):
    __tablename__="users"
    id: Mapped[uuid.UUID]=mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name: Mapped[str]=mapped_column(String(150))
    email: Mapped[str | None]=mapped_column(String(255), unique=True, index=True)
    phone: Mapped[str | None]=mapped_column(String(20), unique=True, index=True)
    password_hash: Mapped[str | None]=mapped_column(String(255))
    role: Mapped[UserRole] = mapped_column(Enum(UserRole, name="user_role"),default=UserRole.CUSTOMER,index=True,)
    status: Mapped[UserStatus] = mapped_column(Enum(UserStatus, name="user_status"),default=UserStatus.PENDING,nullable=False,index=True,)
    is_active: Mapped[bool]=mapped_column(Boolean, default=True)
    email_verified: Mapped[bool]=mapped_column(Boolean, default=False, nullable=False)
    aadhar: Mapped[str | None]=mapped_column(String(20))
    pan: Mapped[str | None]=mapped_column(String(20))
    avatar_url: Mapped[str | None]=mapped_column(String(500))
    properties: Mapped[list["PropertyUser"]]=relationship(back_populates="user", cascade="all, delete-orphan")
    permissions: Mapped[list["UserPermission"]]=relationship(back_populates="user", cascade="all, delete-orphan")
class OtpCode(Base):
    __tablename__="otp_codes"
    id: Mapped[uuid.UUID]=mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    phone: Mapped[str]=mapped_column(String(20), index=True)
    code: Mapped[str]=mapped_column(String(10))
    expires_at: Mapped[datetime]=mapped_column(DateTime(timezone=True))
    used: Mapped[bool]=mapped_column(Boolean, default=False)
    created_at: Mapped[datetime]=mapped_column(DateTime(timezone=True), server_default=func.now())

class Property(Base, TimestampMixin):
    __tablename__ = "properties"
    id: Mapped[uuid.UUID]=mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name: Mapped[str]=mapped_column(String(255), index=True)
    slug: Mapped[str]=mapped_column(String(300), unique=True, index=True)
    property_type: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        index=True,
)
    city: Mapped[str]=mapped_column(String(120), index=True)
    area: Mapped[str]=mapped_column(String(120), index=True)
    address: Mapped[str]=mapped_column(Text)
    state: Mapped[str|None]=mapped_column(String(120))
    pincode: Mapped[str]=mapped_column(String(10), index=True)
    country: Mapped[str]=mapped_column(String(100), default="India")
    embed_url: Mapped[str|None]=mapped_column(Text)
    description: Mapped[str]=mapped_column(Text)

    # Property pricing & guest capacity
    # Property pricing & guest capacity
    base_price: Mapped[Decimal | None] = mapped_column(
        Numeric(12, 2),
        nullable=True
    )

    min_guests: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True
    )

    max_guests: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True
    )

    # Price charged per guest above min_guests
    extra_guest_price: Mapped[Decimal | None] = mapped_column(
        Numeric(12, 2),
        nullable=True
    )

    # Function hall capacity
    max_capacity: Mapped[int | None] = mapped_column(Integer,nullable=True)
    rating: Mapped[Decimal]=mapped_column(Numeric(2,1), default=0)
    traveller_categories: Mapped[list]=mapped_column(JSONB, default=list)
    amenities: Mapped[list]=mapped_column(JSONB, default=list)
    meal_options: Mapped[list]=mapped_column(JSONB, default=list)
    free_cancellation: Mapped[bool]=mapped_column(Boolean, default=False)
    pay_at_property: Mapped[bool]=mapped_column(Boolean, default=False)
    area_info: Mapped[dict]=mapped_column(JSONB, default=dict)
    house_rules: Mapped[dict]=mapped_column(JSONB, default=dict)
    status: Mapped[PropertyStatus] = mapped_column(Enum(PropertyStatus, name="property_status"),default=PropertyStatus.DRAFT,index=True)
    is_featured: Mapped[bool]=mapped_column(Boolean, default=False)
    pets_allowed: Mapped[bool]=mapped_column(Boolean, default=False, nullable=False)
    created_by_id: Mapped[uuid.UUID | None] = mapped_column(
    ForeignKey("users.id", ondelete="SET NULL"),index=True,nullable=True,)
    created_by: Mapped[User | None] = relationship(
    foreign_keys=[created_by_id],)
    users: Mapped[list["PropertyUser"]]=relationship(back_populates="property", cascade="all, delete-orphan")
    images: Mapped[list["PropertyImage"]]=relationship(back_populates="property", cascade="all, delete-orphan")
    rooms: Mapped[list["RoomType"]]=relationship(back_populates="property", cascade="all, delete-orphan")
    addons: Mapped[list["AddOn"]] = relationship( back_populates="property",cascade="all, delete-orphan")
    blocked_dates: Mapped[list["PropertyBlockedDate"]] = relationship(back_populates="property", cascade="all, delete-orphan")

class PropertyUser(Base):
    __tablename__="property_users"; __table_args__=(UniqueConstraint("property_id","user_id", name="uq_property_user"),)
    id: Mapped[uuid.UUID]=mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    property_id: Mapped[uuid.UUID]=mapped_column(ForeignKey("properties.id", ondelete="CASCADE"), index=True, nullable=False)
    user_id: Mapped[uuid.UUID]=mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    role: Mapped[str]=mapped_column(String(50), default="owner")
    property: Mapped["Property"]=relationship(back_populates="users")
    user: Mapped["User"]=relationship(back_populates="properties")

class PropertyImage(Base, TimestampMixin):
    __tablename__="property_images"
    id: Mapped[uuid.UUID]=mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    property_id: Mapped[uuid.UUID]=mapped_column(ForeignKey("properties.id", ondelete="CASCADE"), index=True)
    category: Mapped[str]=mapped_column(String(50), default="other")
    url: Mapped[str]=mapped_column(String(500))
    sort_order: Mapped[int]=mapped_column(Integer, default=0)
    property: Mapped["Property"]=relationship(back_populates="images")

class RoomType(Base, TimestampMixin):
    __tablename__ = "room_types"
    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    property_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("properties.id", ondelete="CASCADE"), index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(150))
    description: Mapped[str | None] = mapped_column(Text)
    price: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    original_price: Mapped[Decimal | None] = mapped_column(Numeric(12, 2))
    taxes: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=0)
    bed_type: Mapped[str | None] = mapped_column(String(80))
    bed_count: Mapped[int] = mapped_column(Integer, default=1)
    max_adults: Mapped[int] = mapped_column(Integer, default=2)
    max_children: Mapped[int] = mapped_column(Integer, default=0)
    max_extra_beds: Mapped[int] = mapped_column(Integer, default=0)
    extra_bed_price: Mapped[Decimal | None] = mapped_column(Numeric(12, 2), nullable=True)
    extra_bed_available: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    size: Mapped[str | None] = mapped_column(String(80))
    total_rooms: Mapped[int] = mapped_column(Integer, default=1)
    amenities: Mapped[list] = mapped_column(JSONB, default=list)
    meal_options: Mapped[list] = mapped_column(JSONB, default=list)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    property: Mapped["Property"] = relationship(back_populates="rooms")
    images: Mapped[list["RoomImage"]] = relationship(back_populates="room_type",cascade="all, delete-orphan")
    inventory: Mapped[list["RoomInventory"]] = relationship( back_populates="room_type",cascade="all, delete-orphan")

class RoomImage(Base, TimestampMixin):
    __tablename__ = "room_images"
    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    room_type_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("room_types.id", ondelete="CASCADE"), index=True, nullable=False)
    category: Mapped[str] = mapped_column(String(50), default="other", nullable=False)
    url: Mapped[str] = mapped_column(String(500), nullable=False)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    room_type: Mapped["RoomType"] = relationship(back_populates="images")

class RoomInventory(Base, TimestampMixin):
    __tablename__ = "room_inventory"
    __table_args__ = (
        UniqueConstraint("room_type_id", "date", name="uq_room_inventory_date"), )
    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    room_type_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("room_types.id", ondelete="CASCADE"), index=True, nullable=False)
    date: Mapped[date] = mapped_column(Date, index=True, nullable=False)
    available_rooms: Mapped[int] = mapped_column(Integer, nullable=False)
    # Number of rooms manually blocked by admin
    blocked_rooms: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    price: Mapped[Decimal | None] = mapped_column(Numeric(12, 2), nullable=True)
    closed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    room_type: Mapped["RoomType"] = relationship(back_populates="inventory")

class PropertyBlockedDate(Base, TimestampMixin):
    __tablename__ = "property_blocked_dates"
    __table_args__ = (   UniqueConstraint("property_id", "date", name="uq_property_blocked_date"), )
    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    property_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("properties.id", ondelete="CASCADE"), index=True, nullable=False)
    date: Mapped[date] = mapped_column(Date, index=True, nullable=False)
    reason: Mapped[str | None] = mapped_column(String(255), nullable=True)
    property: Mapped["Property"] = relationship(back_populates="blocked_dates")

class AddOn(Base, TimestampMixin):
    __tablename__="addons"
    __table_args__=(UniqueConstraint("property_id","name",name="uq_property_addon_name"),)
    id: Mapped[uuid.UUID]=mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    property_id: Mapped[uuid.UUID]=mapped_column(ForeignKey("properties.id", ondelete="CASCADE"), index=True, nullable=False)
    name: Mapped[str]=mapped_column(String(100), nullable=False)
    price: Mapped[Decimal]=mapped_column(Numeric(12,2), nullable=False)
    per_person: Mapped[bool]=mapped_column(Boolean, default=False, nullable=False)
    max_quantity: Mapped[int]=mapped_column(Integer, default=1, nullable=False)
    is_active: Mapped[bool]=mapped_column(Boolean, default=True, nullable=False)
    property: Mapped["Property"]=relationship(back_populates="addons")
    booking_addons: Mapped[list["BookingAddOn"]]=relationship(back_populates="addon", cascade="all, delete-orphan")
class Coupon(Base, TimestampMixin):
    __tablename__="coupons"
    id: Mapped[uuid.UUID]=mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    code: Mapped[str]=mapped_column(String(50), unique=True, index=True)
    discount_type: Mapped[str]=mapped_column(String(20), default="flat")
    discount_value: Mapped[Decimal]=mapped_column(Numeric(12,2))
    min_amount: Mapped[Decimal]=mapped_column(Numeric(12,2), default=0)
    max_discount: Mapped[Decimal|None]=mapped_column(Numeric(12,2))
    expiry: Mapped[date|None]=mapped_column(Date)
    active: Mapped[bool]=mapped_column(Boolean, default=True)

class Banner(Base, TimestampMixin):
    __tablename__="banners"
    id: Mapped[uuid.UUID]=mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title: Mapped[str]=mapped_column(String(200)); image_url: Mapped[str]=mapped_column(String(500)); link: Mapped[str|None]=mapped_column(String(500)); active: Mapped[bool]=mapped_column(Boolean, default=True); sort_order: Mapped[int]=mapped_column(Integer, default=0)

class Booking(Base, TimestampMixin):
    __tablename__="bookings"
    id: Mapped[uuid.UUID]=mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    booking_number: Mapped[str]=mapped_column(String(30), unique=True, index=True)
    is_deleted: Mapped[bool] = mapped_column(
    Boolean,
    default=False,
    nullable=False,
    server_default="false",
)
    user_id: Mapped[uuid.UUID|None]=mapped_column(ForeignKey("users.id", ondelete="SET NULL"), index=True)
    property: Mapped["Property"]=relationship()
    room_type: Mapped["RoomType | None"]=relationship()
    addons: Mapped[list["BookingAddOn"]]=relationship(back_populates="booking", cascade="all, delete-orphan")
    property_id: Mapped[uuid.UUID]=mapped_column(ForeignKey("properties.id", ondelete="CASCADE"), index=True)
    room_type_id: Mapped[uuid.UUID | None] = mapped_column( ForeignKey("room_types.id", ondelete="SET NULL"), index=True, nullable=True,)
    check_in: Mapped[date]=mapped_column(Date); check_out: Mapped[date]=mapped_column(Date)
    rooms: Mapped[int | None] = mapped_column(Integer)
    adults: Mapped[int] = mapped_column(Integer)
    children: Mapped[int] = mapped_column(Integer)
    extra_beds: Mapped[int] = mapped_column(Integer, default=0)
    child_ages: Mapped[list] = mapped_column(JSONB, default=list, nullable=False)
    guest_name: Mapped[str] = mapped_column(String(150))
    guest_email: Mapped[str]=mapped_column(String(255)); 
    guest_phone: Mapped[str]=mapped_column(String(20))
    guest_count: Mapped[int] = mapped_column(Integer,default=1)
    special_request: Mapped[str|None]=mapped_column(Text); 
    address: Mapped[dict]=mapped_column(JSONB, default=dict); 
    gst_info: Mapped[dict]=mapped_column(JSONB, default=dict)
    subtotal: Mapped[Decimal]=mapped_column(Numeric(12,2)); 
    discount: Mapped[Decimal]=mapped_column(Numeric(12,2), default=0); 
    taxes: Mapped[Decimal]=mapped_column(Numeric(12,2), default=0); total_amount: Mapped[Decimal]=mapped_column(Numeric(12,2))
    coupon_code: Mapped[str|None]=mapped_column(String(50)); payment_method: Mapped[str]=mapped_column(String(30), default="pay_at_property")
    booking_status: Mapped[BookingStatus]=mapped_column(Enum(BookingStatus, name="booking_status"), default=BookingStatus.PENDING, index=True)
    payment_status: Mapped[PaymentStatus]=mapped_column(Enum(PaymentStatus, name="payment_status"), default=PaymentStatus.PENDING, index=True)


class BookingAddOn(Base, TimestampMixin):
    __tablename__="booking_addons"; __table_args__=(UniqueConstraint("booking_id","addon_id", name="uq_booking_addon"),)
    id: Mapped[uuid.UUID]=mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    booking_id: Mapped[uuid.UUID]=mapped_column(ForeignKey("bookings.id", ondelete="CASCADE"), index=True)
    addon_id: Mapped[uuid.UUID]=mapped_column(ForeignKey("addons.id", ondelete="CASCADE"), index=True)
    quantity: Mapped[int]=mapped_column(Integer, default=1)
    unit_price: Mapped[Decimal]=mapped_column(Numeric(12,2))
    total_price: Mapped[Decimal]=mapped_column(Numeric(12,2))
    booking: Mapped["Booking"]=relationship(back_populates="addons")
    addon: Mapped["AddOn"]=relationship(back_populates="booking_addons")

class Payment(Base, TimestampMixin):
    __tablename__="payments"
    id: Mapped[uuid.UUID]=mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    booking_id: Mapped[uuid.UUID]=mapped_column(ForeignKey("bookings.id", ondelete="CASCADE"), index=True)
    provider: Mapped[str]=mapped_column(String(50)); provider_order_id: Mapped[str|None]=mapped_column(String(150)); provider_payment_id: Mapped[str|None]=mapped_column(String(150)); amount: Mapped[Decimal]=mapped_column(Numeric(12,2)); status: Mapped[PaymentStatus]=mapped_column(Enum(PaymentStatus, name="payment_status_payment"), default=PaymentStatus.PENDING); raw_response: Mapped[dict]=mapped_column(JSONB, default=dict)

class Review(Base, TimestampMixin):
    __tablename__ = "reviews"
    __table_args__ = (
        UniqueConstraint(
            "booking_id",
            name="uq_review_booking"
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    booking_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("bookings.id", ondelete="CASCADE")
    )

    property_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("properties.id", ondelete="CASCADE"),
        index=True
    )

    user_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL")
    )
    rating: Mapped[int] = mapped_column(Integer)
    title: Mapped[str | None] = mapped_column(String(200))
    comment: Mapped[str] = mapped_column(Text)
    approved: Mapped[bool] = mapped_column(Boolean, default=False)
    response: Mapped[str | None] = mapped_column(Text)




class EmailVerificationCode(Base):
    __tablename__ = "email_verification_codes"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        index=True,
        nullable=False
    )

    # Store the email used when the OTP was generated
    email: Mapped[str] = mapped_column(
        String(255),
        index=True,
        nullable=False
    )

    # Store a hash, not the actual OTP
    code_hash: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    expires_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False
    )

    used: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False
    )

    attempts: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now()
    )

class Permission(Base, TimestampMixin):
    __tablename__ = "permissions"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    code: Mapped[str] = mapped_column(
        String(100),
        unique=True,
        index=True,
        nullable=False
    )

    name: Mapped[str] = mapped_column(
        String(150),
        nullable=False
    )

    module: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    description: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
    )

    users: Mapped[list["UserPermission"]] = relationship(
        back_populates="permission",
        cascade="all, delete-orphan"
    )


class UserPermission(Base, TimestampMixin):
    __tablename__ = "user_permissions"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "permission_id",
            name="uq_user_permission"
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey(
            "users.id",
            ondelete="CASCADE"
        ),
        index=True,
        nullable=False
    )

    permission_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey(
            "permissions.id",
            ondelete="CASCADE"
        ),
        index=True,
        nullable=False
    )

    user: Mapped["User"] = relationship(
        back_populates="permissions"
    )

    permission: Mapped["Permission"] = relationship(
        back_populates="users"
    )
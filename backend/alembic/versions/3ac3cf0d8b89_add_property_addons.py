"""migrate hotels to properties and add property addons

Revision ID: 3ac3cf0d8b89
Revises: aa6b3e09412c
Create Date: 2026-08-05 21:41:32.585212
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


revision: str = "3ac3cf0d8b89"
down_revision: Union[str, None] = "aa6b3e09412c"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()

    # 1) Rename the existing status enum used by hotels.
    op.execute("ALTER TYPE hotel_status RENAME TO property_status")

    # 2) Preserve existing hotel data by renaming the table.
    op.rename_table("hotels", "properties")

    # Rename existing indexes so the schema is consistent.
    op.execute("ALTER INDEX ix_hotels_area RENAME TO ix_properties_area")
    op.execute("ALTER INDEX ix_hotels_city RENAME TO ix_properties_city")
    op.execute("ALTER INDEX ix_hotels_name RENAME TO ix_properties_name")
    op.execute("ALTER INDEX ix_hotels_pincode RENAME TO ix_properties_pincode")
    op.execute("ALTER INDEX ix_hotels_slug RENAME TO ix_properties_slug")
    op.execute("ALTER INDEX ix_hotels_status RENAME TO ix_properties_status")

    # 3) Add the new property type enum/column.
    property_type_enum = postgresql.ENUM(
        "RESORT",
        "FARMHOUSE",
        "FUNCTION_HALL",
        name="property_type",
        create_type=False,
    )
    property_type_enum.create(bind, checkfirst=True)

    op.add_column(
        "properties",
        sa.Column("property_type", property_type_enum, nullable=True),
    )

    # Existing legacy "Hotels" rows are room-based properties,
    # so migrate them as RESORT.
    op.execute(
        "UPDATE properties SET property_type = 'RESORT'::property_type"
    )

    op.alter_column("properties", "property_type", nullable=False)

    # Remove the old free-text type column.
    op.drop_column("properties", "type")

    # 4) Add new property-specific pricing/capacity columns.
    op.add_column(
        "properties",
        sa.Column("base_price", sa.Numeric(12, 2), nullable=True),
    )
    op.add_column(
        "properties",
        sa.Column("min_guests", sa.Integer(), nullable=True),
    )
    op.add_column(
        "properties",
        sa.Column("included_guests", sa.Integer(), nullable=True),
    )
    op.add_column(
        "properties",
        sa.Column("max_guests", sa.Integer(), nullable=True),
    )
    op.add_column(
        "properties",
        sa.Column("max_capacity", sa.Integer(), nullable=True),
    )

    # 5) Preserve hotel images by renaming table/column.
    op.rename_table("hotel_images", "property_images")
    op.alter_column(
        "property_images",
        "hotel_id",
        new_column_name="property_id",
    )
    op.execute(
        "ALTER INDEX ix_hotel_images_hotel_id "
        "RENAME TO ix_property_images_property_id"
    )

    # 6) Preserve hotel-user mappings by renaming table/column.
    op.rename_table("hotel_users", "property_users")
    op.alter_column(
        "property_users",
        "hotel_id",
        new_column_name="property_id",
    )
    op.execute(
        "ALTER INDEX ix_hotel_users_hotel_id "
        "RENAME TO ix_property_users_property_id"
    )
    op.execute(
        "ALTER INDEX ix_hotel_users_user_id "
        "RENAME TO ix_property_users_user_id"
    )
    op.execute(
        "ALTER TABLE property_users "
        "RENAME CONSTRAINT uq_hotel_user TO uq_property_user"
    )

    # 7) bookings.hotel_id -> bookings.property_id.
    # Renaming the referenced table above keeps the existing FK valid;
    # rename the column and index, then adjust room_type FK behavior.
    op.alter_column(
        "bookings",
        "hotel_id",
        new_column_name="property_id",
    )
    op.execute(
        "ALTER INDEX ix_bookings_hotel_id "
        "RENAME TO ix_bookings_property_id"
    )

    # Existing bookings need a value before guest_count becomes NOT NULL.
    op.add_column(
        "bookings",
        sa.Column("guest_count", sa.Integer(), nullable=True),
    )
    op.execute(
        """
        UPDATE bookings
        SET guest_count = GREATEST(
            COALESCE(adults, 0) + COALESCE(children, 0),
            1
        )
        """
    )
    op.alter_column("bookings", "guest_count", nullable=False)

    op.alter_column(
        "bookings",
        "room_type_id",
        existing_type=sa.UUID(),
        nullable=True,
    )
    op.alter_column(
        "bookings",
        "rooms",
        existing_type=sa.Integer(),
        nullable=True,
    )

    op.drop_constraint(
        "bookings_room_type_id_fkey",
        "bookings",
        type_="foreignkey",
    )
    op.create_foreign_key(
        "bookings_room_type_id_fkey",
        "bookings",
        "room_types",
        ["room_type_id"],
        ["id"],
        ondelete="SET NULL",
    )

    # 8) reviews.hotel_id -> reviews.property_id.
    op.alter_column(
        "reviews",
        "hotel_id",
        new_column_name="property_id",
    )
    op.execute(
        "ALTER INDEX ix_reviews_hotel_id "
        "RENAME TO ix_reviews_property_id"
    )

    # 9) room_types.hotel_id -> room_types.property_id.
    op.alter_column(
        "room_types",
        "hotel_id",
        new_column_name="property_id",
    )
    op.execute(
        "ALTER INDEX ix_room_types_hotel_id "
        "RENAME TO ix_room_types_property_id"
    )

    # 10) Create property add-ons.
    op.create_table(
        "addons",
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("property_id", sa.UUID(), nullable=False),
        sa.Column("name", sa.String(length=100), nullable=False),
        sa.Column("price", sa.Numeric(12, 2), nullable=False),
        sa.Column("per_person", sa.Boolean(), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.ForeignKeyConstraint(
            ["property_id"],
            ["properties.id"],
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint(
            "property_id",
            "name",
            name="uq_property_addon_name",
        ),
    )
    op.create_index(
        "ix_addons_property_id",
        "addons",
        ["property_id"],
        unique=False,
    )

    # 11) Create booking/add-on selections.
    op.create_table(
        "booking_addons",
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("booking_id", sa.UUID(), nullable=False),
        sa.Column("addon_id", sa.UUID(), nullable=False),
        sa.Column("quantity", sa.Integer(), nullable=False),
        sa.Column("unit_price", sa.Numeric(12, 2), nullable=False),
        sa.Column("total_price", sa.Numeric(12, 2), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.ForeignKeyConstraint(
            ["addon_id"],
            ["addons.id"],
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["booking_id"],
            ["bookings.id"],
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint(
            "booking_id",
            "addon_id",
            name="uq_booking_addon",
        ),
    )
    op.create_index(
        "ix_booking_addons_addon_id",
        "booking_addons",
        ["addon_id"],
        unique=False,
    )
    op.create_index(
        "ix_booking_addons_booking_id",
        "booking_addons",
        ["booking_id"],
        unique=False,
    )


def downgrade() -> None:
    raise RuntimeError(
        "Automatic downgrade is disabled for this data-preserving "
        "hotels-to-properties migration."
    )

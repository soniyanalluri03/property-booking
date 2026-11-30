"""add property date blocking

Revision ID: e1ccccf9f37b
Revises: 160df39c115c
Create Date: 2026-08-21 17:40:30.868884
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "e1ccccf9f37b"
down_revision: Union[str, None] = "160df39c115c"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "property_blocked_dates",
        sa.Column(
            "id",
            sa.UUID(),
            nullable=False
        ),
        sa.Column(
            "property_id",
            sa.UUID(),
            nullable=False
        ),
        sa.Column(
            "date",
            sa.Date(),
            nullable=False
        ),
        sa.Column(
            "reason",
            sa.String(length=255),
            nullable=True
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False
        ),
        sa.ForeignKeyConstraint(
            ["property_id"],
            ["properties.id"],
            ondelete="CASCADE"
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint(
            "property_id",
            "date",
            name="uq_property_blocked_date"
        )
    )

    op.create_index(
        op.f("ix_property_blocked_dates_date"),
        "property_blocked_dates",
        ["date"],
        unique=False
    )

    op.create_index(
        op.f("ix_property_blocked_dates_property_id"),
        "property_blocked_dates",
        ["property_id"],
        unique=False
    )

    # Add blocked_rooms safely for existing inventory rows
    op.add_column(
        "room_inventory",
        sa.Column(
            "blocked_rooms",
            sa.Integer(),
            nullable=False,
            server_default="0"
        )
    )

    # Remove database default after existing rows receive 0.
    # Future values are handled by the SQLAlchemy model default.
    op.alter_column(
        "room_inventory",
        "blocked_rooms",
        server_default=None
    )


def downgrade() -> None:
    op.drop_column(
        "room_inventory",
        "blocked_rooms"
    )

    op.drop_index(
        op.f("ix_property_blocked_dates_property_id"),
        table_name="property_blocked_dates"
    )

    op.drop_index(
        op.f("ix_property_blocked_dates_date"),
        table_name="property_blocked_dates"
    )

    op.drop_table(
        "property_blocked_dates"
    )
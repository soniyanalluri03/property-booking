"""add email verification

Revision ID: 160df39c115c
Revises: a396d0b41335
Create Date: 2026-08-17
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "160df39c115c"
down_revision: Union[str, None] = "a396d0b41335"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "email_verification_codes",
        sa.Column("id", sa.UUID(), nullable=False),
        sa.Column("user_id", sa.UUID(), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("code_hash", sa.String(length=255), nullable=False),
        sa.Column(
            "expires_at",
            sa.DateTime(timezone=True),
            nullable=False
        ),
        sa.Column(
            "used",
            sa.Boolean(),
            nullable=False
        ),
        sa.Column(
            "attempts",
            sa.Integer(),
            nullable=False
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.id"],
            ondelete="CASCADE"
        ),
        sa.PrimaryKeyConstraint("id")
    )

    op.create_index(
        op.f("ix_email_verification_codes_email"),
        "email_verification_codes",
        ["email"],
        unique=False
    )

    op.create_index(
        op.f("ix_email_verification_codes_user_id"),
        "email_verification_codes",
        ["user_id"],
        unique=False
    )

    # server_default=False fills the column for existing users.
    op.add_column(
        "users",
        sa.Column(
            "email_verified",
            sa.Boolean(),
            server_default=sa.false(),
            nullable=False
        )
    )

    # Remove the database default after existing rows are populated.
    op.alter_column(
        "users",
        "email_verified",
        server_default=None
    )


def downgrade() -> None:
    op.drop_column("users", "email_verified")

    op.drop_index(
        op.f("ix_email_verification_codes_user_id"),
        table_name="email_verification_codes"
    )

    op.drop_index(
        op.f("ix_email_verification_codes_email"),
        table_name="email_verification_codes"
    )

    op.drop_table("email_verification_codes")
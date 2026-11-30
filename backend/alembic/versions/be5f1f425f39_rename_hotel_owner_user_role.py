"""rename hotel owner user role

Revision ID: be5f1f425f39
Revises: b6d88ec043d9
Create Date: 2026-09-09 15:52:36.327195
"""

from typing import Sequence, Union

from alembic import op


revision: str = "be5f1f425f39"
down_revision: Union[str, None] = "b6d88ec043d9"

branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute(
        """
        ALTER TYPE user_role
        RENAME VALUE 'HOTEL_OWNER' TO 'PROPERTY_OWNER'
        """
    )


def downgrade() -> None:
    op.execute(
        """
        ALTER TYPE user_role
        RENAME VALUE 'PROPERTY_OWNER' TO 'HOTEL_OWNER'
        """
    )
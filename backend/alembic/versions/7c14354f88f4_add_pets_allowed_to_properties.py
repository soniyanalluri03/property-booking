"""add pets allowed to properties

Revision ID: 7c14354f88f4
Revises: 148939d3d5b1
Create Date: 2026-10-14 13:09:18.691411
"""

from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = '7c14354f88f4'
down_revision: Union[str, None] = '148939d3d5b1'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        'properties',
        sa.Column(
            'pets_allowed',
            sa.Boolean(),
            nullable=False,
            server_default=sa.false(),
        ),
    )
    op.alter_column(
        'properties',
        'pets_allowed',
        server_default=None,
    )


def downgrade() -> None:
    op.drop_column('properties', 'pets_allowed')
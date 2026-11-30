"""add extra bed fields to room types
Revision ID: 094a246445d5
Revises: 4a575a8a45e1
Create Date: 2026-10-05 18:31:14.864707
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = '094a246445d5'
down_revision: Union[str, None] = '4a575a8a45e1'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column('room_types', sa.Column('max_extra_beds', sa.Integer(), nullable=False, server_default=sa.text('0')))
    op.add_column('room_types', sa.Column('extra_bed_price', sa.Numeric(precision=12, scale=2), nullable=True))
    op.alter_column('room_types', 'max_extra_beds', server_default=None)


def downgrade() -> None:
    op.drop_column('room_types', 'extra_bed_price')
    op.drop_column('room_types', 'max_extra_beds')
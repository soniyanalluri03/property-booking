"""add extra bed availability to room types
Revision ID: 148939d3d5b1
Revises: 92c62868bcb1
Create Date: 2026-10-09 10:31:08.419477
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = '148939d3d5b1'
down_revision: Union[str, None] = '92c62868bcb1'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None
def upgrade() -> None:
    op.add_column('room_types', sa.Column('extra_bed_available', sa.Boolean(), nullable=False, server_default=sa.text('false')))
    op.alter_column('room_types', 'extra_bed_available', server_default=None)

def downgrade() -> None:
    op.drop_column('room_types', 'extra_bed_available')
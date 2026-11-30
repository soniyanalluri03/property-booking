
"""add booking soft delete

Revision ID: 6e43eb2d501f
Revises: 0f940b08fea5
"""

from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = '6e43eb2d501f'
down_revision: Union[str, None] = '0f940b08fea5'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        'bookings',
        sa.Column(
            'is_deleted',
            sa.Boolean(),
            server_default=sa.text('false'),
            nullable=False
        )
    )


def downgrade() -> None:
    op.drop_column('bookings', 'is_deleted')

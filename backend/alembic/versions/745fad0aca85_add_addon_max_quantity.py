"""add addon max quantity
Revision ID: 745fad0aca85
Revises: a6a5b2fea8f4
Create Date: 2026-08-29 15:56:19.475318
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = '745fad0aca85'
down_revision: Union[str, None] = 'a6a5b2fea8f4'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None
def upgrade() -> None:
    op.add_column(
        "addons",
        sa.Column(
            "max_quantity",
            sa.Integer(),
            nullable=False,
            server_default="1",
        ),
    )

    op.alter_column(
        "addons",
        "max_quantity",
        server_default=None,
    )


def downgrade() -> None:
    op.drop_column(
        "addons",
        "max_quantity",
    )# ### end Alembic commands ###

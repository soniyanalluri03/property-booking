"""add property created by
Revision ID: 3b7914968442
Revises: be5f1f425f39
Create Date: 2026-09-18 17:35:16.836578
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision: str = '3b7914968442'
down_revision: Union[str, None] = 'be5f1f425f39'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None
def upgrade() -> None:
    op.add_column(
        "properties",
        sa.Column(
            "created_by_id",
            postgresql.UUID(as_uuid=True),
            nullable=True,
        ),
    )

    op.create_index(
        "ix_properties_created_by_id",
        "properties",
        ["created_by_id"],
        unique=False,
    )

    op.create_foreign_key(
        "fk_properties_created_by_id_users",
        "properties",
        "users",
        ["created_by_id"],
        ["id"],
        ondelete="SET NULL",
    )
def downgrade() -> None:
    op.drop_constraint(
        "fk_properties_created_by_id_users",
        "properties",
        type_="foreignkey",
    )

    op.drop_index(
        "ix_properties_created_by_id",
        table_name="properties",
    )

    op.drop_column(
        "properties",
        "created_by_id",
    )
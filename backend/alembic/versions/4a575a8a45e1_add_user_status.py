from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


revision = "4a575a8a45e1"
down_revision = "3b7914968442"
branch_labels = None
depends_on = None


def upgrade():
    user_status = postgresql.ENUM(
        "PENDING",
        "APPROVED",
        "CONFIRMED",
        "REJECTED",
        name="user_status",
    )

    user_status.create(op.get_bind(), checkfirst=True)

    op.add_column(
        "users",
        sa.Column(
            "status",
            user_status,
            nullable=False,
            server_default="PENDING",
        ),
    )

    op.alter_column("users", "status", server_default=None)


def downgrade():
    op.drop_column("users", "status")

    user_status = postgresql.ENUM(
        "PENDING",
        "APPROVED",
        "CONFIRMED",
        "REJECTED",
        name="user_status",
    )
    user_status.drop(op.get_bind(), checkfirst=True)
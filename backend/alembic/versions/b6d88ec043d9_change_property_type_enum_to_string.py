"""change property type enum to string

Revision ID: b6d88ec043d9
Revises: 745fad0aca85
"""

from typing import Sequence, Union

from alembic import op


# revision identifiers, used by Alembic.
revision: str = "b6d88ec043d9"
down_revision: Union[str, Sequence[str], None] = "745fad0aca85"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """
    Convert properties.property_type
    from the old PostgreSQL enum
    to VARCHAR(50).

    Property Type values will now come
    dynamically from PropertyTypeMaster.
    """

    op.execute(
        """
        ALTER TABLE properties
        ALTER COLUMN property_type
        TYPE VARCHAR(50)
        USING property_type::text
        """
    )


def downgrade() -> None:
    """
    Convert the VARCHAR column back
    to the previous PostgreSQL enum.

    This rollback only supports the
    original property type values.
    """

    op.execute(
        """
        DO $$
        BEGIN
            IF NOT EXISTS (
                SELECT 1
                FROM pg_type
                WHERE typname = 'property_type'
            ) THEN
                CREATE TYPE property_type AS ENUM (
                    'RESORT',
                    'FARMHOUSE',
                    'FUNCTION_HALL'
                );
            END IF;
        END
        $$;
        """
    )

    op.execute(
        """
        ALTER TABLE properties
        ALTER COLUMN property_type
        TYPE property_type
        USING property_type::text::property_type
        """
    )
"""Add configurable endpoint headers and query parameters.

Revision ID: 0002_endpoint_request_params
Revises: 0001_initial
Create Date: 2027-01-01
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "0002_endpoint_request_params"
down_revision: Union[str, None] = "0001_initial"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "endpoints",
        sa.Column("headers", sa.JSON(), nullable=True),
    )
    op.add_column(
        "endpoints",
        sa.Column("query_params", sa.JSON(), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("endpoints", "query_params")
    op.drop_column("endpoints", "headers")

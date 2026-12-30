from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.endpoints.models import Endpoint


async def get_user_endpoint(
    db: AsyncSession, endpoint_id: UUID, user_id: UUID
) -> Endpoint | None:
    return await db.scalar(
        select(Endpoint).where(Endpoint.id == endpoint_id, Endpoint.user_id == user_id)
    )
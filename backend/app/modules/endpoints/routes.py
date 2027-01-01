from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session
from app.modules.auth.models import User
from app.modules.auth.routes import get_current_user
from app.modules.endpoints.models import Endpoint
from app.modules.endpoints.repository import get_user_endpoint
from app.modules.endpoints.schemas import EndpointCreate, EndpointRead, EndpointUpdate


router = APIRouter(prefix="/endpoints", tags=["endpoints"])
DatabaseSession = Annotated[AsyncSession, Depends(get_session)]
CurrentUser = Annotated[User, Depends(get_current_user)]


@router.post("", response_model=EndpointRead, status_code=status.HTTP_201_CREATED)
async def create_endpoint(payload: EndpointCreate, db: DatabaseSession, current_user: CurrentUser) -> Endpoint:
    endpoint = Endpoint(
        user_id=current_user.id,
        name=payload.name,
        url=str(payload.url),
        method=payload.method.value,
        check_interval=payload.check_interval,
        timeout=payload.timeout,
        expected_status_codes=payload.expected_status_codes,
        headers=payload.headers,
        query_params=payload.query_params,
    )
    db.add(endpoint)
    await db.commit()
    await db.refresh(endpoint)
    return endpoint


@router.get("", response_model=list[EndpointRead])
async def list_endpoints(db: DatabaseSession, current_user: CurrentUser) -> list[Endpoint]:
    result = await db.scalars(
        select(Endpoint).where(Endpoint.user_id == current_user.id).order_by(Endpoint.created_at)
    )
    return list(result)


@router.get("/{endpoint_id}", response_model=EndpointRead)
async def read_endpoint(
    endpoint_id: UUID, db: DatabaseSession, current_user: CurrentUser
) -> Endpoint:
    endpoint = await get_user_endpoint(db, endpoint_id, current_user.id)
    if endpoint is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Endpoint not found")
    return endpoint


@router.patch("/{endpoint_id}", response_model=EndpointRead)
async def update_endpoint(
    endpoint_id: UUID,
    payload: EndpointUpdate,
    db: DatabaseSession,
    current_user: CurrentUser,
) -> Endpoint:
    endpoint = await get_user_endpoint(db, endpoint_id, current_user.id)
    if endpoint is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Endpoint not found")

    for field, value in payload.model_dump(exclude_unset=True).items():
        if field == "url" and value is not None:
            value = str(value)
        elif field == "method" and value is not None:
            value = value.value
        setattr(endpoint, field, value)

    await db.commit()
    await db.refresh(endpoint)
    return endpoint
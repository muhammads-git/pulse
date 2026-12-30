import hmac
from datetime import datetime, timedelta, timezone
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.database import get_session
from app.modules.auth.models import Session as AuthSession
from app.modules.auth.models import User
from app.modules.auth.schemas import LoginRequest, RegisterRequest, UserRead
from app.modules.auth.service import (
    create_session_token,
    hash_password,
    hash_session_token,
    verify_password,
)


router = APIRouter(prefix="/auth", tags=["auth"])
SESSION_COOKIE = "pulse_session"
CSRF_COOKIE = "pulse_csrf"
CSRF_HEADER = "X-CSRF-Token"
_UNAUTHORIZED = "Invalid or expired session"
_INVALID_CREDENTIALS = "Invalid email or password"

DatabaseSession = Annotated[AsyncSession, Depends(get_session)]


def require_csrf(request: Request) -> None:
    cookie_token = request.cookies.get(CSRF_COOKIE)
    header_token = request.headers.get(CSRF_HEADER)
    if (
        not cookie_token
        or not header_token
        or not cookie_token.isascii()
        or not header_token.isascii()
        or not hmac.compare_digest(cookie_token, header_token)
    ):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="CSRF validation failed")


@router.get("/csrf")
async def issue_csrf_token(response: Response) -> dict[str, str]:
    token = create_session_token()
    response.set_cookie(
        key=CSRF_COOKIE,
        value=token,
        max_age=settings.session_ttl_seconds,
        httponly=False,
        secure=settings.session_cookie_secure,
        samesite="lax",
        path="/",
    )
    return {"csrf_token": token}


@router.post("/register", response_model=UserRead, status_code=status.HTTP_201_CREATED)
async def register(
    payload: RegisterRequest,
    db: DatabaseSession,
    _csrf: Annotated[None, Depends(require_csrf)],
) -> User:
    email = str(payload.email).strip().lower()
    existing_user = await db.scalar(select(User).where(User.email == email))
    if existing_user is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email is already registered")

    user = User(email=email, hashed_password=hash_password(payload.password))
    db.add(user)
    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail="Email is already registered"
        ) from None
    await db.refresh(user)
    return user


@router.post("/login", response_model=UserRead)
async def login(
    payload: LoginRequest,
    response: Response,
    db: DatabaseSession,
    _csrf: Annotated[None, Depends(require_csrf)],
) -> User:
    email = str(payload.email).strip().lower()
    user = await db.scalar(select(User).where(User.email == email))
    password_matches = verify_password(
        payload.password, user.hashed_password if user is not None else None
    )
    if (
        user is None
        or not user.is_active
        or not password_matches
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=_INVALID_CREDENTIALS,
            headers={"WWW-Authenticate": "Cookie"},
        )

    token = create_session_token()  # token
    expires_at = datetime.now(timezone.utc) + timedelta(seconds=settings.session_ttl_seconds)
    db.add(
        AuthSession(
            user_id=user.id,
            token_hash=hash_session_token(token),
            expires_at=expires_at,
        )
    )
    await db.commit()
    response.set_cookie(
        key=SESSION_COOKIE,
        value=token,
        max_age=settings.session_ttl_seconds,
        expires=expires_at,
        httponly=True,
        secure=settings.session_cookie_secure,
        samesite="lax",
        path="/",
    )
    return user


async def get_current_session(
    request: Request,
    db: DatabaseSession,
) -> AuthSession:
    token = request.cookies.get(SESSION_COOKIE)
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=_UNAUTHORIZED)
    if request.method not in {"GET", "HEAD", "OPTIONS"}:
        require_csrf(request)

    auth_session = await db.scalar(
        select(AuthSession).where(AuthSession.token_hash == hash_session_token(token))
    )
    if auth_session is None or auth_session.revoked_at is not None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=_UNAUTHORIZED)

    expires_at = auth_session.expires_at
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at <= datetime.now(timezone.utc):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=_UNAUTHORIZED)

    auth_session.last_used_at = datetime.now(timezone.utc)
    await db.commit()
    return auth_session


async def get_current_user(
    db: DatabaseSession,
    auth_session: Annotated[AuthSession, Depends(get_current_session)],
) -> User:
    user = await db.get(User, auth_session.user_id)
    if user is None or not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=_UNAUTHORIZED)
    return user


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(
    response: Response,
    db: DatabaseSession,
    auth_session: Annotated[AuthSession, Depends(get_current_session)],
    _user: Annotated[User, Depends(get_current_user)],
) -> None:
    auth_session.revoked_at = datetime.now(timezone.utc)
    await db.commit()
    response.delete_cookie(
        key=SESSION_COOKIE,
        secure=settings.session_cookie_secure,
        httponly=True,
        samesite="lax",
        path="/",
    )
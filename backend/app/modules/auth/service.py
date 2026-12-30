import hashlib
import secrets

from pwdlib import PasswordHash


_password_hash = PasswordHash.recommended()
_dummy_password_hash = _password_hash.hash("not-a-real-user-password")


def hash_password(password: str) -> str:
    return _password_hash.hash(password)


def verify_password(password: str, hashed_password: str | None) -> bool:
    if hashed_password is None:
        _password_hash.verify(password, _dummy_password_hash)
        return False
    return _password_hash.verify(password, hashed_password)


def create_session_token() -> str:
    return secrets.token_urlsafe(32)


def hash_session_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()
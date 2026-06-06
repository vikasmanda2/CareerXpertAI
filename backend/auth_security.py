import os
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional

from jose import JWTError, jwt
from passlib.context import CryptContext


# `passlib==1.7.4` + `bcrypt>=5` is an incompatible combination.
# Use pbkdf2_sha256 to avoid bcrypt backend issues and support long passwords.
pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return pwd_context.verify(plain_password, hashed_password)
    except Exception:
        return False


def _jwt_secret() -> str:
    secret = os.getenv("JWT_SECRET_KEY")
    if not secret:
        raise RuntimeError("JWT_SECRET_KEY is not set")
    return secret


def create_access_token(payload: Dict[str, Any], expires_minutes: int = 60) -> str:
    now = datetime.now(timezone.utc)
    exp = now + timedelta(minutes=expires_minutes)

    to_encode = dict(payload)
    to_encode.update({"iat": int(now.timestamp()), "exp": int(exp.timestamp())})

    return jwt.encode(
        to_encode,
        _jwt_secret(),
        algorithm=os.getenv("JWT_ALGORITHM", "HS256"),
    )


def decode_token(token: str) -> Dict[str, Any]:
    try:
        return jwt.decode(
            token,
            _jwt_secret(),
            algorithms=[os.getenv("JWT_ALGORITHM", "HS256")],
        )
    except JWTError as e:
        raise ValueError("Invalid token") from e

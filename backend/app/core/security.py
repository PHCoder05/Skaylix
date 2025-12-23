"""
Security utilities for JWT and password handling
"""
from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
from .config import settings

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash"""
    # Truncate to 72 bytes (bcrypt limitation)
    # Pass bytes directly to bcrypt
    password_bytes = plain_password.encode('utf-8')[:72]
    return pwd_context.verify(password_bytes, hashed_password)


def get_password_hash(password: str) -> str:
    """Hash a password"""
    # Bcrypt has a maximum password length of 72 bytes
    # Pass bytes directly to bcrypt to avoid ValueError
    password_bytes = password.encode('utf-8')[:72]
    return pwd_context.hash(password_bytes)


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """Create JWT access token"""
    to_encode = data.copy()
    
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.access_token_expire_minutes)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(
        to_encode, 
        settings.jwt_secret, 
        algorithm=settings.jwt_algorithm
    )
    return encoded_jwt


def decode_access_token(token: str) -> Optional[dict]:
    """Decode and validate JWT token"""
    try:
        payload = jwt.decode(
            token, 
            settings.jwt_secret, 
            algorithms=[settings.jwt_algorithm]
        )
        return payload
    except JWTError:
        return None


def create_reset_token(email: str, user_id: str) -> str:
    """
    Create password reset token
    Token contains user_id, email, and issued timestamp
    """
    data = {
        "sub": user_id,
        "email": email,
        "type": "password_reset",
        "iat": datetime.utcnow()
    }
    expires_delta = timedelta(minutes=30)  # 30 minutes expiration
    return create_access_token(data, expires_delta)


def verify_reset_token(token: str) -> Optional[dict]:
    """
    Verify password reset token
    Returns decoded token data if valid, None otherwise
    """
    payload = decode_access_token(token)
    if not payload:
        return None
    
    # Verify it's a password reset token
    if payload.get("type") != "password_reset":
        return None
    
    return payload


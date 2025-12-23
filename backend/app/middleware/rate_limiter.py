"""
Rate limiting middleware for authentication endpoints
"""
from fastapi import Request, HTTPException, status
from datetime import datetime, timedelta
from typing import Dict, Tuple
import asyncio


class RateLimiter:
    """
    Simple in-memory rate limiter using sliding window algorithm.
    For production, consider using Redis for distributed rate limiting.
    """
    
    def __init__(self):
        # Store: {key: [(timestamp, count), ...]}
        self._store: Dict[str, list] = {}
        self._lock = asyncio.Lock()
    
    async def _cleanup_old_entries(self, key: str, window_seconds: int):
        """Remove entries older than the time window"""
        cutoff_time = datetime.utcnow() - timedelta(seconds=window_seconds)
        if key in self._store:
            self._store[key] = [
                (ts, count) for ts, count in self._store[key] 
                if ts > cutoff_time
            ]
            if not self._store[key]:
                del self._store[key]
    
    async def is_allowed(
        self, 
        key: str, 
        max_requests: int, 
        window_seconds: int
    ) -> Tuple[bool, int]:
        """
        Check if request is allowed under rate limit.
        
        Args:
            key: Unique identifier (e.g., IP address or user ID)
            max_requests: Maximum number of requests allowed
            window_seconds: Time window in seconds
        
        Returns:
            Tuple[bool, int]: (is_allowed, remaining_requests)
        """
        async with self._lock:
            # Cleanup old entries
            await self._cleanup_old_entries(key, window_seconds)
            
            # Count current requests
            current_count = sum(count for _, count in self._store.get(key, []))
            
            if current_count >= max_requests:
                return False, 0
            
            # Add new request
            now = datetime.utcnow()
            if key not in self._store:
                self._store[key] = []
            self._store[key].append((now, 1))
            
            remaining = max_requests - current_count - 1
            return True, remaining
    
    async def reset(self, key: str):
        """Reset rate limit for a specific key"""
        async with self._lock:
            if key in self._store:
                del self._store[key]


# Global rate limiter instance
rate_limiter = RateLimiter()


async def check_rate_limit(
    request: Request,
    identifier: str,
    max_requests: int,
    window_seconds: int,
    error_message: str = "Too many requests. Please try again later."
):
    """
    Rate limit checker to be used in route dependencies.
    
    Args:
        request: FastAPI request object
        identifier: Unique identifier for rate limiting
        max_requests: Maximum allowed requests
        window_seconds: Time window in seconds
        error_message: Custom error message
    """
    allowed, remaining = await rate_limiter.is_allowed(
        identifier, 
        max_requests, 
        window_seconds
    )
    
    if not allowed:
        retry_after = window_seconds
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=error_message,
            headers={"Retry-After": str(retry_after)}
        )
    
    # Add rate limit headers to response
    request.state.rate_limit_remaining = remaining
    request.state.rate_limit_limit = max_requests


def get_client_ip(request: Request) -> str:
    """Extract client IP address from request"""
    # Check for forwarded headers (if behind proxy)
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        return forwarded.split(",")[0].strip()
    
    real_ip = request.headers.get("X-Real-IP")
    if real_ip:
        return real_ip
    
    # Fallback to direct client
    if request.client:
        return request.client.host
    
    return "unknown"

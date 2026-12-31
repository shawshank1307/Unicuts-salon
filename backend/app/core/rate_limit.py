from collections import defaultdict, deque
from collections.abc import Callable
from threading import Lock
import time

from fastapi import HTTPException, Request, status

from app.core.config import settings

_BUCKETS: dict[str, deque[float]] = defaultdict(deque)
_LOCK = Lock()


def clear_rate_limits() -> None:
    """Clear all in-memory rate limit buckets (intended for tests)."""
    with _LOCK:
        _BUCKETS.clear()


def _client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        first = forwarded.split(",")[0].strip()
        if first:
            return first
    if request.client and request.client.host:
        return request.client.host
    return "unknown"


def rate_limit(
    max_requests: int,
    window_seconds: int,
    scope: str,
) -> Callable[[Request], None]:
    """Return a FastAPI dependency enforcing a per-IP sliding-window rate limit."""

    def _dependency(request: Request) -> None:
        if not settings.RATE_LIMIT_ENABLED:
            return

        now = time.monotonic()
        cutoff = now - window_seconds
        key = f"{scope}:{_client_ip(request)}"

        with _LOCK:
            bucket = _BUCKETS[key]
            while bucket and bucket[0] <= cutoff:
                bucket.popleft()
            if len(bucket) >= max_requests:
                retry_after = max(1, int(window_seconds - (now - bucket[0])))
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail="Too many requests. Please try again shortly.",
                    headers={"Retry-After": str(retry_after)},
                )
            bucket.append(now)

    return _dependency

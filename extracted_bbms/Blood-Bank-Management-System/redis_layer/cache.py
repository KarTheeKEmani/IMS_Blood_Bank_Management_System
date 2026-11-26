
import json
from .redis_config import redis_client

DEFAULT_TTL = 300  # 5 minutes


def cache_stock(key, data, ttl=DEFAULT_TTL):
    """Store blood stock information in Redis."""
    try:
        redis_client.setex(
            f"blood_stock:{key}",
            ttl,
            json.dumps(data)
        )
        return True
    except Exception as error:
        print(f"Stock cache error: {error}")
        return False


def get_cached_stock(key):
    """Retrieve cached blood stock information."""
    try:
        data = redis_client.get(f"blood_stock:{key}")
        return json.loads(data) if data else None
    except Exception as error:
        print(f"Stock retrieval error: {error}")
        return None


def invalidate_stock_cache(key=None):
    """Remove cached stock after database changes."""
    try:
        if key:
            redis_client.delete(f"blood_stock:{key}")
        else:
            keys = redis_client.scan_iter("blood_stock:*")
            keys = list(keys)
            if keys:
                redis_client.delete(*keys)
        return True
    except Exception as error:
        print(f"Cache invalidation error: {error}")
        return False

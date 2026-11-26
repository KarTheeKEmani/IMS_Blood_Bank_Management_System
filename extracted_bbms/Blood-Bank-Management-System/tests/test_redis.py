import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT_ROOT))
from redis_layer.redis_config import redis_client
from redis_layer.cache import (
    cache_stock,
    get_cached_stock,
    invalidate_stock_cache
)

def test_redis_cache():
    test_data = [{"blood_group": "O+", "available_units": 10}]

    # Store test data
    assert cache_stock("test", test_data)
    print("1. Cache storage: PASSED")

    # Retrieve test data
    result = get_cached_stock("test")
    assert result == test_data
    print("2. Cache retrieval: PASSED")

    # Invalidate test data
    assert invalidate_stock_cache("test")
    print("3. Cache invalidation: PASSED")

    # Confirm deletion
    assert get_cached_stock("test") is None
    print("4. Cache deletion verification: PASSED")


if __name__ == "__main__":
    test_redis_cache()

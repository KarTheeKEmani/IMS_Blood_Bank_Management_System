
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT_ROOT))

from postgresql.connection import connect_postgresql
from redis_layer.redis_config import check_redis_connection
from redis_layer.cache import (
    cache_stock,
    get_cached_stock,
    invalidate_stock_cache
)
from neo4j_layer.neo4j_config import (
    connect_neo4j,
    close_neo4j,
    NEO4J_DATABASE
)


def test_postgresql():
    print("\n1. Testing PostgreSQL...")
    conn = connect_postgresql()

    try:
        with conn.cursor() as cur:
            cur.execute("SELECT current_database();")
            database = cur.fetchone()[0]

        print(f"   PostgreSQL PASSED: {database}")
        return True
    finally:
        conn.close()


def test_redis():
    print("\n2. Testing Redis...")

    if not check_redis_connection():
        raise RuntimeError("Redis connection failed")

    test_key = "integration_test"
    test_data = {"blood_group": "O+", "units": 5}

    try:
        assert cache_stock(test_key, test_data)
        assert get_cached_stock(test_key) == test_data

        print("   Redis storage and retrieval PASSED")

        assert invalidate_stock_cache(test_key)
        assert get_cached_stock(test_key) is None

        print("   Redis invalidation PASSED")
        return True

    finally:
        invalidate_stock_cache(test_key)


def test_neo4j():
    print("\n3. Testing Neo4j...")
    driver = connect_neo4j()

    try:
        with driver.session(database=NEO4J_DATABASE) as session:
            result = session.run("""
                MATCH (n)
                RETURN count(n) AS total_nodes
            """)

            total_nodes = result.single()["total_nodes"]

        print(f"   Neo4j PASSED: {total_nodes} nodes found")
        return True

    finally:
        close_neo4j()


def test_graph_queries():
    print("\n4. Testing Neo4j graph queries...")

    from neo4j_layer.graph_queries import (
        get_hospital_requests,
        get_requested_blood_groups
    )

    requests = get_hospital_requests()
    blood_groups = get_requested_blood_groups()

    print(f"   Hospital requests found: {len(requests)}")
    print(f"   Requested blood group records: {len(blood_groups)}")
    print("   Graph queries PASSED")

    return True


if __name__ == "__main__":

    tests = [
        test_postgresql,
        test_redis,
        test_neo4j,
        test_graph_queries
    ]

    passed = 0

    for test in tests:
        try:
            test()
            passed += 1
        except Exception as error:
            print(f"   FAILED: {error}")

    print("\n================================")
    print(f"INTEGRATION RESULT: {passed}/{len(tests)} PASSED")
    print("================================")


from postgresql.connection import connect_postgresql
from redis_layer.cache import invalidate_stock_cache


def allocate_blood_request(request_id, allocated_by=None):
    conn = connect_postgresql()
    newly_allocated = 0

    try:
        with conn.cursor() as cur:

            # Lock request before checking existing allocations
            cur.execute(
                """
                SELECT request_id
                FROM blood_requests
                WHERE request_id = %s
                FOR UPDATE;
                """,
                (request_id,)
            )

            if cur.fetchone() is None:
                raise ValueError(f"Request {request_id} does not exist.")

            # Count allocations before processing
            cur.execute(
                """
                SELECT COUNT(*)
                FROM allocations a
                JOIN blood_request_items bri
                  ON a.request_item_id = bri.request_item_id
                WHERE bri.request_id = %s;
                """,
                (request_id,)
            )

            before_count = cur.fetchone()[0]

            # Execute PostgreSQL allocation function
            cur.execute(
                """
                SELECT *
                FROM allocate_blood_request(%s, %s);
                """,
                (request_id, allocated_by)
            )

            result = cur.fetchone()

            if result is None:
                raise RuntimeError("Allocation function returned no result.")

            # Count allocations after processing
            cur.execute(
                """
                SELECT COUNT(*)
                FROM allocations a
                JOIN blood_request_items bri
                  ON a.request_item_id = bri.request_item_id
                WHERE bri.request_id = %s;
                """,
                (request_id,)
            )

            after_count = cur.fetchone()[0]
            newly_allocated = after_count - before_count

        conn.commit()

    except Exception:
        conn.rollback()
        raise

    finally:
        conn.close()

    # Invalidate Redis only when new units were allocated
    cache_cleared = (
        invalidate_stock_cache()
        if newly_allocated > 0
        else False
    )

    return {
        "request_id": result[0],
        "allocated_units": result[1],
        "required_units": result[2],
        "request_status": result[3],
        "availability_status": result[4],
        "newly_allocated_units": newly_allocated,
        "cache_invalidated": cache_cleared
    }


if __name__ == "__main__":
    print("Allocation service is ready.")

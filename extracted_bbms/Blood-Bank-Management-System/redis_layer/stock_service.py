
from postgresql.connection import connect_postgresql
from .cache import cache_stock, get_cached_stock

CACHE_KEY = "summary"


def get_blood_stock():
    # Check Redis first
    cached_data = get_cached_stock(CACHE_KEY)

    if cached_data is not None:
        print("Blood stock loaded from Redis cache!")
        return cached_data

    print("Cache miss. Fetching blood stock from PostgreSQL...")

    conn = connect_postgresql()

    try:
        with conn.cursor() as cur:
            cur.execute("""
                SELECT
                    bg.group_name,
                    bu.component,
                    COUNT(bu.unit_id) AS available_units
                FROM blood_units bu
                JOIN blood_groups bg
                    ON bu.blood_group_id = bg.blood_group_id
                WHERE bu.status = 'AVAILABLE'
                  AND bu.expiry_date > CURRENT_DATE
                GROUP BY bg.group_name, bu.component
                ORDER BY bg.group_name, bu.component;
            """)

            rows = cur.fetchall()

        stock = [
            {
                "blood_group": row[0],
                "component": row[1],
                "available_units": row[2]
            }
            for row in rows
        ]

        cache_stock(CACHE_KEY, stock)

        print("Blood stock cached in Redis!")
        return stock

    finally:
        conn.close()


if __name__ == "__main__":
    print(get_blood_stock())

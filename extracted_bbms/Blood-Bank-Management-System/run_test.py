import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(PROJECT_ROOT))

from postgresql.connection import connect_postgresql

EXPECTED_TABLES = [
    "users",
    "donors",
    "hospitals",
    "blood_groups",
    "donations",
    "blood_units",
    "donor_screenings",
    "blood_requests",
    "blood_request_items",
    "allocations",
    "audit_logs",
    "donor_contact_requests"
]

EXPECTED_FUNCTIONS = [
    "allocate_blood_request",
    "process_pending_blood_requests"
]

def main():
    conn = connect_postgresql()
    with conn.cursor() as cur:
        cur.execute("""
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = 'public'
              AND table_type = 'BASE TABLE';
        """)
        existing_tables = {row[0] for row in cur.fetchall()}
        missing = set(EXPECTED_TABLES) - existing_tables
        print("\n--- PostgreSQL Tables ---")
        print(f"Tables found: {len(existing_tables)}")
        for t in EXPECTED_TABLES:
            status = "PASSED" if t in existing_tables else "MISSING"
            print(f"{t}: {status}")
        assert not missing, f"Missing: {missing}"

        cur.execute("""
            SELECT routine_name
            FROM information_schema.routines
            WHERE routine_schema = 'public'
              AND routine_type = 'FUNCTION';
        """)
        existing_funcs = {row[0] for row in cur.fetchall()}
        print("\n--- Transaction Functions ---")
        for f in EXPECTED_FUNCTIONS:
            assert f in existing_funcs, f"Missing {f}"
            print(f"{f}: PASSED")

        cur.execute("SELECT to_regclass('public.audit_log_details');")
        audit_view = cur.fetchone()[0]
        assert audit_view is not None, "Audit view is missing"
        print("\nAudit view: PASSED")
        print("\nDATABASE STRUCTURE TEST PASSED!")
    conn.close()

if __name__ == "__main__":
    main()

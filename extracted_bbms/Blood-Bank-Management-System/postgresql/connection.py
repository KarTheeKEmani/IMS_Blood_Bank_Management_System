
import os
from pathlib import Path
from dotenv import load_dotenv

# Load project .env
PROJECT_ROOT = Path(__file__).resolve().parents[1]
load_dotenv(PROJECT_ROOT / ".env", override=True)

# Configure PostgreSQL DLL path before importing psycopg if installed
PG_BIN = r"C:\Program Files\PostgreSQL\18\bin"
if os.path.isdir(PG_BIN):
    os.environ["PATH"] = PG_BIN + os.pathsep + os.environ.get("PATH", "")
    os.environ["PSYCOPG_IMPL"] = "python"
    dll_directory = os.add_dll_directory(PG_BIN)

import psycopg


def connect_postgresql():
    connection = psycopg.connect(
        host=os.getenv("PG_HOST", "127.0.0.1"),
        port=os.getenv("PG_PORT", "5432"),
        dbname=os.getenv("PG_DATABASE", "blood_bank_db"),
        user=os.getenv("PG_USER", "postgres"),
        password=os.getenv("PG_PASSWORD")
    )

    print("PostgreSQL connection successful!")
    return connection


if __name__ == "__main__":
    try:
        with connect_postgresql() as conn:
            with conn.cursor() as cursor:
                cursor.execute("SELECT current_database(), current_user;")
                print("Database details:", cursor.fetchone())

    except Exception as error:
        print("PostgreSQL connection failed:", error)

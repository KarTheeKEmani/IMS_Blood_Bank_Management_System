
import os
from pathlib import Path
from dotenv import load_dotenv
from neo4j import GraphDatabase

# Always load the .env file from the project root
PROJECT_ROOT = Path(__file__).resolve().parents[1]
ENV_FILE = PROJECT_ROOT / ".env"

load_dotenv(ENV_FILE, override=True)

NEO4J_URI = os.getenv("NEO4J_URI", "bolt://localhost:7687")
NEO4J_USERNAME = os.getenv("NEO4J_USERNAME", "neo4j")
NEO4J_PASSWORD = os.getenv("NEO4J_PASSWORD")
NEO4J_DATABASE = os.getenv("NEO4J_DATABASE", "neo4j")

driver = None


def connect_neo4j():
    global driver

    if not NEO4J_PASSWORD:
        raise ValueError(
            f"NEO4J_PASSWORD is missing or empty in {ENV_FILE}"
        )

    driver = GraphDatabase.driver(
        NEO4J_URI,
        auth=(NEO4J_USERNAME, NEO4J_PASSWORD)
    )

    driver.verify_connectivity()
    return driver


def close_neo4j():
    global driver

    if driver:
        driver.close()
        driver = None

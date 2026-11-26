
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT_ROOT))

from neo4j_layer.neo4j_config import (
    connect_neo4j,
    close_neo4j,
    NEO4J_DATABASE
)


def test_neo4j_connection():
    try:
        driver = connect_neo4j()

        with driver.session(database=NEO4J_DATABASE) as session:
            result = session.run(
                "RETURN 'Blood Bank Python Connection Successful!' AS message"
            )
            print(result.single()["message"])

        print("Neo4j connection test PASSED!")

    except Exception as error:
        print("Neo4j connection test FAILED:", error)

    finally:
        close_neo4j()


if __name__ == "__main__":
    test_neo4j_connection()

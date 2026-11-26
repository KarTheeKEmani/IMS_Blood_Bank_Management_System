import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT_ROOT))
from psycopg.rows import dict_row

from postgresql.connection import connect_postgresql
from neo4j_layer.neo4j_config import (
    connect_neo4j,
    close_neo4j,
    NEO4J_DATABASE
)


# ---------------- PostgreSQL DATA ----------------

def fetch_postgresql_data():
    pg_conn = connect_postgresql()

    try:
        with pg_conn.cursor(row_factory=dict_row) as cursor:

            # 1. Donors and blood groups
            cursor.execute("""
                SELECT
                    d.donor_id,
                    d.blood_group_id,
                    bg.group_name,
                    d.eligibility_status,
                    d.last_donation_date
                FROM donors d
                JOIN blood_groups bg
                    ON d.blood_group_id = bg.blood_group_id;
            """)
            donors = cursor.fetchall()

            # 2. Hospitals and blood requests
            cursor.execute("""
                SELECT
                    br.request_id,
                    br.hospital_id,
                    h.name AS hospital_name,
                    h.latitude,
                    h.longitude,
                    br.priority,
                    br.request_status,
                    br.availability_status,
                    br.request_date
                FROM blood_requests br
                JOIN hospitals h
                    ON br.hospital_id = h.hospital_id;
            """)
            requests = cursor.fetchall()

            # 3. Request items and required blood groups
            cursor.execute("""
                SELECT
                    bri.request_item_id,
                    bri.request_id,
                    bri.blood_group_id,
                    bg.group_name,
                    bri.component,
                    bri.quantity_required
                FROM blood_request_items bri
                JOIN blood_groups bg
                    ON bri.blood_group_id = bg.blood_group_id;
            """)
            request_items = cursor.fetchall()

        return donors, requests, request_items

    finally:
        pg_conn.close()


# ---------------- NEO4J SYNCHRONIZATION ----------------

def sync_to_neo4j(donors, requests, request_items):

    driver = connect_neo4j()

    try:
        with driver.session(database=NEO4J_DATABASE) as session:

            def sync_transaction(tx):

                # 1. Sync donors and blood groups
                tx.run("""
                    UNWIND $donors AS row

                    MERGE (d:Donor {donor_id: row.donor_id})
                    SET d.eligibility_status = row.eligibility_status,
                        d.last_donation_date = row.last_donation_date

                    MERGE (bg:BloodGroup {
                        blood_group_id: row.blood_group_id
                    })
                    SET bg.group_name = row.group_name

                    WITH d, bg
                    OPTIONAL MATCH (d)-[old:HAS_BLOOD_GROUP]->()
                    DELETE old

                    MERGE (d)-[:HAS_BLOOD_GROUP]->(bg)
                """, donors=donors).consume()

                # 2. Sync hospitals and blood requests
                tx.run("""
                    UNWIND $requests AS row

                    MERGE (h:Hospital {
                        hospital_id: row.hospital_id
                    })
                    SET h.name = row.hospital_name,
                        h.latitude = row.latitude,
                        h.longitude = row.longitude

                    MERGE (r:BloodRequest {
                        request_id: row.request_id
                    })
                    SET r.priority = row.priority,
                        r.request_status = row.request_status,
                        r.availability_status = row.availability_status,
                        r.request_date = row.request_date

                    WITH h, r
                    OPTIONAL MATCH (h)-[old:PLACED]->(r)
                    DELETE old

                    MERGE (h)-[:PLACED]->(r)
                """, requests=requests).consume()

                # 3. Sync requested blood groups
                tx.run("""
                    UNWIND $request_items AS row

                    MATCH (r:BloodRequest {
                        request_id: row.request_id
                    })

                    MERGE (bg:BloodGroup {
                        blood_group_id: row.blood_group_id
                    })
                    SET bg.group_name = row.group_name

                    MERGE (r)-[rel:NEEDS_BLOOD_GROUP {
                        request_item_id: row.request_item_id
                    }]->(bg)

                    SET rel.component = row.component,
                        rel.quantity_required = row.quantity_required
                """, request_items=request_items).consume()

            session.execute_write(sync_transaction)

        print("\nNeo4j synchronization completed!")

        print("Donors synced:", len(donors))
        print("Hospital requests synced:", len(requests))
        print("Request items synced:", len(request_items))

    finally:
        close_neo4j()


# ---------------- MAIN ----------------

if __name__ == "__main__":

    try:
        print("Fetching data from PostgreSQL...")

        donors, requests, request_items = fetch_postgresql_data()

        print("PostgreSQL data fetched successfully.")

        print("\nStarting Neo4j synchronization...")

        sync_to_neo4j(donors, requests, request_items)

    except Exception as error:
        print("\nSynchronization failed:", error)

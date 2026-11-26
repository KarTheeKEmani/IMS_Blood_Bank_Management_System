
from neo4j_layer.neo4j_config import (
    connect_neo4j,
    close_neo4j,
    NEO4J_DATABASE
)


def find_eligible_donors(blood_group_id):
    """Find eligible donors matching a blood group."""

    driver = connect_neo4j()

    try:
        with driver.session(database=NEO4J_DATABASE) as session:
            result = session.run("""
                MATCH (d:Donor)-[:HAS_BLOOD_GROUP]->(bg:BloodGroup)
                WHERE bg.blood_group_id = $blood_group_id
                  AND d.eligibility_status = 'ELIGIBLE'
                RETURN d.donor_id AS donor_id,
                       bg.group_name AS blood_group,
                       d.eligibility_status AS eligibility_status
                ORDER BY d.donor_id
            """, blood_group_id=blood_group_id)

            return [record.data() for record in result]

    finally:
        close_neo4j()


def get_hospital_requests():
    """Retrieve hospital requests ordered by priority."""

    driver = connect_neo4j()

    try:
        with driver.session(database=NEO4J_DATABASE) as session:
            result = session.run("""
                MATCH (h:Hospital)-[:PLACED]->(r:BloodRequest)
                RETURN h.name AS hospital,
                       r.request_id AS request_id,
                       r.priority AS priority,
                       r.request_status AS status,
                       r.availability_status AS availability
                ORDER BY
                    CASE r.priority
                        WHEN 'EMERGENCY' THEN 1
                        WHEN 'URGENT' THEN 2
                        WHEN 'NORMAL' THEN 3
                        ELSE 4
                    END
            """)

            return [record.data() for record in result]

    finally:
        close_neo4j()


def get_requested_blood_groups():
    """Show blood groups requested by hospitals."""

    driver = connect_neo4j()

    try:
        with driver.session(database=NEO4J_DATABASE) as session:
            result = session.run("""
                MATCH (h:Hospital)-[:PLACED]->(r:BloodRequest)
                      -[rel:NEEDS_BLOOD_GROUP]->(bg:BloodGroup)
                RETURN h.name AS hospital,
                       r.request_id AS request_id,
                       bg.group_name AS blood_group,
                       rel.component AS component,
                       rel.quantity_required AS quantity
                ORDER BY r.request_id
            """)

            return [record.data() for record in result]

    finally:
        close_neo4j()


if __name__ == "__main__":

    print("\n--- Eligible Donors for Blood Group ID 7 ---")
    print(find_eligible_donors(7))

    print("\n--- Hospital Requests ---")
    print(get_hospital_requests())

    print("\n--- Requested Blood Groups ---")
    print(get_requested_blood_groups())

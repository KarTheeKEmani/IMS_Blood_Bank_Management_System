-- =========================================================
-- BLOOD BANK MANAGEMENT SYSTEM
-- PostgreSQL Transaction and Allocation Logic
-- =========================================================

-- 1. Allocate blood units for one request

CREATE OR REPLACE FUNCTION allocate_blood_request(
    p_request_id INTEGER,
    p_allocated_by INTEGER DEFAULT NULL
)
RETURNS TABLE (
    result_request_id INTEGER,
    allocated_units BIGINT,
    required_units BIGINT,
    result_request_status VARCHAR,
    result_availability_status VARCHAR
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_item RECORD;
    v_existing BIGINT;
    v_needed INTEGER;
    v_new_count BIGINT;
    v_total_allocated BIGINT;
    v_total_required BIGINT;
    v_request_status VARCHAR;
    v_availability VARCHAR;
    v_current_status VARCHAR;
    v_new_total BIGINT := 0;
BEGIN
    -- Lock the request
    SELECT br.request_status
    INTO v_current_status
    FROM blood_requests br
    WHERE br.request_id = p_request_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Request ID % does not exist', p_request_id;
    END IF;

    IF v_current_status = 'CANCELLED' THEN
        RAISE EXCEPTION 'Cannot allocate a cancelled request';
    END IF;

    -- Validate that the request contains at least one item
    IF NOT EXISTS (
        SELECT 1
        FROM blood_request_items
        WHERE request_id = p_request_id
    ) THEN
        RAISE EXCEPTION
            'Request ID % has no blood request items',
            p_request_id;
    END IF;

    -- Process each requested blood group and component
    FOR v_item IN
        SELECT *
        FROM blood_request_items
        WHERE request_id = p_request_id
        ORDER BY request_item_id
    LOOP

        -- Count existing allocations
        SELECT
        INTO v_existing
    FROM allocations
    WHERE request_item_id = v_item.request_item_id;

    v_needed := GREATEST(
        v_item.quantity_required - v_existing,
        0
    );

    IF v_needed > 0 THEN

        -- Select and lock available, unexpired blood units
        WITH candidate_units AS (
            SELECT bu.unit_id
            FROM blood_units bu
            WHERE bu.blood_group_id = v_item.blood_group_id
              AND bu.component = v_item.component
              AND bu.status = 'AVAILABLE'
              AND bu.expiry_date > CURRENT_DATE
            ORDER BY bu.expiry_date, bu.unit_id
            LIMIT v_needed
            FOR UPDATE SKIP LOCKED
        ),
        updated_units AS (
            UPDATE blood_units bu
            SET status = 'ALLOCATED'
            FROM candidate_units cu
            WHERE bu.unit_id = cu.unit_id
            RETURNING bu.unit_id
        )
        INSERT INTO allocations (
            request_item_id,
            unit_id,
            allocated_by
        )
        SELECT
            v_item.request_item_id,
            uu.unit_id,
            p_allocated_by
        FROM updated_units uu;

        GET DIAGNOSTICS v_new_count = ROW_COUNT;

        v_new_total := v_new_total + v_new_count;
    END IF;

END LOOP;

-- Calculate total required and allocated units
SELECT
    COALESCE(SUM(bri.quantity_required), 0),
    COALESCE(SUM(allocated.count_allocated), 0)
INTO v_total_required, v_total_allocated
FROM blood_request_items bri
LEFT JOIN (
    SELECT request_item_id, COUNT(*) AS count_allocated
    FROM allocations
    GROUP BY request_item_id
) allocated
  ON allocated.request_item_id = bri.request_item_id
WHERE bri.request_id = p_request_id;

-- Determine final request status
IF v_total_allocated >= v_total_required
   AND v_total_required > 0 THEN
    v_request_status := 'FULFILLED';
    v_availability := 'AVAILABLE';

ELSIF v_total_allocated > 0 THEN
    v_request_status := 'PARTIALLY_FULFILLED';
    v_availability := 'PARTIALLY_AVAILABLE';

ELSE
    v_request_status := 'PENDING';
    v_availability := 'NOT_AVAILABLE';
END IF;

-- Update request status
UPDATE blood_requests
SET request_status = v_request_status,
    availability_status = v_availability
WHERE request_id = p_request_id;

-- Insert audit log only for new allocations
IF v_new_total > 0 THEN
    INSERT INTO audit_logs (
        user_id,
        action,
        entity_type,
        entity_id,
        details
    )
    VALUES (
        p_allocated_by,
        'ALLOCATE_BLOOD_UNITS',
        'BLOOD_REQUEST',
        p_request_id,
        'New units allocated: ' || v_new_total
    );
END IF;

RETURN QUERY
SELECT
    p_request_id,
    v_total_allocated,
    v_total_required,
    v_request_status,
    v_availability;

END;
$$;

-- =========================================================
-- 2. Process pending requests by priority
-- EMERGENCY -> URGENT -> NORMAL
-- =========================================================

CREATE OR REPLACE FUNCTION process_pending_blood_requests(
p_allocated_by INTEGER DEFAULT NULL
)
RETURNS INTEGER
LANGUAGE plpgsql
AS $$
DECLARE
v_request RECORD;
v_processed INTEGER := 0;
BEGIN

FOR v_request IN
    SELECT request_id
    FROM blood_requests
    WHERE request_status IN (
        'PENDING',
        'PARTIALLY_FULFILLED'
    )
    ORDER BY
        CASE priority
            WHEN 'EMERGENCY' THEN 1
            WHEN 'URGENT' THEN 2
            WHEN 'NORMAL' THEN 3
        END,
        request_date,
        request_id
    FOR UPDATE SKIP LOCKED
LOOP

    PERFORM *
    FROM allocate_blood_request(
        v_request.request_id,
        p_allocated_by
    );

    v_processed := v_processed + 1;

END LOOP;

RETURN v_processed;

END;
$$;

-- =========================================================
-- 3. Example usage (do not execute on existing sample data)
-- =========================================================

-- SELECT * FROM allocate_blood_request(1, 1);
-- SELECT process_pending_blood_requests(1);
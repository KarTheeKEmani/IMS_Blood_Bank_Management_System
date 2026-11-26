
-- 1. Verify all database tables
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
ORDER BY table_name;


-- 2. Check blood groups
SELECT *
FROM blood_groups
ORDER BY blood_group_id;


-- 3. Check blood stock summary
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


-- 4. Check hospital blood requests
SELECT
    h.name AS hospital,
    br.request_id,
    br.priority,
    br.request_status,
    br.availability_status
FROM blood_requests br
JOIN hospitals h
    ON br.hospital_id = h.hospital_id
ORDER BY
    CASE br.priority
        WHEN 'EMERGENCY' THEN 1
        WHEN 'URGENT' THEN 2
        WHEN 'NORMAL' THEN 3
        ELSE 4
    END,
    br.request_date;


-- 5. Check allocation records
SELECT *
FROM allocations
ORDER BY allocation_id;


-- 6. Check audit log details
SELECT *
FROM audit_log_details
ORDER BY timestamp DESC;

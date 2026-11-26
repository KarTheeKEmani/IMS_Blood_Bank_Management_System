
-- =====================================================
-- BLOOD BANK MANAGEMENT SYSTEM
-- AUDIT LOGGING
-- =====================================================

-- 1. Indexes for faster audit history searches

CREATE INDEX IF NOT EXISTS idx_audit_logs_entity
ON audit_logs (entity_type, entity_id);

CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp
ON audit_logs (timestamp DESC);

CREATE INDEX IF NOT EXISTS idx_audit_logs_user
ON audit_logs (user_id);


-- 2. View audit history with user information

CREATE OR REPLACE VIEW audit_log_details AS
SELECT
    a.audit_id,
    a.user_id,
    COALESCE(u.name, 'System') AS performed_by,
    a.action,
    a.entity_type,
    a.entity_id,
    a.timestamp,
    a.details
FROM audit_logs a
LEFT JOIN users u
    ON a.user_id = u.user_id;


-- 3. View latest audit activities

SELECT *
FROM audit_log_details
ORDER BY timestamp DESC
LIMIT 20;


-- 4. Search logs for a particular entity
-- Example: Blood request ID 1

-- SELECT *
-- FROM audit_log_details
-- WHERE entity_type = 'BLOOD_REQUEST'
-- AND entity_id = 1
-- ORDER BY timestamp DESC;


-- 5. Count activities by action

-- SELECT action, COUNT(*) AS total
-- FROM audit_logs
-- GROUP BY action
-- ORDER BY total DESC;

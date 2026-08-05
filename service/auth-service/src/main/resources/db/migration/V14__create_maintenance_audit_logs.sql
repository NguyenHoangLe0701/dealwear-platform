-- Flyway Migration V14: Create Maintenance Audit Logs Table
CREATE TABLE IF NOT EXISTS auth_schema.maintenance_audit_logs (
    id VARCHAR(36) PRIMARY KEY,
    action VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL,
    performed_by VARCHAR(255) NOT NULL,
    performed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    note TEXT
);

CREATE INDEX IF NOT EXISTS idx_maint_audit_performed_at ON auth_schema.maintenance_audit_logs(performed_at DESC);

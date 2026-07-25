CREATE TABLE IF NOT EXISTS sys_config (
    config_key VARCHAR(255) PRIMARY KEY,
    config_value TEXT,
    expires_at TIMESTAMP,
    updated_at TIMESTAMP
);

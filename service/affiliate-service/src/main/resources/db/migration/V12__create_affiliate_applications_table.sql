CREATE TABLE IF NOT EXISTS affiliate_applications (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    email VARCHAR(255) NOT NULL,
    social_links TEXT,
    description TEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    reviewer_id BIGINT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    version BIGINT NOT NULL DEFAULT 0
);

-- Index for querying by status and userId
CREATE INDEX idx_affiliate_applications_status ON affiliate_applications(status);
CREATE INDEX idx_affiliate_applications_user_id ON affiliate_applications(user_id);

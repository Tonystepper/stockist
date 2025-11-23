-- Migration to add sales_announcements table and update announcements table
-- Run this migration to separate announcements for distributors and sales reps

-- Create sales_announcements table for sales representatives
CREATE TABLE IF NOT EXISTS sales_announcements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'general',
    priority VARCHAR(50) DEFAULT 'normal',
    target_sales_rep_id INT,
    region_id INT,
    is_active BOOLEAN DEFAULT TRUE,
    starts_at DATETIME,
    expires_at DATETIME,
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (target_sales_rep_id) REFERENCES sales_reps(id) ON DELETE SET NULL,
    FOREIGN KEY (region_id) REFERENCES regions(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_type (type),
    INDEX idx_target_sales_rep_id (target_sales_rep_id),
    INDEX idx_region_id (region_id),
    INDEX idx_is_active (is_active),
    INDEX idx_starts_at (starts_at),
    INDEX idx_expires_at (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Update existing announcements table to be distributor-focused
ALTER TABLE announcements 
MODIFY COLUMN target_audience VARCHAR(50) DEFAULT 'distributors';

-- Add index for target_audience if not exists
CREATE INDEX IF NOT EXISTS idx_target_audience ON announcements(target_audience);

-- Update existing announcements to target distributors
UPDATE announcements SET target_audience = 'distributors' WHERE target_audience = 'all' OR target_audience IS NULL;
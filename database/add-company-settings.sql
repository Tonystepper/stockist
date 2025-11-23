-- Create company_settings table for storing company logo and branding
CREATE TABLE IF NOT EXISTS company_settings (
  id INT PRIMARY KEY DEFAULT 1,
  company_name VARCHAR(255) DEFAULT '',
  logo_url VARCHAR(500) DEFAULT NULL,
  primary_color VARCHAR(7) DEFAULT '#3B82F6',
  secondary_color VARCHAR(7) DEFAULT '#1F2937',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_single_row CHECK (id = 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default row
INSERT INTO company_settings (id, company_name, logo_url, primary_color, secondary_color) 
VALUES (1, '', NULL, '#3B82F6', '#1F2937')
ON DUPLICATE KEY UPDATE id=id;

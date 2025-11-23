-- Add missing columns to products table for Catalog Management
-- Note: MySQL doesn't support IF NOT EXISTS for ALTER TABLE ADD COLUMN
-- These will fail if columns already exist, which is expected behavior

ALTER TABLE products ADD COLUMN base_cost DECIMAL(10,2) DEFAULT 0 AFTER base_price;
ALTER TABLE products ADD COLUMN moq INT DEFAULT 1 AFTER min_order_quantity;
ALTER TABLE products ADD COLUMN status VARCHAR(50) DEFAULT 'active' AFTER is_featured;
ALTER TABLE products ADD COLUMN video_url VARCHAR(500) AFTER image_order;
ALTER TABLE products ADD COLUMN downloadable_assets JSON AFTER video_url;
ALTER TABLE products ADD COLUMN visible_to_groups JSON AFTER downloadable_assets;
ALTER TABLE products ADD COLUMN tiered_pricing JSON AFTER visible_to_groups;

-- Add missing slug column to categories
ALTER TABLE categories ADD COLUMN slug VARCHAR(255) AFTER name;

-- Update existing categories to have slugs
UPDATE categories SET slug = LOWER(REPLACE(name, ' ', '-')) WHERE slug IS NULL OR slug = '';

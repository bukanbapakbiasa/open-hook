-- Migration: 20251103_104919_add_webhook_description.sql
-- Description: add webhook description
-- Created: 2025-11-03T10:49:19.002Z

-- Add description field to webhooks table
ALTER TABLE webhooks ADD COLUMN description TEXT;

-- Record this migration as applied
INSERT OR REPLACE INTO schema_migrations (version, applied_at) 
VALUES ('20251103_104919_add_webhook_description', strftime('%s', 'now') * 1000);

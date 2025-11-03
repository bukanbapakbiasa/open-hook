-- Initial migration for Open Hook
-- Run: npm run db:migrate
-- Migration: 0001_initial.sql

-- Create migrations tracking table
CREATE TABLE IF NOT EXISTS schema_migrations (
  version TEXT PRIMARY KEY,
  applied_at INTEGER NOT NULL
);

-- Create webhooks table
CREATE TABLE IF NOT EXISTS webhooks (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  url_path TEXT UNIQUE NOT NULL,
  user_id TEXT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  last_request_at INTEGER NULL,
  request_count INTEGER DEFAULT 0
);

-- Create webhook_requests table
CREATE TABLE IF NOT EXISTS webhook_requests (
  id TEXT PRIMARY KEY,
  webhook_id TEXT NOT NULL,
  method TEXT NOT NULL,
  url TEXT NOT NULL,
  headers TEXT NOT NULL,
  body TEXT,
  query_params TEXT,
  ip_address TEXT,
  user_agent TEXT,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (webhook_id) REFERENCES webhooks(id) ON DELETE CASCADE
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_webhooks_expires_at ON webhooks(expires_at);
CREATE INDEX IF NOT EXISTS idx_webhooks_user_id ON webhooks(user_id);
CREATE INDEX IF NOT EXISTS idx_requests_webhook_id ON webhook_requests(webhook_id);
CREATE INDEX IF NOT EXISTS idx_requests_created_at ON webhook_requests(created_at);

-- Record this migration as applied
INSERT OR REPLACE INTO schema_migrations (version, applied_at) 
VALUES ('0001_initial', strftime('%s', 'now') * 1000);
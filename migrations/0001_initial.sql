-- Initial migration for webhook receiver
-- Run: wrangler d1 execute data --local --file=migrations/0001_initial.sql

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
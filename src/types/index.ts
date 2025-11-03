// Shared types between backend and frontend

import { Env } from "hono";

export interface Webhook {
  id: string;
  name: string;
  url_path: string;
  user_id?: string;
  created_at: number;
  expires_at: number;
  last_request_at?: number;
  request_count: number;
  session_id: string;
}

export interface WebhookRequest {
  id: string;
  webhook_id: string;
  method: string;
  url: string;
  headers: string;
  body?: string;
  query_params?: string;
  ip_address?: string;
  user_agent?: string;
  created_at: number;
}


export type AppEnv = {
  data: D1Database;
  ASSETS: Fetcher;
  ENVIRONMENT?: string;
}

export type Variables = {
  DEBUG: string;
}

// Environment interface for Cloudflare Workers
export type HonoAppContext = {
  Bindings: AppEnv;
  Variables: Variables
}
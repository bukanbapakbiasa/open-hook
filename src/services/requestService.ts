import { v4 as uuidv4 } from 'uuid';
import type { WebhookRequest } from '../types/index.js';

export class RequestService {
  constructor(private db: D1Database) {}

  async logRequest(
    webhook_id: string,
    method: string,
    url: string,
    headers: Record<string, string>,
    body?: string,
    query_params?: Record<string, string>,
    ip_address?: string,
    user_agent?: string
  ): Promise<WebhookRequest> {
    const id = uuidv4();
    const now = Date.now();

    const request: WebhookRequest = {
      id,
      webhook_id,
      method,
      url,
      headers: JSON.stringify(headers),
      body,
      query_params: query_params ? JSON.stringify(query_params) : undefined,
      ip_address,
      user_agent,
      created_at: now
    };

    await this.db
      .prepare(`
        INSERT INTO webhook_requests 
        (id, webhook_id, method, url, headers, body, query_params, ip_address, user_agent, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .bind(
        id, webhook_id, method, url,
        request.headers, body || null, request.query_params || null,
        ip_address || null, user_agent || null, now
      )
      .run();

    return request;
  }

  async getWebhookRequests(webhook_id: string, limit = 50): Promise<WebhookRequest[]> {
    const result = await this.db
      .prepare(`
        SELECT wr.*, w.id, w.session_id FROM webhook_requests wr
        JOIN webhooks w ON wr.webhook_id = w.id
        WHERE wr.webhook_id = ? 
        ORDER BY wr.created_at DESC 
        LIMIT ?
      `)
      .bind(webhook_id, limit)
      .all();

    return result.results as unknown as WebhookRequest[];
  }

  async deleteWebhookRequests(webhook_id: string): Promise<boolean> {
    const result = await this.db
      .prepare('DELETE FROM webhook_requests WHERE webhook_id = ?')
      .bind(webhook_id)
      .run();

    return result.success;
  }

  async cleanupOldRequests(daysToKeep = 30): Promise<number> {
    const cutoff = Date.now() - (daysToKeep * 24 * 60 * 60 * 1000);
    
    const result = await this.db
      .prepare('DELETE FROM webhook_requests WHERE created_at < ?')
      .bind(cutoff)
      .run();

    return (result as any).changes || 0;
  }
}
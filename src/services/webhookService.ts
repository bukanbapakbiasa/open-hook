import { v4 as uuidv4 } from 'uuid';
import type { Webhook } from '../types/index.js';

export class WebhookService {
  constructor(private db: D1Database) {}

  async createWebhook(name: string, session_id: string): Promise<Webhook> {
    const id = uuidv4();
    const url_path = uuidv4().replace(/-/g, ''); // Clean URL path
    const now = Date.now();
    const expires_at = now + (30 * 24 * 60 * 60 * 1000); // 30 days

    const webhook: Webhook = {
      id,
      name,
      url_path,
      created_at: now,
      expires_at,
      request_count: 0,
      session_id
    };

    await this.db
      .prepare(`
        INSERT INTO webhooks (id, name, url_path, created_at, expires_at, request_count, session_id)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `)
      .bind(id, name, url_path, now, expires_at, 0, session_id)
      .run();

    return webhook;
  }

  async getWebhook(id: string): Promise<Webhook | null> {
    const result = await this.db
      .prepare('SELECT * FROM webhooks WHERE id = ? AND expires_at > ?')
      .bind(id, Date.now())
      .first();

    return result as Webhook | null;
  }

  async getWebhookByPath(url_path: string): Promise<Webhook | null> {
    const result = await this.db
      .prepare('SELECT * FROM webhooks WHERE url_path = ? AND expires_at > ?')
      .bind(url_path, Date.now())
      .first();

    return result as Webhook | null;
  }

  async getAllWebhooks(session_id: string): Promise<Webhook[]> {
    const result = await this.db
      .prepare('SELECT * FROM webhooks WHERE expires_at > ? AND session_id = ? ORDER BY created_at DESC')
      .bind(Date.now(), session_id)
      .all();

    return result.results as unknown as Webhook[];
  }

  async deleteWebhook(id: string, session_id: string): Promise<boolean> {
    const result = await this.db
      .prepare('DELETE FROM webhooks WHERE id = ? AND session_id = ?')
      .bind(id, session_id)
      .run();

    return result.success;
  }

  async updateLastRequest(id: string): Promise<void> {
    await this.db
      .prepare(`
        UPDATE webhooks 
        SET last_request_at = ?, request_count = request_count + 1 
        WHERE id = ?
      `)
      .bind(Date.now(), id)
      .run();
  }

  async cleanupExpired(): Promise<number> {
    const result = await this.db
      .prepare('DELETE FROM webhooks WHERE expires_at <= ?')
      .bind(Date.now())
      .run();

    return (result as any).changes || 0;
  }
}
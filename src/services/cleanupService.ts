export class CleanupService {
  constructor(private db: D1Database) {}

  async cleanupExpiredWebhooks(): Promise<{ deleted: number; requestsDeleted: number }> {
    const now = Date.now();
    
    // Get expired webhooks
    const expiredWebhooks = await this.db
      .prepare('SELECT id FROM webhooks WHERE expires_at <= ?')
      .bind(now)
      .all();

    if (expiredWebhooks.results.length === 0) {
      return { deleted: 0, requestsDeleted: 0 };
    }

    // Delete requests for expired webhooks
    let requestsDeleted = 0;
    for (const webhook of expiredWebhooks.results) {
      const result = await this.db
        .prepare('DELETE FROM webhook_requests WHERE webhook_id = ?')
        .bind((webhook as any).id)
        .run();
      requestsDeleted += (result as any).changes || 0;
    }

    // Delete expired webhooks
    const webhookResult = await this.db
      .prepare('DELETE FROM webhooks WHERE expires_at <= ?')
      .bind(now)
      .run();

    return {
      deleted: (webhookResult as any).changes || 0,
      requestsDeleted
    };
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
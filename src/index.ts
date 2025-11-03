import { Context, Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { serveStatic } from 'hono/cloudflare-workers';

// Route imports
import apiRoutes from './routes/api.js';
import webhookRoutes from './routes/webhooks.js';

// Service imports
import { CleanupService } from './services/cleanupService.js';
import type { AppEnv, HonoAppContext } from './types/index.js';

const app = new Hono<HonoAppContext>();

// Middleware
app.use('*', logger());
app.use('*', cors({
  origin: ['http://localhost:3000', 'https://webhook-receiver.your-domain.workers.dev'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}));

// API Routes
app.route('/api', apiRoutes);
app.route('/w', webhookRoutes); // Webhook receivers

// Health check
app.get('/health', (c:Context<HonoAppContext>) => {
  return c.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Serve static files (React frontend)
app.use('/assets/*', serveStatic({} as any));
app.use('/favicon.svg', serveStatic({} as any));

// Fallback route for SPA - serve index.html for all other routes
app.get('*', serveStatic({ root: './', path: './index.html' } as any));

// Export the default handler and scheduled task
export default {
  async fetch(request: Request, env: AppEnv, ctx: ExecutionContext): Promise<Response> {
    return app.fetch(request, env, ctx);
  },

  async scheduled(event: ScheduledEvent, env: AppEnv, ctx: ExecutionContext): Promise<void> {
    // Daily cleanup at 2 AM UTC
    try {
      const cleanupService = new CleanupService(env.data);
      const result = await cleanupService.cleanupExpiredWebhooks();
      
      console.log(`Cleanup completed: ${result.deleted} webhooks, ${result.requestsDeleted} requests deleted`);
    } catch (error) {
      console.error('Cleanup failed:', error);
    }
  }
};
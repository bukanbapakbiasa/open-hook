import { Context, Hono } from 'hono';
import { WebhookService } from '../services/webhookService.js';
import { RequestService } from '../services/requestService.js';
import type { HonoAppContext } from '../types/index.js';

const api = new Hono<HonoAppContext>();

// Get all webhooks
api.get('/webhooks', async (c:Context<HonoAppContext>) => {
  const webhookService = new WebhookService(c.env.data);
  const webhooks = await webhookService.getAllWebhooks();
  return c.json({ webhooks });
});

// Create new webhook
api.post('/webhooks', async (c:Context<HonoAppContext>) => {
  try {
    const { name } = await c.req.json();
    
    if (!name || typeof name !== 'string') {
      return c.json({ error: 'Name is required' }, 400);
    }

    const webhookService = new WebhookService(c.env.data);
    const webhook = await webhookService.createWebhook(name);
    
    return c.json({ webhook }, 201);
  } catch (error) {
    console.error('Failed to create webhook:', error);
    return c.json({ error: 'Failed to create webhook' }, 500);
  }
});

// Get specific webhook
api.get('/webhooks/:id', async (c:Context<HonoAppContext>) => {
  const id = c.req.param('id');
  const webhookService = new WebhookService(c.env.data);
  const webhook = await webhookService.getWebhook(id);
  
  if (!webhook) {
    return c.json({ error: 'Webhook not found' }, 404);
  }
  
  return c.json({ webhook });
});

// Delete webhook
api.delete('/webhooks/:id', async (c:Context<HonoAppContext>) => {
  const id = c.req.param('id');
  const webhookService = new WebhookService(c.env.data);
  const success = await webhookService.deleteWebhook(id);
  
  if (!success) {
    return c.json({ error: 'Webhook not found' }, 404);
  }
  
  return c.json({ success: true });
});

// Get webhook requests
api.get('/webhooks/:id/requests', async (c:Context<HonoAppContext>) => {
  const id = c.req.param('id');
  const limit = parseInt(c.req.query('limit') || '50');
  
  const requestService = new RequestService(c.env.data);
  const requests = await requestService.getWebhookRequests(id, limit);
  
  return c.json({ requests });
});

export default api;
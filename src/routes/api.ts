import { Context, Hono } from 'hono';
import { WebhookService } from '../services/webhookService.js';
import { RequestService } from '../services/requestService.js';
import type { HonoAppContext } from '../types/index.js';

const api = new Hono<HonoAppContext>();

// Get all webhooks
api.get('/webhooks', async (c: Context<HonoAppContext>) => {
  const session_id = c.req.header('x-session-id');

  if (!session_id) {
    return c.json({ error: 'Session ID is required' }, 400);
  }
  const webhookService = new WebhookService(c.env.data);
  const webhooks = await webhookService.getAllWebhooks(session_id);
  return c.json({ webhooks });
});

// Create new webhook
api.post('/webhooks', async (c:Context<HonoAppContext>) => {
  try {
    const session_id = c.req.header('x-session-id');
    
    if (!session_id) {
      return c.json({ error: 'Session ID is required' }, 400);
    }

    const { name } = await c.req.json();
    
    if (!name || typeof name !== 'string') {
      return c.json({ error: 'Name is required' }, 400);
    }

    const webhookService = new WebhookService(c.env.data);
    const webhook = await webhookService.createWebhook(name, session_id);
    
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
api.delete('/webhooks/:id', async (c: Context<HonoAppContext>) => {
  const session_id = c.req.header('x-session-id');

  if (!session_id) {
    return c.json({ error: 'Session ID is required' }, 400);
  }
  const id = c.req.param('id');
  const webhookService = new WebhookService(c.env.data);
  const success = await webhookService.deleteWebhook(id, session_id);
  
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
  const webhookService = new WebhookService(c.env.data);
  const webhook = await webhookService.getWebhook(id);

  if (!webhook) {
    return c.json({ error: 'Webhook not found' }, 404);
  }

  const requests = await requestService.getWebhookRequests(id, limit);
  
  return c.json({ requests, session_id: webhook.session_id });
});

export default api;
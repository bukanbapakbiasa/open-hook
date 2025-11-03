import { Context, Hono } from 'hono';
import { WebhookService } from '../services/webhookService.js';
import { RequestService } from '../services/requestService.js';
import type { HonoAppContext } from '../types/index.js';

const webhooks = new Hono<HonoAppContext>();

// Catch-all webhook
webhooks.all('/:path', async (c:Context<HonoAppContext>) => {
  const path = c.req.param('path');
  
  try {
    // Get webhook by path
    const webhookService = new WebhookService(c.env.data);
    const webhook = await webhookService.getWebhookByPath(path);
    
    if (!webhook) {
      return c.json({ error: 'Webhook not found' }, 404);
    }
    
    // Extract request details
    const method = c.req.method;
    const url = c.req.url;
    const headers: Record<string, string> = {};
    for (const [key, value] of Object.entries(c.req.header())) {
      headers[key] = value;
    }
    const body = await c.req.text();
    const query_params = Object.fromEntries(new URL(url).searchParams);
    const ip_address = c.req.header('cf-connecting-ip') || 
                      c.req.header('x-forwarded-for') || 
                      'unknown';
    const user_agent = c.req.header('user-agent') || 'unknown';
    
    // Log the request
    const requestService = new RequestService(c.env.data);
    const request = await requestService.logRequest(
      webhook.id,
      method,
      url,
      headers,
      body || undefined,
      Object.keys(query_params).length > 0 ? query_params : undefined,
      ip_address,
      user_agent
    );
    
    // Update webhook stats
    await webhookService.updateLastRequest(webhook.id);
    
    // Return success response
    return c.json({
      message: 'Request captured successfully',
      webhook_id: webhook.id,
      request_id: request.id,
      timestamp: request.created_at
    });
  } catch (error) {
    console.error('Error processing webhook request:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
});

export default webhooks;
import React, { useState, useEffect } from 'react';
import { WebhookCard } from './WebhookCard';
import type { Webhook } from '../types';

interface WebhookListProps {
  selectedWebhookId: string | null;
  onSelectWebhook: (id: string) => void;
}

export const WebhookList: React.FC<WebhookListProps> = ({
  selectedWebhookId,
  onSelectWebhook,
}) => {
  const [webhooks, setWebhooks] = useState<Webhook[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadWebhooks();
  }, []);

  const loadWebhooks = async () => {
    try {
      const response = await fetch('/api/webhooks');
      const data = await response.json() as { webhooks: Webhook[] };
      setWebhooks(data.webhooks || []);
    } catch (error) {
      console.error('Failed to load webhooks:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleWebhookCreated = (webhook: Webhook) => {
    setWebhooks(prev => [webhook, ...prev]);
    onSelectWebhook(webhook.id);
  };

  const handleWebhookDeleted = (webhookId: string) => {
    setWebhooks(prev => prev.filter(w => w.id !== webhookId));
    if (selectedWebhookId === webhookId) {
      onSelectWebhook('');
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center">
            📋 My Webhooks
            <span className="ml-2 text-sm text-gray-500">Loading...</span>
          </h2>
        </div>
        <div className="p-6">
          <div className="animate-pulse space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center">
          📋 My Webhooks
          <span className="ml-2 text-sm text-gray-500">({webhooks.length})</span>
        </h2>
      </div>
      <div className="overflow-y-auto h-full">
        {webhooks.length === 0 ? (
          <div className="p-6">
            <div className="text-center text-gray-500">
              <div className="mb-4">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2 2v-5m16 0h-6v-6h6v6z" />
                </svg>
              </div>
              <p>No webhooks yet</p>
              <p className="text-sm">Create your first webhook to get started</p>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {webhooks.map((webhook: Webhook) => (
              <WebhookCard
                key={webhook.id}
                webhook={webhook}
                isSelected={selectedWebhookId === webhook.id}
                onSelect={() => onSelectWebhook(webhook.id)}
                onDelete={() => handleWebhookDeleted(webhook.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
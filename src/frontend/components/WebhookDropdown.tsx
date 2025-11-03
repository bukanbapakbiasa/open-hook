import React, { useState, useEffect } from 'react';
import { CreateWebhookModal } from './CreateWebhookModal';
import type { Webhook } from '../types';

interface WebhookDropdownProps {
  selectedWebhookId: string | null;
  onSelectWebhook: (id: string) => void;
  sessionID: string;
}

export const WebhookDropdown: React.FC<WebhookDropdownProps> = ({
  selectedWebhookId,
  onSelectWebhook,
  sessionID
}) => {
  const [webhooks, setWebhooks] = useState<Webhook[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  useEffect(() => {
    if (!sessionID) return;
    setIsLoading(true);
    loadWebhooks();
  }, [sessionID]);

  const loadWebhooks = async () => {
    try {
      const response = await fetch('/api/webhooks', {
        headers: {
          'x-session-id': sessionID,
        }
      });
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
    setIsCreateModalOpen(false);
  };

  const handleDeleteWebhook = async (webhookId: string) => {
    if (!confirm('Are you sure you want to delete this webhook?')) return;
    
    try {
      const response = await fetch(`/api/webhooks/${webhookId}`, {
        method: 'DELETE',
        headers: {
          'x-session-id': sessionID,
        }
      });
      
      if (response.ok) {
        setWebhooks(prev => prev.filter(w => w.id !== webhookId));
        if (selectedWebhookId === webhookId) {
          onSelectWebhook('');
        }
      }
    } catch (error) {
      console.error('Failed to delete webhook:', error);
    }
  };

  const selectedWebhook = webhooks.find(w => w.id === selectedWebhookId);

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-2"></div>
          <div className="h-10 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center">
            📋 Select Webhook
            <span className="ml-2 text-sm text-gray-500">({webhooks.length})</span>
          </h2>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            New Webhook
          </button>
        </div>

        {webhooks.length === 0 ? (
          <div className="text-center py-6 text-gray-500">
            <div className="mb-4">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2 2v-5m16 0h-6v-6h6v6z" />
              </svg>
            </div>
            <p>No webhooks yet</p>
            <p className="text-sm">Create your first webhook to get started</p>
          </div>
        ) : (
          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="w-full flex items-center justify-between px-4 py-3 text-left bg-gray-50 border border-gray-300 rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <div className="flex items-center">
                {selectedWebhook ? (
                  <>
                    <div className="flex-shrink-0">
                      <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                    </div>
                    <div className="ml-3">
                      <div className="text-sm font-medium text-gray-900">{selectedWebhook.name}</div>
                      <div className="text-sm text-gray-500">
                        {selectedWebhook.request_count} requests • /{selectedWebhook.url_path}
                      </div>
                    </div>
                  </>
                ) : (
                  <span className="text-gray-500">Select a webhook...</span>
                )}
              </div>
              <svg className={`w-5 h-5 text-gray-400 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {isDropdownOpen && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-auto">
                <div className="py-1">
                  {webhooks.map((webhook) => (
                    <div
                      key={webhook.id}
                      className={`flex items-center justify-between px-4 py-3 hover:bg-gray-50 cursor-pointer ${
                        selectedWebhookId === webhook.id ? 'bg-blue-50' : ''
                      }`}
                      onClick={() => {
                        onSelectWebhook(webhook.id);
                        setIsDropdownOpen(false);
                      }}
                    >
                      <div className="flex items-center flex-1">
                        <div className="flex-shrink-0">
                          <div className={`w-3 h-3 rounded-full ${
                            webhook.request_count > 0 ? 'bg-green-400' : 'bg-gray-300'
                          }`}></div>
                        </div>
                        <div className="ml-3 flex-1">
                          <div className="text-sm font-medium text-gray-900">{webhook.name}</div>
                          <div className="text-sm text-gray-500">
                            {webhook.request_count} requests • /{webhook.url_path}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteWebhook(webhook.id);
                        }}
                        className="ml-2 p-1 text-gray-400 hover:text-red-600 focus:outline-none"
                        title="Delete webhook"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {selectedWebhook && (
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <div className="text-sm">
              <span className="font-medium text-blue-900">Webhook URL:</span>
              <div className="mt-1 font-mono text-sm text-blue-700 break-all">
                {window.location.origin}/w/{selectedWebhook.url_path}
              </div>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/w/${selectedWebhook.url_path}`);
                }}
                className="mt-2 text-blue-600 hover:text-blue-800 text-sm underline"
              >
                Copy URL
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Click outside to close dropdown */}
      {isDropdownOpen && (
        <div 
          className="fixed inset-0 z-0"
          onClick={() => setIsDropdownOpen(false)}
        />
      )}

      <CreateWebhookModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onWebhookCreated={handleWebhookCreated}
      />
    </>
  );
};
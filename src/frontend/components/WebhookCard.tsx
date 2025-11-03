import React from 'react';
import type { Webhook } from '../types';

interface WebhookCardProps {
  webhook: Webhook;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}

export const WebhookCard: React.FC<WebhookCardProps> = ({
  webhook,
  isSelected,
  onSelect,
  onDelete,
}) => {
  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      // Could add a toast notification here
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!confirm('Are you sure you want to delete this webhook?')) {
      return;
    }

    try {
      const response = await fetch(`/api/webhooks/${webhook.id}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        onDelete();
      } else {
        console.error('Failed to delete webhook');
      }
    } catch (error) {
      console.error('Failed to delete webhook:', error);
    }
  };

  const handleCopyUrl = (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = `${window.location.origin}/w/${webhook.url_path}`;
    copyToClipboard(url);
  };

  return (
    <div 
      className={`p-4 hover:bg-gray-50 cursor-pointer ${
        isSelected ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
      }`}
      onClick={onSelect}
    >
      <div className="flex justify-between items-start">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-gray-900 truncate">
            {webhook.name}
          </h3>
          <p className="text-xs text-gray-500 mt-1 font-mono">
            /w/{webhook.url_path}
          </p>
          <div className="flex items-center text-xs text-gray-400 mt-2 space-x-4">
            <span>{webhook.request_count} requests</span>
            <span>{formatDate(webhook.created_at)}</span>
          </div>
        </div>
        <div className="flex items-center space-x-2 ml-2">
          <button 
            onClick={handleCopyUrl}
            className="text-gray-400 hover:text-blue-600"
            title="Copy URL"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </button>
          <button 
            onClick={handleDelete}
            className="text-gray-400 hover:text-red-600"
            title="Delete"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};
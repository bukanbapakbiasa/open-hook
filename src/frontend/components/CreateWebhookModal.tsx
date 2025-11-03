import React, { useState } from 'react';
import type { Webhook } from '../types';
import { getSessionID } from '../libs/utils';

interface CreateWebhookModalProps {
  isOpen: boolean;
  onClose: () => void;
  onWebhookCreated?: (webhook: Webhook) => void;
}

export const CreateWebhookModal: React.FC<CreateWebhookModalProps> = ({ isOpen, onClose, onWebhookCreated }) => {
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) return;

    setIsLoading(true);
    try {
      const response = await fetch('/api/webhooks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-session-id': getSessionID() },
        body: JSON.stringify({ name: name.trim() })
      });
      
      if (response.ok) {
        const data = await response.json() as { webhook: Webhook };
        setName('');
        onClose();
        // Call the callback if provided, otherwise reload
        if (onWebhookCreated) {
          onWebhookCreated(data.webhook);
        } else {
          window.location.reload();
        }
      } else {
        console.error('Failed to create webhook');
      }
    } catch (error) {
      console.error('Failed to create webhook:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      setName('');
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Create New Webhook</h3>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-4">
          <div className="mb-4">
            <label htmlFor="webhookName" className="block text-sm font-medium text-gray-700 mb-2">
              Webhook Name
            </label>
            <input 
              type="text" 
              id="webhookName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="My API webhook"
              required
              disabled={isLoading}
              autoFocus
            />
          </div>
          <div className="flex justify-end space-x-3">
            <button 
              type="button" 
              onClick={handleClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors disabled:opacity-50"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors disabled:opacity-50"
              disabled={isLoading || !name.trim()}
            >
              {isLoading ? 'Creating...' : 'Create Webhook'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
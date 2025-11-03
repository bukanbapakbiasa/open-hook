import React, { useState, useEffect } from 'react';
import { RequestCard } from './RequestCard';
import type { WebhookRequest } from '../types';
import { getSessionID, setSessionID } from '../libs/utils';

interface RequestListProps {
  selectedWebhookId: string | null;
  onSessionIDChange: (newSessionID: string) => void;
}

export const RequestList: React.FC<RequestListProps> = ({ selectedWebhookId, onSessionIDChange }) => {
  const [requests, setRequests] = useState<WebhookRequest[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  useEffect(() => {
    if (selectedWebhookId) {
      setIsInitialLoad(true);
      loadRequests(selectedWebhookId);
      
      // Set up polling for new requests every 3 seconds
      const interval = setInterval(() => {
        loadRequests(selectedWebhookId, false); // false = not initial load
      }, 3000);

      return () => clearInterval(interval);
    } else {
      setRequests([]);
      setIsInitialLoad(true);
    }
  }, [selectedWebhookId]);

  const loadRequests = async (webhookId: string, isInitial = true) => {
    if (isInitial) {
      setIsLoading(true);
    }
    try {
      const response = await fetch(`/api/webhooks/${webhookId}/requests`);
      const data = await response.json() as { requests: WebhookRequest[], session_id: string };
      console.log(data.session_id, getSessionID());
      if (data.session_id !== getSessionID()) {
        // replace the session id in local storage
        setSessionID(data.session_id);
        onSessionIDChange(data.session_id);
      }
      setRequests(data.requests || []);
    } catch (error) {
      console.error('Failed to load requests:', error);
    } finally {
      if (isInitial) {
        setIsLoading(false);
        setIsInitialLoad(false);
      }
    }
  };

  if (!selectedWebhookId) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden h-full flex flex-col">
        <div className="px-6 py-4 border-b border-gray-200 flex-shrink-0">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center">
            📨 Requests
            <span className="ml-2 text-sm text-gray-500">(0)</span>
          </h2>
        </div>
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center text-gray-500">
            <div className="mb-4">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 4H6a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-2m-4-1v8m0 0l3-3m-3 3L9 8m-5 5h2.5M9 16.5h2.5" />
              </svg>
            </div>
            <p>Select a webhook to view requests</p>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden h-full flex flex-col">
        <div className="px-6 py-4 border-b border-gray-200 flex-shrink-0">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center">
            📨 Requests
            <span className="ml-2 text-sm text-gray-500">Loading...</span>
          </h2>
        </div>
        <div className="flex-1 p-6">
          <div className="animate-pulse space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden h-full flex flex-col">
      <div className="px-6 py-4 border-b border-gray-200 flex-shrink-0">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center">
          📨 Requests
          <span className="ml-2 text-sm text-gray-500">({requests.length})</span>
          {!isInitialLoad && (
            <span className="ml-auto flex items-center text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700">
              <span className="w-2 h-2 rounded-full mr-1 bg-blue-400 animate-pulse"></span>
              Auto-refresh
            </span>
          )}
        </h2>
      </div>
      <div className="overflow-y-auto flex-1">
        {requests.length === 0 ? (
          <div className="p-6">
            <div className="text-center text-gray-500">
              <div className="mb-4">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2 2v-5m16 0h-6v-6h6v6z" />
                </svg>
              </div>
              <p>No requests yet</p>
              <p className="text-sm">Send a request to this webhook to see it here</p>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {requests.map((request: WebhookRequest) => (
              <RequestCard key={request.id} request={request} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
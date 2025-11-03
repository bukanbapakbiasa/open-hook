import React, { useState, useEffect } from 'react';
import { WebhookDropdown } from './WebhookDropdown';
import { RequestList } from './RequestList';
import { getSessionID } from '../libs/utils';

export const WebhookManager: React.FC = () => {
  const [selectedWebhookId, setSelectedWebhookId] = useState<string | null>(null);
  const [sessionID, setSessionID] = useState<string>('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedSessionID = getSessionID();
      setSessionID(storedSessionID);
    }
  }, [])

  // Handle URL hash routing
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1); // Remove the # character
      if (hash && hash !== selectedWebhookId) {
        setSelectedWebhookId(hash);
      }
    };

    // Set initial webhook ID from hash
    handleHashChange();

    // Listen for hash changes
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [selectedWebhookId]);

  const handleSelectWebhook = (webhookId: string) => {
    setSelectedWebhookId(webhookId);
    // Update URL hash
    if (webhookId) {
      window.location.hash = webhookId;
    } else {
      window.location.hash = '';
    }
  };

  const handleSessionIDChange = (newSessionID: string) => {
    // Update URL hash
    setSessionID(newSessionID);
  };

  return (
    <div className="space-y-6 h-[calc(100vh-8rem)]">
      <WebhookDropdown 
        selectedWebhookId={selectedWebhookId}
        onSelectWebhook={handleSelectWebhook}
        sessionID={sessionID}
      />
      <div className="flex-1">
        <RequestList 
          selectedWebhookId={selectedWebhookId}
          onSessionIDChange={handleSessionIDChange}
        />
      </div>
    </div>
  );
};
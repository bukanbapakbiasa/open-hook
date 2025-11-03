import React, { useState } from 'react';
import { CreateWebhookModal } from './CreateWebhookModal';

export const Header: React.FC = () => {
  const [showCreateModal, setShowCreateModal] = useState(false);

  return (
    <>
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">
                🪝 Open Hook
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => setShowCreateModal(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
              >
                + Create Webhook
              </button>
              <div className="flex items-center text-sm text-gray-500">
                <span className="mr-2">Status:</span>
                <span className="text-green-600">Connected</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <CreateWebhookModal 
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
      />
    </>
  );
};
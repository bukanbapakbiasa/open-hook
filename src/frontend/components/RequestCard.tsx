import React, { useState } from 'react';
import type { WebhookRequest } from '../types';

interface RequestCardProps {
  request: WebhookRequest;
}

export const RequestCard: React.FC<RequestCardProps> = ({ request }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  const getMethodColor = (method: string) => {
    const colors: Record<string, string> = {
      'GET': 'bg-green-100 text-green-800',
      'POST': 'bg-blue-100 text-blue-800',
      'PUT': 'bg-yellow-100 text-yellow-800',
      'DELETE': 'bg-red-100 text-red-800',
      'PATCH': 'bg-purple-100 text-purple-800',
    };
    return colors[method] || 'bg-gray-100 text-gray-800';
  };

  const formatRequestBody = (body: string) => {
    try {
      return JSON.stringify(JSON.parse(body), null, 2);
    } catch {
      return body;
    }
  };

  return (
    <div className="p-4">
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center space-x-2">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getMethodColor(request.method)}`}>
            {request.method}
          </span>
          <span className="text-sm text-gray-500">{formatDate(request.created_at)}</span>
        </div>
        <button 
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-gray-400 hover:text-blue-600 text-xs"
        >
          {isExpanded ? 'Collapse' : 'Expand'}
        </button>
      </div>
      
      <div className="text-sm text-gray-600 mb-2">
        <span className="font-mono">{request.url}</span>
      </div>
      
      {isExpanded && (
        <div className="bg-gray-50 rounded-md p-3 mt-3 space-y-3">
          {/* Headers */}
          <div>
            <h4 className="text-xs font-semibold text-gray-700 mb-2">Headers</h4>
            <div className="json-viewer text-xs text-gray-600">
              <pre>{JSON.stringify(JSON.parse(request.headers), null, 2)}</pre>
            </div>
          </div>
          
          {/* Body */}
          {request.body && (
            <div>
              <h4 className="text-xs font-semibold text-gray-700 mb-2">Body</h4>
              <div className="json-viewer text-xs text-gray-600">
                <pre>{formatRequestBody(request.body)}</pre>
              </div>
            </div>
          )}
          
          {/* Query Parameters */}
          {request.query_params && (
            <div>
              <h4 className="text-xs font-semibold text-gray-700 mb-2">Query Parameters</h4>
              <div className="json-viewer text-xs text-gray-600">
                <pre>{JSON.stringify(JSON.parse(request.query_params), null, 2)}</pre>
              </div>
            </div>
          )}
          
          {/* Metadata */}
          <div>
            <h4 className="text-xs font-semibold text-gray-700 mb-2">Metadata</h4>
            <div className="json-viewer text-xs text-gray-600">
              <pre>IP: {request.ip_address}
User-Agent: {request.user_agent}</pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
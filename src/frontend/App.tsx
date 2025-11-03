import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { WebhookManager } from './components/WebhookManager';

function App() {
  return (
    <Layout>
      <WebhookManager />
    </Layout>
  );
}

export default App;
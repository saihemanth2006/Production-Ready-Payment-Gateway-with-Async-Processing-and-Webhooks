import React, { useState } from 'react';

function WebhookConfig() {
  const [webhookUrl, setWebhookUrl] = useState('');
  const [webhookSecret, setWebhookSecret] = useState('whsec_test_abc123');

  const handleSave = (e) => {
    e.preventDefault();
    console.log('Webhook URL saved:', webhookUrl);
  };

  const handleRegenerateSecret = () => {
    const newSecret = 'whsec_' + Math.random().toString(36).substr(2, 16);
    setWebhookSecret(newSecret);
    console.log('Webhook secret regenerated:', newSecret);
  };

  const handleTestWebhook = () => {
    console.log('Test webhook sent to:', webhookUrl);
  };

  return (
    <div data-test-id="webhook-config">
      <h2>Webhook Configuration</h2>
      <form data-test-id="webhook-config-form" onSubmit={handleSave}>
        <div>
          <label>Webhook URL</label>
          <input
            data-test-id="webhook-url-input"
            type="url"
            placeholder="https://yoursite.com/webhook"
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
          />
        </div>
        <div>
          <label>Webhook Secret</label>
          <span data-test-id="webhook-secret">{webhookSecret}</span>
          <button
            data-test-id="regenerate-secret-button"
            type="button"
            onClick={handleRegenerateSecret}
          >
            Regenerate
          </button>
        </div>
        <button data-test-id="save-webhook-button" type="submit">
          Save Configuration
        </button>
        <button
          data-test-id="test-webhook-button"
          type="button"
          onClick={handleTestWebhook}
        >
          Send Test Webhook
        </button>
      </form>
      <h3>Webhook Logs</h3>
      <table data-test-id="webhook-logs-table">
        <thead>
          <tr>
            <th>Event</th>
            <th>Status</th>
            <th>Attempts</th>
            <th>Last Attempt</th>
            <th>Response Code</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr data-test-id="webhook-log-item" data-webhook-id="log_123">
            <td data-test-id="webhook-event">payment.success</td>
            <td data-test-id="webhook-status">success</td>
            <td data-test-id="webhook-attempts">1</td>
            <td data-test-id="webhook-last-attempt">2024-01-15 10:31:11</td>
            <td data-test-id="webhook-response-code">200</td>
            <td>
              <button
                data-test-id="retry-webhook-button"
                data-webhook-id="log_123"
              >
                Retry
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default WebhookConfig;
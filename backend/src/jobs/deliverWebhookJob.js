const axios = require('axios');
const crypto = require('crypto');
const pool = require('../config/db');

const deliverWebhookJob = async ({ merchantId, event, payload }) => {
  const client = await pool.connect();
  try {
    const { rows } = await client.query('SELECT * FROM merchants WHERE id = $1', [merchantId]);
    const merchant = rows[0];

    if (!merchant || !merchant.webhook_url) return;

    const signature = crypto
      .createHmac('sha256', merchant.webhook_secret)
      .update(JSON.stringify(payload))
      .digest('hex');

    const response = await axios.post(merchant.webhook_url, payload, {
      headers: {
        'X-Webhook-Signature': signature,
        'Content-Type': 'application/json',
      },
      timeout: 5000,
    });

    await client.query(
      'INSERT INTO webhook_logs (merchant_id, event, payload, status, attempts, last_attempt_at, response_code, response_body) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
      [
        merchantId,
        event,
        payload,
        response.status >= 200 && response.status < 300 ? 'success' : 'pending',
        1,
        new Date(),
        response.status,
        response.data,
      ]
    );
  } catch (err) {
    console.error('Error delivering webhook:', err);
  } finally {
    client.release();
  }
};

module.exports = { deliverWebhookJob };
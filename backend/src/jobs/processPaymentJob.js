const pool = require('../config/db');
const { randomInt } = require('crypto');
const paymentQueue = require('bull');
const webhookQueue = new paymentQueue('webhookQueue', { redis: { port: 6379, host: 'redis' } });

const processPaymentJob = async ({ paymentId }) => {
  const client = await pool.connect();
  try {
    const { rows } = await client.query('SELECT * FROM payments WHERE id = $1', [paymentId]);
    const payment = rows[0];

    if (!payment) throw new Error('Payment not found');

    const delay = process.env.TEST_MODE === 'true' ? parseInt(process.env.TEST_PROCESSING_DELAY || 1000) : randomInt(5000, 10000);
    await new Promise((resolve) => setTimeout(resolve, delay));

    const successRate = payment.method === 'UPI' ? 0.9 : 0.95;
    const isSuccess = process.env.TEST_MODE === 'true' ? process.env.TEST_PAYMENT_SUCCESS === 'true' : Math.random() < successRate;

    if (isSuccess) {
      await client.query('UPDATE payments SET status = $1 WHERE id = $2', ['success', paymentId]);
      await webhookQueue.add({ merchantId: payment.merchant_id, event: 'payment.success', payload: payment });
    } else {
      await client.query('UPDATE payments SET status = $1, error_code = $2, error_description = $3 WHERE id = $4', ['failed', 'ERR001', 'Payment failed', paymentId]);
      await webhookQueue.add({ merchantId: payment.merchant_id, event: 'payment.failed', payload: payment });
    }
  } catch (err) {
    console.error('Error processing payment job:', err);
  } finally {
    client.release();
  }
};

module.exports = { processPaymentJob };
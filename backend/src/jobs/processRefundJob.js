const pool = require('../config/db');
const { randomInt } = require('crypto');
const webhookQueue = require('bull')('webhookQueue', { redis: { port: 6379, host: 'redis' } });

const processRefundJob = async ({ refundId }) => {
  const client = await pool.connect();
  try {
    const { rows } = await client.query('SELECT * FROM refunds WHERE id = $1', [refundId]);
    const refund = rows[0];

    if (!refund) throw new Error('Refund not found');

    const { rows: paymentRows } = await client.query('SELECT * FROM payments WHERE id = $1', [refund.payment_id]);
    const payment = paymentRows[0];

    if (!payment || payment.status !== 'success') throw new Error('Payment not refundable');

    const totalRefunded = (await client.query('SELECT SUM(amount) as total FROM refunds WHERE payment_id = $1', [refund.payment_id])).rows[0].total || 0;

    if (totalRefunded + refund.amount > payment.amount) throw new Error('Refund amount exceeds payment amount');

    const delay = randomInt(3000, 5000);
    await new Promise((resolve) => setTimeout(resolve, delay));

    await client.query('UPDATE refunds SET status = $1, processed_at = $2 WHERE id = $3', ['processed', new Date(), refundId]);

    if (totalRefunded + refund.amount === payment.amount) {
      await client.query('UPDATE payments SET status = $1 WHERE id = $2', ['refunded', refund.payment_id]);
    }

    await webhookQueue.add({ merchantId: refund.merchant_id, event: 'refund.processed', payload: refund });
  } catch (err) {
    console.error('Error processing refund job:', err);
  } finally {
    client.release();
  }
};

module.exports = { processRefundJob };
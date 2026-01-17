const pool = require('../config/db');
const Bull = require('bull');

const paymentQueue = new Bull('paymentQueue', { redis: { port: 6379, host: 'redis' } });
const webhookQueue = new Bull('webhookQueue', { redis: { port: 6379, host: 'redis' } });
const refundQueue = new Bull('refundQueue', { redis: { port: 6379, host: 'redis' } });

const getTestMerchant = async (req, res) => {
    try {
        const email = process.env.TEST_MERCHANT_EMAIL || 'test@example.com';
        const result = await pool.query('SELECT * FROM merchants WHERE email = $1', [email]);

        if (result.rows.length > 0) {
            const m = result.rows[0];
            res.status(200).json({
                id: m.id,
                email: m.email,
                api_key: m.api_key,
                api_secret: m.api_secret,
                seeded: true
            });
        } else {
            res.status(404).json({ error: 'Test merchant not found' });
        }
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

async function getJobQueueStatus(req, res) {
    try {
        const paymentStats = await paymentQueue.getJobCounts();
        const webhookStats = await webhookQueue.getJobCounts();
        const refundStats = await refundQueue.getJobCounts();

        const totalPending = paymentStats.waiting + webhookStats.waiting + refundStats.waiting;
        const totalProcessing = paymentStats.active + webhookStats.active + refundStats.active;
        const totalCompleted = paymentStats.completed + webhookStats.completed + refundStats.completed;
        const totalFailed = paymentStats.failed + webhookStats.failed + refundStats.failed;

        const workerStatus = totalProcessing > 0 ? 'running' : 'stopped';

        return res.status(200).json({
            pending: totalPending,
            processing: totalProcessing,
            completed: totalCompleted,
            failed: totalFailed,
            worker_status: workerStatus
        });
    } catch (err) {
        console.error('Error fetching job queue status:', err);
        return res.status(500).json({
            error: {
                code: 'INTERNAL_SERVER_ERROR',
                description: 'An error occurred while fetching job queue status'
            }
        });
    }
}

module.exports = { getTestMerchant, getJobQueueStatus };

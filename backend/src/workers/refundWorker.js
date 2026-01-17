const Bull = require('bull');
const { processRefundJob } = require('../jobs/processRefundJob');
const refundQueue = new Bull('refundQueue', { redis: { port: 6379, host: 'redis' } });

refundQueue.process(async (job) => {
  await processRefundJob(job.data);
});

console.log('Refund Worker is running...');
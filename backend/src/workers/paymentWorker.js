const Bull = require('bull');
const { processPaymentJob } = require('../jobs/processPaymentJob');
const paymentQueue = new Bull('paymentQueue', { redis: { port: 6379, host: 'redis' } });

paymentQueue.process(async (job) => {
  await processPaymentJob(job.data);
});

console.log('Payment Worker is running...');
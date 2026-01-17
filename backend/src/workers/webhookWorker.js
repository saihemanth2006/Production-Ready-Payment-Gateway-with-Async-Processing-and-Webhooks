const Bull = require('bull');
const { deliverWebhookJob } = require('../jobs/deliverWebhookJob');
const webhookQueue = new Bull('webhookQueue', { redis: { port: 6379, host: 'redis' } });

webhookQueue.process(async (job) => {
  await deliverWebhookJob(job.data);
});

console.log('Webhook Worker is running...');
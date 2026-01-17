const crypto = require('crypto');

function generateWebhookSignature(payload, webhookSecret) {
    const hmac = crypto.createHmac('sha256', webhookSecret);
    hmac.update(JSON.stringify(payload));
    return hmac.digest('hex');
}

module.exports = { generateWebhookSignature };
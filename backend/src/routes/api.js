const express = require('express');
const router = express.Router();
const healthController = require('../controllers/healthController');
const orderController = require('../controllers/orderController');
const paymentController = require('../controllers/paymentController');
const testController = require('../controllers/testController');
const authenticate = require('../middleware/auth');

// Health
router.get('/health', healthController.getHealth);

// Test
router.get('/api/v1/test/merchant', testController.getTestMerchant);
router.get('/api/v1/test/jobs/status', testController.getJobQueueStatus);

// Orders
router.post('/api/v1/orders', authenticate, orderController.createOrder);
router.get('/api/v1/orders/:order_id', authenticate, orderController.getOrder);
router.get('/api/v1/orders/:order_id/public', orderController.getOrderPublic);

// Payments
router.post('/api/v1/payments', authenticate, paymentController.createPayment);
router.post('/api/v1/payments/public', paymentController.createPaymentPublic);
router.post('/api/v1/payments/:payment_id/capture', authenticate, paymentController.capturePayment);
router.post('/api/v1/payments/:payment_id/refunds', authenticate, paymentController.createRefund);

router.get('/api/v1/payments/:payment_id', authenticate, paymentController.getPayment);
router.get('/api/v1/payments', authenticate, paymentController.listPayments);
router.get('/api/v1/payments/:payment_id/public', paymentController.getPaymentPublic);
router.get('/api/v1/refunds/:refund_id', authenticate, paymentController.getRefund);

module.exports = router;

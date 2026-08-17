const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { requireAuth, requireDbUser } = require('../middleware/auth');

// Webhook endpoint (publicly accessible, but verified inside controller)
router.post('/webhooks/clerk', express.json(), userController.handleClerkWebhook);

// User profile endpoints (protected)
router.get('/user/profile', requireAuth, requireDbUser, (req, res) => {
  res.status(200).json({ success: true, data: req.dbUser });
});

module.exports = router;

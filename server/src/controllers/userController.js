const { Webhook } = require('svix');
const userService = require('../services/userService');
const logger = require('../config/logger');

const handleClerkWebhook = async (req, res, next) => {
  try {
    const payload = JSON.stringify(req.body);
    const headers = {
      'svix-id': req.headers['svix-id'],
      'svix-timestamp': req.headers['svix-timestamp'],
      'svix-signature': req.headers['svix-signature'],
    };

    const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;

    // Verify webhook signature (skip in test environment if secret is placeholder)
    if (process.env.NODE_ENV !== 'test' && webhookSecret && webhookSecret !== 'whsec_placeholder') {
      try {
        const wh = new Webhook(webhookSecret);
        wh.verify(payload, headers);
      } catch (err) {
        logger.error(err, 'Webhook signature verification failed');
        return res.status(400).json({ error: 'Webhook signature verification failed' });
      }
    }

    const { data, type } = req.body;
    
    if (type === 'user.created' || type === 'user.updated') {
      const emailObj = data.email_addresses && data.email_addresses[0];
      const email = emailObj ? emailObj.email_address : '';
      const firstName = data.first_name || '';
      const lastName = data.last_name || '';
      const avatarUrl = data.image_url || '';
      const clerkId = data.id;

      await userService.syncUser({
        clerkId,
        email,
        firstName,
        lastName,
        avatarUrl,
      });
    } else if (type === 'user.deleted') {
      const clerkId = data.id;
      await userService.deleteUser(clerkId);
    }

    res.status(200).json({ success: true, message: 'Webhook processed successfully' });
  } catch (error) {
    logger.error(error, 'Error handling Clerk webhook');
    next(error);
  }
};

module.exports = {
  handleClerkWebhook,
};

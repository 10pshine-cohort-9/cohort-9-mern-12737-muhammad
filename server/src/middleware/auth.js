const { getAuth } = require('@clerk/express');
const { User } = require('../models');
const logger = require('../config/logger');

// Custom requireAuth middleware using Clerk getAuth helper
const requireAuth = (req, res, next) => {
  const auth = getAuth(req);
  if (!auth.userId) {
    logger.warn('Unauthorized request: No session userId found');
    return res.status(401).json({ error: 'Unauthorized: No session found' });
  }
  // Store auth information on req for downstream middlewares
  req.auth = auth;
  next();
};

// Resolve the internal DB user from Clerk's auth details
const requireDbUser = async (req, res, next) => {
  try {
    const clerkId = req.auth.userId;
    if (!clerkId) {
      return res.status(401).json({ error: 'Unauthorized: No Clerk user ID found' });
    }

    let dbUser = await User.findOne({ where: { clerkId } });
    
    // Fallback: If webhook hasn't created the user yet, create it on demand
    // using placeholder info (will sync fully via webhook later)
    if (!dbUser) {
      logger.warn({ clerkId }, 'User not found in DB, attempting on-demand sync');
      dbUser = await User.create({
        clerkId,
        email: `sync-pending-${clerkId}@temporary.clerk.dev`,
      });
    }

    req.dbUser = dbUser;
    req.userId = dbUser.id;
    next();
  } catch (error) {
    logger.error(error, 'Error in requireDbUser middleware');
    next(error);
  }
};

module.exports = {
  requireAuth,
  requireDbUser,
};

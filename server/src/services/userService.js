const { User } = require('../models');
const logger = require('../config/logger');

// Sync user details from Clerk to local MySQL database
const syncUser = async ({ clerkId, email, firstName, lastName, avatarUrl }) => {
  logger.info({ clerkId, email }, 'Syncing user from Clerk webhook');
  
  const [user, created] = await User.findOrCreate({
    where: { clerkId },
    defaults: { email, firstName, lastName, avatarUrl },
  });

  if (!created) {
    user.email = email;
    user.firstName = firstName;
    user.lastName = lastName;
    user.avatarUrl = avatarUrl;
    await user.save();
    logger.info({ clerkId }, 'User updated in DB');
  } else {
    logger.info({ clerkId }, 'User created in DB');
  }

  return user;
};

// Delete user from local database when deleted on Clerk
const deleteUser = async (clerkId) => {
  logger.info({ clerkId }, 'Deleting user from DB');
  const user = await User.findOne({ where: { clerkId } });
  if (user) {
    await user.destroy();
    logger.info({ clerkId }, 'User successfully deleted from DB');
  }
};

module.exports = {
  syncUser,
  deleteUser,
};

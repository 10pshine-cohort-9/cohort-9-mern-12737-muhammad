const { Folder, Note } = require('../models');
const logger = require('../config/logger');

// Retrieve all folders for a specific user, including note counts
const getFolders = async (userId) => {
  return await Folder.findAll({
    where: { userId },
    include: [{
      model: Note,
      as: 'notes',
      attributes: ['id']
    }],
    order: [['name', 'ASC']]
  });
};

// Create a new folder/directory
const createFolder = async (userId, name) => {
  logger.info({ userId, name }, 'Creating new folder');
  return await Folder.create({
    userId,
    name
  });
};

// Update/Rename a folder
const updateFolder = async (userId, id, name) => {
  logger.info({ userId, id, name }, 'Updating folder name');
  const folder = await Folder.findOne({ where: { id, userId } });
  if (!folder) {
    const err = new Error('Folder not found');
    err.statusCode = 404;
    throw err;
  }
  folder.name = name;
  await folder.save();
  return folder;
};

// Delete a folder
const deleteFolder = async (userId, id) => {
  logger.info({ userId, id }, 'Deleting folder');
  const folder = await Folder.findOne({ where: { id, userId } });
  if (!folder) {
    const err = new Error('Folder not found');
    err.statusCode = 404;
    throw err;
  }
  await folder.destroy();
  return { success: true };
};

module.exports = {
  getFolders,
  createFolder,
  updateFolder,
  deleteFolder
};

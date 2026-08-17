const folderService = require('../services/folderService');

const getFolders = async (req, res, next) => {
  try {
    const folders = await folderService.getFolders(req.userId);
    res.status(200).json({ success: true, data: folders });
  } catch (error) {
    next(error);
  }
};

const createFolder = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, error: 'Folder name is required' });
    }
    const folder = await folderService.createFolder(req.userId, name);
    
    const io = req.app?.get('io');
    if (io) io.to(`user_${req.userId}`).emit('folders_changed', { action: 'create', folderId: folder.id });

    res.status(201).json({ success: true, data: folder });
  } catch (error) {
    next(error);
  }
};

const updateFolder = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, error: 'Folder name is required' });
    }
    const folder = await folderService.updateFolder(req.userId, req.params.id, name);
    
    const io = req.app?.get('io');
    if (io) io.to(`user_${req.userId}`).emit('folders_changed', { action: 'update', folderId: folder.id });

    res.status(200).json({ success: true, data: folder });
  } catch (error) {
    next(error);
  }
};

const deleteFolder = async (req, res, next) => {
  try {
    await folderService.deleteFolder(req.userId, req.params.id);
    
    const io = req.app?.get('io');
    if (io) io.to(`user_${req.userId}`).emit('folders_changed', { action: 'delete', folderId: req.params.id });

    res.status(200).json({ success: true, message: 'Folder deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getFolders,
  createFolder,
  updateFolder,
  deleteFolder
};

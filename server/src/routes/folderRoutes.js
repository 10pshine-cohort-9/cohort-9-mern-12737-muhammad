const express = require('express');
const router = express.Router();
const folderController = require('../controllers/folderController');
const { requireAuth, requireDbUser } = require('../middleware/auth');

// Protect all folder routes with Clerk auth and map to MySQL user ID
router.use(requireAuth);
router.use(requireDbUser);

const { folderCreateValidator, folderUpdateValidator } = require('../middleware/validators');

router.get('/', folderController.getFolders);
router.post('/', express.json(), folderCreateValidator, folderController.createFolder);
router.put('/:id', express.json(), folderUpdateValidator, folderController.updateFolder);
router.delete('/:id', folderController.deleteFolder);

module.exports = router;

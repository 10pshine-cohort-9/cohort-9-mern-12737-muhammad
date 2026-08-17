const express = require('express');
const router = express.Router();
const noteController = require('../controllers/noteController');
const { requireAuth, requireDbUser } = require('../middleware/auth');

// Protect all note routes with Clerk auth and map to MySQL user ID
router.use(requireAuth);
router.use(requireDbUser);

const { noteCreateValidator, noteUpdateValidator } = require('../middleware/validators');

router.get('/', noteController.getNotes);
router.get('/search', noteController.searchNotes);
router.post('/import', express.json(), noteController.importNote);
router.get('/:id', noteController.getNoteById);
router.get('/:id/export', noteController.exportNote);
router.post('/', express.json(), noteCreateValidator, noteController.createNote);
router.put('/:id', express.json(), noteUpdateValidator, noteController.updateNote);
router.delete('/:id', noteController.deleteNote);

module.exports = router;

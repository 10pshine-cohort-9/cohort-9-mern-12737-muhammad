const { body, param, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMsg = errors.array().map(e => e.msg).join(', ');
    return res.status(400).json({ success: false, error: errorMsg, errors: errors.array() });
  }
  next();
};

const noteCreateValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 255 })
    .withMessage('Title must be at most 255 characters'),
  body('content')
    .optional()
    .isString()
    .withMessage('Content must be a string'),
  body('isPinned')
    .optional()
    .isBoolean()
    .withMessage('isPinned must be a boolean'),
  body('folderId')
    .optional({ nullable: true })
    .custom((val) => val === null || Number.isInteger(val))
    .withMessage('folderId must be an integer or null'),
  handleValidationErrors
];

const noteUpdateValidator = [
  param('id')
    .isInt()
    .withMessage('ID must be an integer'),
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Title cannot be empty')
    .isLength({ max: 255 })
    .withMessage('Title must be at most 255 characters'),
  body('content')
    .optional()
    .isString()
    .withMessage('Content must be a string'),
  body('isPinned')
    .optional()
    .isBoolean()
    .withMessage('isPinned must be a boolean'),
  body('folderId')
    .optional({ nullable: true })
    .custom((val) => val === null || Number.isInteger(val))
    .withMessage('folderId must be an integer or null'),
  handleValidationErrors
];

const folderCreateValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Folder name is required')
    .isLength({ max: 100 })
    .withMessage('Folder name must be at most 100 characters'),
  handleValidationErrors
];

const folderUpdateValidator = [
  param('id')
    .isInt()
    .withMessage('ID must be an integer'),
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Folder name is required')
    .isLength({ max: 100 })
    .withMessage('Folder name must be at most 100 characters'),
  handleValidationErrors
];

module.exports = {
  noteCreateValidator,
  noteUpdateValidator,
  folderCreateValidator,
  folderUpdateValidator
};

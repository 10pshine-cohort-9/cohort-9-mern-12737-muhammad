const { Note } = require('../models');
const { Op } = require('sequelize');
const logger = require('../config/logger');

// Retrieve all notes for a specific user, ordered by pin status and update date
const getNotes = async (userId) => {
  return await Note.findAll({
    where: { userId },
    order: [
      ['isPinned', 'DESC'],
      ['updatedAt', 'DESC'],
    ],
  });
};

// Retrieve a single note by ID for a specific user
const getNoteById = async (userId, id) => {
  const note = await Note.findOne({ where: { id, userId } });
  if (!note) {
    const err = new Error('Note not found');
    err.statusCode = 404;
    throw err;
  }
  return note;
};

// Create a new note linked to a user
const createNote = async (userId, { title, content, isPinned, folderId }) => {
  logger.info({ userId, title }, 'Creating new note');
  return await Note.create({
    userId,
    title,
    content: content || '',
    isPinned: !!isPinned,
    folderId: folderId || null,
  });
};

// Update an existing note's title, content, pinned state, or folder ID
const updateNote = async (userId, id, { title, content, isPinned, folderId }) => {
  logger.info({ userId, id }, 'Updating note');
  const note = await getNoteById(userId, id);
  
  if (title !== undefined) note.title = title;
  if (content !== undefined) note.content = content;
  if (isPinned !== undefined) note.isPinned = !!isPinned;
  if (folderId !== undefined) note.folderId = folderId;

  await note.save();
  return note;
};

// Delete a note belonging to a user
const deleteNote = async (userId, id) => {
  logger.info({ userId, id }, 'Deleting note');
  const note = await getNoteById(userId, id);
  await note.destroy();
  return { success: true };
};

// Search notes by title or content matching query, with advanced filters
const searchNotes = async (userId, query, filters = {}) => {
  const whereClause = {
    userId,
  };

  if (query) {
    whereClause[Op.or] = [
      { title: { [Op.like]: `%${query}%` } },
      { content: { [Op.like]: `%${query}%` } },
    ];
  }

  if (filters.folderId !== undefined) {
    if (filters.folderId === 'standalone' || filters.folderId === null || filters.folderId === 'null') {
      whereClause.folderId = null;
    } else {
      whereClause.folderId = Number(filters.folderId);
    }
  }

  if (filters.isPinned !== undefined) {
    whereClause.isPinned = filters.isPinned === 'true' || filters.isPinned === true;
  }

  if (filters.startDate && filters.endDate) {
    whereClause.updatedAt = {
      [Op.between]: [new Date(filters.startDate), new Date(filters.endDate)],
    };
  } else if (filters.startDate) {
    whereClause.updatedAt = {
      [Op.gte]: new Date(filters.startDate),
    };
  } else if (filters.endDate) {
    whereClause.updatedAt = {
      [Op.lte]: new Date(filters.endDate),
    };
  }

  return await Note.findAll({
    where: whereClause,
    order: [
      ['isPinned', 'DESC'],
      ['updatedAt', 'DESC'],
    ],
  });
};

module.exports = {
  getNotes,
  getNoteById,
  createNote,
  updateNote,
  deleteNote,
  searchNotes,
};

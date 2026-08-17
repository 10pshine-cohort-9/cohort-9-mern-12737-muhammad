const sequelize = require('../config/database');
const User = require('./User');
const Note = require('./Note');
const Folder = require('./Folder');

// Setting up user-note relations
User.hasMany(Note, { foreignKey: 'userId', as: 'notes', onDelete: 'CASCADE' });
Note.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Setting up folder relations
User.hasMany(Folder, { foreignKey: 'userId', as: 'folders', onDelete: 'CASCADE' });
Folder.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Folder.hasMany(Note, { foreignKey: 'folderId', as: 'notes', onDelete: 'SET NULL' });
Note.belongsTo(Folder, { foreignKey: 'folderId', as: 'folder' });

module.exports = {
  sequelize,
  User,
  Note,
  Folder,
};

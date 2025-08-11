// src/models/index.js
const sequelize = require('../config/database');
const User = require('./User');
const Store = require('./Store');
const Rating = require('./Rating');

// Associations
User.hasMany(Rating, { foreignKey: 'userId', onDelete: 'CASCADE' });
Rating.belongsTo(User, { foreignKey: 'userId' });

Store.hasMany(Rating, { foreignKey: 'storeId', onDelete: 'CASCADE' });
Rating.belongsTo(Store, { foreignKey: 'storeId' });

Store.belongsTo(User, { as: 'owner', foreignKey: 'ownerId' });
User.hasMany(Store, { as: 'ownedStores', foreignKey: 'ownerId' });

module.exports = { sequelize, User, Store, Rating };

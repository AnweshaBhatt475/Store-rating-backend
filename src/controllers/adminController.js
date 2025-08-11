// src/controllers/adminController.js
const bcrypt = require('bcryptjs');
const { User, Store, Rating } = require('../models');
const { createUserSchema, createStoreSchema } = require('../utils/validators');
const { Op } = require('sequelize');

exports.createUser = async (req, res, next) => {
  try {
    const { error, value } = createUserSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });
    const exists = await User.findOne({ where: { email: value.email }});
    if (exists) return res.status(400).json({ message: 'Email already exists' });
    const hashed = await bcrypt.hash(value.password, 10);
    const user = await User.create({ ...value, password: hashed });
    const { password, ...publicUser } = user.toJSON();
    res.status(201).json(publicUser);
  } catch (err) { next(err); }
};

exports.createStore = async (req, res, next) => {
  try {
    const { error, value } = createStoreSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });
    // if ownerId provided verify exists and is owner role
    if (value.ownerId) {
      const owner = await User.findByPk(value.ownerId);
      if (!owner) return res.status(400).json({ message: 'Owner user not found' });
      if (owner.role !== 'owner') return res.status(400).json({ message: 'Provided ownerId is not a store owner' });
    }
    const store = await Store.create(value);
    res.status(201).json(store);
  } catch (err) { next(err); }
};

exports.dashboard = async (req, res, next) => {
  try {
    const totalUsers = await User.count();
    const totalStores = await Store.count();
    const totalRatings = await Rating.count();
    res.json({ totalUsers, totalStores, totalRatings });
  } catch (err) { next(err); }
};

function buildFilter(query) {
  const where = {};
  if (query.name) {
    where.name = { [Op.iLike]: `%${query.name}%` };
  }
  if (query.email) {
    where.email = { [Op.iLike]: `%${query.email}%` };
  }
  if (query.address) {
    where.address = { [Op.iLike]: `%${query.address}%` };
  }
  return where;
}

exports.listStores = async (req, res, next) => {
  try {
    const { sortBy = 'name', sortOrder = 'ASC', limit = 50, offset = 0 } = req.query;
    const where = buildFilter(req.query);
    // fetch stores with ratings included so we can compute avg
    const stores = await Store.findAll({
      where,
      include: [{ model: Rating, attributes: ['rating'] }],
      order: [[sortBy, sortOrder.toUpperCase()]],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
    const result = stores.map(s => {
      const ratings = s.Ratings || [];
      const avg = ratings.length ? (ratings.reduce((a,b)=>a+b.rating,0) / ratings.length) : null;
      return {
        id: s.id, name: s.name, email: s.email, address: s.address, ownerId: s.ownerId,
        avgRating: avg ? Number(avg.toFixed(2)) : null,
        ratingsCount: ratings.length
      };
    });
    res.json(result);
  } catch (err) { next(err); }
};

exports.listUsers = async (req, res, next) => {
  try {
    const { role, sortBy = 'name', sortOrder = 'ASC', limit = 50, offset = 0 } = req.query;
    const where = {};
    if (role) where.role = role;
    if (req.query.name) where.name = { [Op.iLike]: `%${req.query.name}%` };
    if (req.query.email) where.email = { [Op.iLike]: `%${req.query.email}%` };
    if (req.query.address) where.address = { [Op.iLike]: `%${req.query.address}%` };

    const users = await User.findAll({
      where,
      attributes: { exclude: ['password'] },
      order: [[sortBy, sortOrder.toUpperCase()]],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
    res.json(users);
  } catch (err) { next(err); }
};

exports.getUserDetails = async (req, res, next) => {
  try {
    const id = req.params.id;
    const user = await User.findByPk(id, { attributes: { exclude: ['password'] }});
    if (!user) return res.status(404).json({ message: 'User not found' });
    const json = user.toJSON();
    if (json.role === 'owner') {
      // compute rating(s) for stores owned by this owner
      const stores = await Store.findAll({ where: { ownerId: json.id }, include: [{ model: Rating, attributes: ['rating'] }] });
      const storesWithAvg = stores.map(s => {
        const ratings = s.Ratings || [];
        const avg = ratings.length ? (ratings.reduce((a,b)=>a+b.rating,0)/ratings.length) : null;
        return {
          id: s.id, name: s.name, address: s.address, avgRating: avg ? Number(avg.toFixed(2)) : null, ratingsCount: ratings.length
        };
      });
      json.ownedStores = storesWithAvg;
    }
    res.json(json);
  } catch (err) { next(err); }
};

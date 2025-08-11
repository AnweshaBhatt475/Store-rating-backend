// src/controllers/storeController.js
const { Store, Rating } = require('../models');
const { Op } = require('sequelize');

function buildFilter(query) {
  const where = {};
  if (query.name) where.name = { [Op.iLike]: `%${query.name}%` };
  if (query.address) where.address = { [Op.iLike]: `%${query.address}%` };
  return where;
}

exports.getStores = async (req, res, next) => {
  try {
    const { sortBy = 'name', sortOrder = 'ASC', limit = 50, offset = 0 } = req.query;
    const where = buildFilter(req.query);
    const stores = await Store.findAll({
      where,
      include: [{ model: Rating, attributes: ['rating','userId'] }],
      order: [[sortBy, sortOrder.toUpperCase()]],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
    const result = stores.map(s => {
      const ratings = s.Ratings || [];
      const avg = ratings.length ? (ratings.reduce((a,b)=>a+b.rating,0)/ratings.length) : null;
      const userRating = req.user ? ratings.find(r => r.userId === req.user.id) : null;
      return {
        id: s.id,
        name: s.name,
        address: s.address,
        email: s.email,
        avgRating: avg ? Number(avg.toFixed(2)) : null,
        ratingsCount: ratings.length,
        userSubmittedRating: userRating ? userRating.rating : null
      };
    });
    res.json(result);
  } catch (err) { next(err); }
};

exports.getStore = async (req, res, next) => {
  try {
    const id = req.params.id;
    const store = await Store.findByPk(id, { include: [{ model: Rating, attributes: ['rating','userId'] }] });
    if (!store) return res.status(404).json({ message: 'Store not found' });
    const ratings = store.Ratings || [];
    const avg = ratings.length ? (ratings.reduce((a,b)=>a+b.rating,0)/ratings.length) : null;
    const userRating = req.user ? ratings.find(r => r.userId === req.user.id) : null;
    res.json({
      id: store.id, name: store.name, address: store.address, email: store.email,
      avgRating: avg ? Number(avg.toFixed(2)) : null,
      ratingsCount: ratings.length,
      userSubmittedRating: userRating ? userRating.rating : null
    });
  } catch (err) { next(err); }
};

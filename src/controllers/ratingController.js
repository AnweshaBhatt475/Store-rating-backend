// src/controllers/ratingController.js
const { Rating, Store } = require('../models');
const { ratingSchema } = require('../utils/validators');

exports.submitOrUpdateRating = async (req, res, next) => {
  try {
    const { error, value } = ratingSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });
    const storeId = req.params.id;
    const store = await Store.findByPk(storeId);
    if (!store) return res.status(404).json({ message: 'Store not found' });
    // upsert: if user already rated -> update, else create
    let rating = await Rating.findOne({ where: { userId: req.user.id, storeId } });
    if (rating) {
      rating.rating = value.rating;
      await rating.save();
    } else {
      rating = await Rating.create({ userId: req.user.id, storeId, rating: value.rating });
    }
    // compute new average
    const ratings = await Rating.findAll({ where: { storeId } });
    const avg = ratings.length ? (ratings.reduce((a,b)=>a+b.rating,0)/ratings.length) : null;
    res.json({ message: 'Rating saved', rating: rating, storeAvgRating: avg ? Number(avg.toFixed(2)) : null });
  } catch (err) { next(err); }
};

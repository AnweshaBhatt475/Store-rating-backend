// src/controllers/ownerController.js
const { Store, Rating, User } = require('../models');

exports.ownerDashboard = async (req, res, next) => {
  try {
    // fetch stores owned by this owner
    const stores = await Store.findAll({ where: { ownerId: req.user.id } });
    const result = [];
    for (const s of stores) {
      const ratings = await Rating.findAll({ where: { storeId: s.id }, include: [{ model: User, attributes: ['id','name','email','address'] }] });
      const avg = ratings.length ? (ratings.reduce((a,b)=>a+b.rating,0) / ratings.length) : null;
      const users = ratings.map(r => ({
        userId: r.userId,
        name: r.User?.name,
        email: r.User?.email,
        address: r.User?.address,
        rating: r.rating,
        ratedAt: r.createdAt
      }));
      result.push({
        storeId: s.id,
        storeName: s.name,
        avgRating: avg ? Number(avg.toFixed(2)) : null,
        ratingsCount: ratings.length,
        users
      });
    }
    res.json({ stores: result });
  } catch (err) { next(err); }
};

// src/middlewares/authMiddleware.js
const jwt = require('jsonwebtoken');
require('dotenv').config();
const { User } = require('../models');

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authorization header missing' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    // attach user minimal info
    const user = await User.findByPk(payload.id, { attributes: ['id','email','role','name'] });
    if (!user) return res.status(401).json({ message: 'User not found' });
    req.user = { id: user.id, role: user.role, email: user.email, name: user.name };
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

module.exports = authMiddleware;

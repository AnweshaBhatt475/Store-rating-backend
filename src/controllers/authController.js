// src/controllers/authController.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();
const { User } = require('../models');
const { registerSchema, loginSchema, changePasswordSchema } = require('../utils/validators');

const createToken = (user) => {
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

exports.register = async (req, res, next) => {
  try {
    const { error, value } = registerSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });
    const existing = await User.findOne({ where: { email: value.email } });
    if (existing) return res.status(400).json({ message: 'Email already in use' });
    const hashed = await bcrypt.hash(value.password, 10);
    const user = await User.create({ ...value, password: hashed, role: 'user' });
    return res.status(201).json({ id: user.id, name: user.name, email: user.email, role: user.role });
  } catch (err) { next(err); }
};

exports.login = async (req, res, next) => {
  try {
    const { error, value } = loginSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });
    const user = await User.findOne({ where: { email: value.email }});
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });
    const ok = await bcrypt.compare(value.password, user.password);
    if (!ok) return res.status(400).json({ message: 'Invalid credentials' });
    const token = createToken(user);
    return res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role }});
  } catch (err) { next(err); }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { error, value } = changePasswordSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.message });
    const user = await User.findByPk(req.user.id);
    const ok = await bcrypt.compare(value.oldPassword, user.password);
    if (!ok) return res.status(400).json({ message: 'Old password incorrect' });
    const hashed = await bcrypt.hash(value.newPassword, 10);
    user.password = hashed;
    await user.save();
    res.json({ message: 'Password updated' });
  } catch (err) { next(err); }
};

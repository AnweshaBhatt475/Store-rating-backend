// src/utils/validators.js
const Joi = require('joi');

const nameRule = Joi.string().min(20).max(60)
  .messages({
    'string.min': 'Name must be at least 20 characters.',
    'string.max': 'Name must be at most 60 characters.'
  });

const passwordRule = Joi.string()
  .min(8)
  .max(16)
  .pattern(new RegExp('(?=.*[A-Z])')) // at least one uppercase
  .pattern(new RegExp('[!@#$%^&*(),.?":{}|<>]')) // at least one special char
  .messages({
    'string.min': 'Password must be at least 8 characters',
    'string.max': 'Password must be at most 16 characters',
    'string.pattern.base': 'Password must include at least one uppercase letter and one special character'
  });

module.exports = {
  registerSchema: Joi.object({
    name: nameRule.required(),
    email: Joi.string().email().required(),
    address: Joi.string().max(400).allow('', null),
    password: passwordRule.required()
  }),
  loginSchema: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),
  createUserSchema: Joi.object({
    name: nameRule.required(),
    email: Joi.string().email().required(),
    address: Joi.string().max(400).allow('', null),
    password: passwordRule.required(),
    role: Joi.string().valid('admin','user','owner').required()
  }),
  createStoreSchema: Joi.object({
    name: Joi.string().min(3).max(120).required(),
    email: Joi.string().email().allow('', null),
    address: Joi.string().max(400).allow('', null),
    ownerId: Joi.string().guid({ version: ['uuidv4'] }).allow(null)
  }),
  ratingSchema: Joi.object({
    rating: Joi.number().integer().min(1).max(5).required()
  }),
  changePasswordSchema: Joi.object({
    oldPassword: Joi.string().required(),
    newPassword: passwordRule.required()
  })
};

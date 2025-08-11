// src/routes/ratings.js
const express = require('express');
const router = express.Router();
const ratingController = require('../controllers/ratingController');
const authMiddleware = require('../middlewares/authMiddleware');

router.post('/stores/:id/rate', authMiddleware, ratingController.submitOrUpdateRating);

module.exports = router;

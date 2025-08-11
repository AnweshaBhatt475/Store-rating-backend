// src/routes/stores.js
const express = require('express');
const router = express.Router();
const storeController = require('../controllers/storeController');
const authMiddleware = require('../middlewares/authMiddleware');

// public listing (but user's submitted rating requires auth if they want it)
router.get('/', (req, res, next) => {
  // optionally allow user to attach token to get user's submitted rating
  if (req.headers.authorization) {
    return authMiddleware(req, res, () => storeController.getStores(req, res, next));
  }
  return storeController.getStores(req, res, next);
});

router.get('/:id', (req, res, next) => {
  if (req.headers.authorization) {
    return authMiddleware(req, res, () => storeController.getStore(req, res, next));
  }
  return storeController.getStore(req, res, next);
});

module.exports = router;

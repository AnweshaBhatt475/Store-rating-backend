// src/routes/owner.js
const express = require('express');
const router = express.Router();
const ownerController = require('../controllers/ownerController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');

router.use(authMiddleware, roleMiddleware('owner'));
router.get('/dashboard', ownerController.ownerDashboard);

module.exports = router;

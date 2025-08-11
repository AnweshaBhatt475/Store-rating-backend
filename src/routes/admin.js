// src/routes/admin.js
const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');

router.use(authMiddleware, roleMiddleware('admin'));

router.post('/create-user', adminController.createUser);
router.post('/create-store', adminController.createStore);
router.get('/dashboard', adminController.dashboard);
router.get('/stores', adminController.listStores);
router.get('/users', adminController.listUsers);
router.get('/user/:id', adminController.getUserDetails);

module.exports = router;

const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { verifyToken, verifyAdmin } = require('../middlewares/auth');

router.get('/', verifyToken, verifyAdmin, userController.getUsers);

module.exports = router;

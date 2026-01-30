const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const {
  createNotification,
  getUserNotifications,
  markAsRead,
  markAllAsRead
} = require('../controllers/notificationController');

// Protected routes
router.use(protect);

router.route('/')
  .get(getUserNotifications)
  .post(createNotification);

router.put('/mark-all-read', markAllAsRead);
router.put('/:id/read', markAsRead);

module.exports = router; 
import express from 'express';
import isAuthenticated from '../middlewares/isAuthenticated.js';
import {
  createNotification,
  getUserNotifications,
  markAsRead,
  markAllAsRead
} from '../controllers/notificationController.js';

const router = express.Router();

// Protected routes - all routes require authentication
router.use(isAuthenticated);

// Get user notifications and create new notification
router.route('/')
  .get(getUserNotifications)
  .post(createNotification);

// Mark notifications as read
router.route('/mark-all-read')
  .put(markAllAsRead);

router.route('/:id/read')
  .put(markAsRead);

export default router;
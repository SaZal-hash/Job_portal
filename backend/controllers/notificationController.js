import { Notification } from '../models/notification.js';

// Create a new notification
export const createNotification = async (req, res) => {
  try {
    const { recipient, message, type, jobApplication } = req.body;
    
    const notification = await Notification.create({
      recipient,
      message,
      type,
      jobApplication
    });

    res.status(201).json({
      notification,
      success: true,
      message: 'Notification created successfully'
    });
  } catch (error) {
    console.error('Error creating notification:', error);
    res.status(500).json({
      message: "Error creating notification",
      success: false
    });
  }
};

// Get notifications for a user
export const getUserNotifications = async (req, res) => {
  try {
    if (!req.id) {
      return res.status(401).json({
        message: "User ID not found in request",
        success: false
      });
    }

    const notifications = await Notification.find({ 
      recipient: req.id,
      read: false // Only get unread notifications
    })
      .sort({ createdAt: -1 })
      .populate('recipient', 'fullname email')
      .populate({
        path: 'jobApplication',
        populate: {
          path: 'job',
          select: 'title company',
          populate: {
            path: 'company',
            select: 'name'
          }
        }
      })
      .lean();
    
    return res.status(200).json({
      notifications,
      success: true,
      message: 'Notifications fetched successfully',
      count: notifications.length
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return res.status(500).json({
      message: "Error fetching notifications",
      success: false,
      error: error.message
    });
  }
};

// Mark notification as read
export const markAsRead = async (req, res) => {
  try {
    if (!req.id) {
      return res.status(401).json({
        message: "User ID not found in request",
        success: false
      });
    }

    const notification = await Notification.findById(req.params.id)
      .populate('recipient', 'fullname email')
      .populate({
        path: 'jobApplication',
        populate: {
          path: 'job',
          select: 'title company',
          populate: {
            path: 'company',
            select: 'name'
          }
        }
      });
    
    if (!notification) {
      return res.status(404).json({
        message: "Notification not found",
        success: false
      });
    }

    if (notification.recipient._id.toString() !== req.id) {
      return res.status(403).json({
        message: "Not authorized to access this notification",
        success: false
      });
    }

    // Delete the notification instead of marking it as read
    await Notification.findByIdAndDelete(notification._id);

    // Fetch remaining unread notifications
    const notifications = await Notification.find({ 
      recipient: req.id,
      read: false
    })
      .sort({ createdAt: -1 })
      .populate('recipient', 'fullname email')
      .populate({
        path: 'jobApplication',
        populate: {
          path: 'job',
          select: 'title company',
          populate: {
            path: 'company',
            select: 'name'
          }
        }
      })
      .lean();

    return res.status(200).json({
      success: true,
      message: 'Notification removed',
      notifications
    });
  } catch (error) {
    console.error('Error removing notification:', error);
    return res.status(500).json({
      message: "Error removing notification",
      success: false,
      error: error.message
    });
  }
};

// Mark all notifications as read
export const markAllAsRead = async (req, res) => {
  try {
    if (!req.id) {
      return res.status(401).json({
        message: "User ID not found in request",
        success: false
      });
    }

    // Delete all notifications for the user
    const result = await Notification.deleteMany({
      recipient: req.id,
      read: false
    });

    return res.status(200).json({
      success: true,
      message: "All notifications removed",
      count: result.deletedCount,
      notifications: [] // Return empty array since all notifications are deleted
    });
  } catch (error) {
    console.error('Error removing all notifications:', error);
    return res.status(500).json({
      message: "Error removing all notifications",
      success: false,
      error: error.message
    });
  }
}; 
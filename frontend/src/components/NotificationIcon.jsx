import React, { useState, useEffect, useCallback } from 'react';
import { Bell } from 'lucide-react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { format } from 'date-fns';
import { toast } from 'sonner';

const NotificationIcon = () => {
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const { user } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchNotifications = useCallback(async () => {
    if (!user?._id) {
      console.log('No user ID found, skipping fetch');
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      console.log('Fetching notifications for user:', user._id);

      const { data } = await axios.get('http://localhost:3001/api/v1/notifications', {
        withCredentials: true
      });
      
      console.log('Raw notification response:', data);
      
      if (data.success) {
        console.log('Setting notifications:', data.notifications);
        const sortedNotifications = (data.notifications || []).sort((a, b) => 
          new Date(b.createdAt) - new Date(a.createdAt)
        );
        setNotifications(sortedNotifications);
        
        const unreadCount = sortedNotifications.filter(n => !n.read).length;
        if (unreadCount > 0) {
          document.title = `(${unreadCount}) Job Portal - New Notifications`;
        } else {
          document.title = 'Job Portal';
        }
      } else {
        console.error('Failed to fetch notifications:', data);
        setError(data.message || 'Failed to fetch notifications');
      }
    } catch (error) {
      console.error('Error fetching notifications:', error.response?.data || error);
      setError(error.response?.data?.message || 'Failed to fetch notifications');
      if (error.response?.status === 401) {
        console.log('Authentication error, user might need to log in again');
      }
    } finally {
      setLoading(false);
    }
  }, [user?._id]);

  const markAsRead = async (id) => {
    try {
      console.log('Marking notification as read:', id);
      const { data } = await axios.put(`http://localhost:3001/api/v1/notifications/${id}/read`, {}, {
        withCredentials: true
      });
      
      if (data.success) {
        console.log('Successfully marked as read');
        await fetchNotifications();
        toast.success('Notification marked as read');
      }
    } catch (error) {
      console.error('Error marking notification as read:', error.response?.data || error);
      toast.error(error.response?.data?.message || 'Failed to mark notification as read');
    }
  };

  const markAllAsRead = async () => {
    try {
      console.log('Marking all notifications as read');
      const { data } = await axios.put('http://localhost:3001/api/v1/notifications/mark-all-read', {}, {
        withCredentials: true
      });
      
      if (data.success) {
        console.log('Successfully marked all as read');
        setNotifications(data.notifications || []);
        document.title = 'Job Portal';
        toast.success('All notifications marked as read');
      }
    } catch (error) {
      console.error('Error marking all notifications as read:', error.response?.data || error);
      toast.error(error.response?.data?.message || 'Failed to mark all notifications as read');
    }
  };

  useEffect(() => {
    if (user?._id) {
      console.log('User logged in, initializing notifications for user:', user._id);
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 3000); // Refresh every 3 seconds
      return () => {
        clearInterval(interval);
        document.title = 'Job Portal';
      };
    } else {
      console.log('No user logged in, clearing notifications');
      setNotifications([]);
      document.title = 'Job Portal';
    }
  }, [user?._id, fetchNotifications]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showDropdown && !event.target.closest('.notification-container')) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showDropdown]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const formatNotificationTime = (date) => {
    const now = new Date();
    const notificationDate = new Date(date);
    const diffInMinutes = Math.floor((now - notificationDate) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    return format(notificationDate, 'MMM d, yyyy h:mm a');
  };

  return (
    <div className="relative notification-container">
      <button
        className="p-2 hover:bg-gray-100 rounded-full relative"
        onClick={() => {
          setShowDropdown(!showDropdown);
          if (!showDropdown) {
            fetchNotifications(); // Fetch fresh notifications when opening dropdown
          }
        }}
      >
        <Bell className="h-6 w-6" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {showDropdown && (
        <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
          <div className="p-4 border-b border-gray-200 flex justify-between items-center">
            <h3 className="font-semibold">Notifications</h3>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                Mark all as read
              </button>
            )}
          </div>
          <div className="max-h-[80vh] overflow-y-auto">
            {loading && notifications.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                Loading notifications...
              </div>
            ) : error ? (
              <div className="p-4 text-center text-red-500">
                {error}
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                No notifications
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification._id}
                  className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors duration-200 ${
                    !notification.read ? 'bg-blue-50' : ''
                  }`}
                  onClick={() => markAsRead(notification._id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-sm text-gray-800">{notification.message}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatNotificationTime(notification.createdAt)}
                      </p>
                    </div>
                    {!notification.read && (
                      <span className="h-2 w-2 bg-blue-600 rounded-full mt-1 animate-pulse"></span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationIcon;
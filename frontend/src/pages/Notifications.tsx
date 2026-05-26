import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, CheckCircle, AlertCircle, Info, Clock, Trash2, CheckCheck } from 'lucide-react';
import { Card, Button } from '../components/UI';
import client from '../api/client';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
  isRead: boolean;
  createdAt: string;
}

const Notifications: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await client.get('/notifications');
      setNotifications(res.data || []);
    } catch (err) {
      console.error('Failed to fetch notifications');
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      await client.patch(`/notifications/${notificationId}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.error('Failed to mark as read');
    }
  };

  const markAllAsRead = async () => {
    const unread = notifications.filter((n) => !n.isRead);
    for (const n of unread) {
      await markAsRead(n.id);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'SUCCESS':
        return <CheckCircle size={20} className="text-success" />;
      case 'WARNING':
        return <AlertCircle size={20} className="text-warning" />;
      case 'ERROR':
        return <AlertCircle size={20} className="text-error" />;
      default:
        return <Info size={20} className="text-primary" />;
    }
  };

  const getBgColor = (type: string) => {
    switch (type) {
      case 'SUCCESS':
        return 'bg-success/10';
      case 'WARNING':
        return 'bg-warning/10';
      case 'ERROR':
        return 'bg-error/10';
      default:
        return 'bg-primary/10';
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-3xl"
    >
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-headline text-3xl font-bold text-text-main">Notifications</h1>
          <p className="text-text-muted">
            {unreadCount > 0 ? `${unreadCount} unread notifications` : 'No new notifications'}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" onClick={markAllAsRead} className="h-10 px-4 text-sm">
            <CheckCheck size={18} />
            Mark All Read
          </Button>
        )}
      </div>

      {/* Notifications List */}
      <Card className="overflow-hidden p-0">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="py-16 text-center text-text-muted">
            <Bell size={48} className="mx-auto mb-4 opacity-30" />
            <p className="text-lg font-medium">No notifications</p>
            <p className="text-sm">You're all caught up!</p>
          </div>
        ) : (
          <div className="divide-y divide-surface-border/60">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`flex items-start gap-4 p-4 transition-colors sm:p-6 ${
                  notification.isRead ? 'bg-transparent' : 'bg-primary-soft/30'
                }`}
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${getBgColor(
                    notification.type
                  )}`}
                >
                  {getIcon(notification.type)}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className={`font-semibold ${notification.isRead ? 'text-text-main' : 'text-text-main'}`}>
                      {notification.title}
                    </p>
                    <span className="flex shrink-0 items-center gap-1 text-xs text-text-muted">
                      <Clock size={12} />
                      {new Date(notification.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-text-muted">{notification.message}</p>

                  {!notification.isRead && (
                    <button
                      onClick={() => markAsRead(notification.id)}
                      className="mt-3 text-xs font-medium text-primary hover:underline"
                    >
                      Mark as read
                    </button>
                  )}
                </div>

                {!notification.isRead && (
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-primary" />
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </motion.div>
  );
};

export default Notifications;

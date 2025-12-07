import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, Check, Calendar, X, Gift, Info, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { format } from 'date-fns';

const typeConfig = {
  booking_confirmed: { icon: Check, color: 'bg-green-100 text-green-600' },
  booking_cancelled: { icon: X, color: 'bg-red-100 text-red-600' },
  reminder: { icon: Calendar, color: 'bg-blue-100 text-blue-600' },
  promo: { icon: Gift, color: 'bg-purple-100 text-purple-600' },
  general: { icon: Info, color: 'bg-stone-100 text-stone-600' },
};

function NotificationItem({ notification, onMarkRead }) {
  const config = typeConfig[notification.type] || typeConfig.general;
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-4 rounded-xl border ${notification.is_read ? 'bg-white border-stone-100' : 'bg-stone-50 border-stone-200'}`}
    >
      <div className="flex gap-3">
        <div className={`w-10 h-10 rounded-full ${config.color} flex items-center justify-center shrink-0`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className={`font-medium text-[#1a1a1a] ${!notification.is_read ? 'font-semibold' : ''}`}>
              {notification.title}
            </h3>
            {!notification.is_read && (
              <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0 mt-2" />
            )}
          </div>
          <p className="text-sm text-stone-500 mt-1">{notification.message}</p>
          <div className="flex items-center justify-between mt-3">
            <span className="text-xs text-stone-400">
              {format(new Date(notification.created_date), 'MMM d, h:mm a')}
            </span>
            {!notification.is_read && (
              <button
                onClick={() => onMarkRead(notification.id)}
                className="text-xs text-stone-500 hover:text-stone-700"
              >
                Mark as read
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Notifications() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => base44.entities.Notification.list('-created_date', 50),
    enabled: !!user,
  });

  const markReadMutation = useMutation({
    mutationFn: (id) => base44.entities.Notification.update(id, { is_read: true }),
    onSuccess: () => queryClient.invalidateQueries(['notifications']),
  });

  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      const unread = notifications.filter(n => !n.is_read);
      await Promise.all(unread.map(n => base44.entities.Notification.update(n.id, { is_read: true })));
    },
    onSuccess: () => queryClient.invalidateQueries(['notifications']),
  });

  const unreadCount = notifications.filter(n => !n.is_read).length;

  if (!user) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center p-6">
        <div className="text-center">
          <Bell className="w-12 h-12 text-stone-300 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-[#1a1a1a] mb-2">Sign in to see notifications</h2>
          <p className="text-stone-500 text-sm">Get updates on your bookings and more</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-24">
      {/* Header */}
      <div className="bg-white border-b border-stone-100 px-5 pt-14 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#1a1a1a]">Notifications</h1>
            {unreadCount > 0 && (
              <p className="text-sm text-stone-500 mt-1">{unreadCount} unread</p>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={() => markAllReadMutation.mutate()}
              className="text-sm font-medium text-stone-600 hover:text-stone-800"
            >
              Mark all read
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-white rounded-xl animate-pulse" />
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center mx-auto mb-4">
              <Bell className="w-8 h-8 text-stone-400" />
            </div>
            <h3 className="font-semibold text-[#1a1a1a] mb-2">No notifications yet</h3>
            <p className="text-sm text-stone-500">We'll notify you when something happens</p>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {notifications.map(notification => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onMarkRead={(id) => markReadMutation.mutate(id)}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
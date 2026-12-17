import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, ExternalLink } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { notificationService } from '../services/notificationService';
import { Notification } from '../types';
import { formatDateTime } from '../lib/utils';

export const NotificationsPage: React.FC = () => {
  const { profile } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifs = () => {
    if (!profile?.id) return;
    setLoading(true);
    notificationService
      .getUserNotifications(profile.id)
      .then(setNotifications)
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchNotifs();
  }, [profile?.id]);

  const handleMarkAsRead = async (id: string) => {
    await notificationService.markAsRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read_at: new Date().toISOString() } : n))
    );
  };

  const handleMarkAllAsRead = async () => {
    if (!profile?.id) return;
    await notificationService.markAllAsRead(profile.id);
    setNotifications((prev) =>
      prev.map((n) => ({ ...n, read_at: n.read_at || new Date().toISOString() }))
    );
  };

  const unreadCount = notifications.filter((n) => !n.read_at).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Notifications</h1>
          <p className="text-xs text-slate-500 mt-1">
            Verification updates, Lost & Found match alerts, and return confirmations from Campus Administration.
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors shadow-xs"
          >
            <CheckCheck className="w-4 h-4 text-campus-600" /> Mark All as Read
          </button>
        )}
      </div>

      {loading ? (
        <div className="py-12 flex justify-center">
          <div className="w-8 h-8 border-4 border-campus-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : notifications.length > 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs divide-y divide-slate-100 overflow-hidden">
          {notifications.map((n) => {
            const isUnread = !n.read_at;

            return (
              <div
                key={n.id}
                className={`p-5 transition-colors flex items-start gap-4 ${
                  isUnread ? 'bg-indigo-50/40' : 'hover:bg-slate-50/60'
                }`}
              >
                <div
                  className={`p-2.5 rounded-xl shrink-0 ${
                    isUnread ? 'bg-campus-600 text-white shadow-xs' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <Bell className="w-5 h-5" />
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3
                      className={`text-sm ${
                        isUnread ? 'font-bold text-slate-900' : 'font-semibold text-slate-800'
                      }`}
                    >
                      {n.title}
                    </h3>
                    <span className="text-[11px] text-slate-400 shrink-0">
                      {formatDateTime(n.created_at)}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">{n.message}</p>

                  <div className="pt-2 flex items-center gap-4 text-xs">
                    {n.related_item_id && (
                      <Link
                        to={`/items/${n.related_item_id}`}
                        className="font-semibold text-campus-600 hover:text-campus-800 inline-flex items-center gap-1"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> View My Report
                      </Link>
                    )}

                    {isUnread && (
                      <button
                        onClick={() => handleMarkAsRead(n.id)}
                        className="text-slate-400 hover:text-slate-700 ml-auto text-[11px]"
                      >
                        Mark as read
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 p-8 space-y-3">
          <Bell className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">No notifications</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            You are all caught up! You will receive notices here when Campus Administration verifies, matches, or completes the return of your item.
          </p>
        </div>
      )}
    </div>
  );
};

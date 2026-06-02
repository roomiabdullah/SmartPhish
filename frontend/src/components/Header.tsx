/**
 * Header — Top bar with theme toggle, notifications, and logout
 */

import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import client from '../api/client';
import type { Notification } from '../types';

export default function Header() {
  const { user, logout } = useAuth();
  const { isDark, toggle } = useTheme();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    loadNotifications();
  }, []);

  async function loadNotifications() {
    try {
      const res = await client.get('/dashboard/notifications/');
      setNotifications(res.data.results || res.data);
    } catch {
      // silently fail
    }
  }

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  async function markAllRead() {
    try {
      await client.post('/dashboard/notifications/read/');
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch {
      // silently fail
    }
  }

  return (
    <header
      className={`fixed top-0 left-60 right-0 h-14 border-b z-20 flex items-center justify-between px-6 ${
        isDark ? 'bg-cyber-800/90 border-cyber-700 backdrop-blur-sm' : 'bg-white/90 border-gray-200 backdrop-blur-sm'
      }`}
    >
      <div>
        <h2 className="text-sm font-semibold">
          Welcome, {user?.first_name} 👋
        </h2>
      </div>

      <div className="flex items-center gap-3">
        {/* Theme Toggle */}
        <button
          id="theme-toggle"
          onClick={toggle}
          className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm transition-colors ${
            isDark ? 'hover:bg-cyber-700' : 'hover:bg-gray-100'
          }`}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? '☀️' : '🌙'}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            id="notifications-btn"
            onClick={() => setShowNotifications(!showNotifications)}
            className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm transition-colors relative ${
              isDark ? 'hover:bg-cyber-700' : 'hover:bg-gray-100'
            }`}
          >
            🔔
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-neon-red rounded-full text-[9px] text-white flex items-center justify-center font-bold">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div
              className={`absolute right-0 top-10 w-72 rounded-xl border shadow-xl z-50 overflow-hidden ${
                isDark ? 'bg-cyber-800 border-cyber-600' : 'bg-white border-gray-200'
              }`}
            >
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-inherit">
                <span className="text-xs font-semibold">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="text-[10px] text-accent-primary hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className={`p-4 text-xs text-center ${isDark ? 'text-cyber-400' : 'text-gray-400'}`}>
                    No notifications
                  </p>
                ) : (
                  notifications.slice(0, 5).map((n) => (
                    <div
                      key={n.id}
                      className={`px-4 py-2.5 border-b border-inherit text-xs ${
                        !n.is_read ? (isDark ? 'bg-cyber-700/50' : 'bg-blue-50/50') : ''
                      }`}
                    >
                      <p className="font-medium">{n.title}</p>
                      <p className={`mt-0.5 ${isDark ? 'text-cyber-400' : 'text-gray-500'}`}>
                        {n.message}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Logout */}
        <button
          id="logout-btn"
          onClick={logout}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
            isDark
              ? 'text-neon-red hover:bg-neon-red/10'
              : 'text-red-600 hover:bg-red-50'
          }`}
        >
          Logout
        </button>
      </div>
    </header>
  );
}

/**
 * Sidebar — Navigation panel with role-based menu items
 */

import { NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

export default function Sidebar() {
  const { user } = useAuth();
  const { isDark } = useTheme();

  const linkClass = (isActive: boolean) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
      isActive
        ? isDark
          ? 'bg-accent-primary/15 text-accent-primary'
          : 'bg-blue-50 text-blue-700'
        : isDark
          ? 'text-cyber-300 hover:bg-cyber-700 hover:text-white'
          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
    }`;

  return (
    <aside
      className={`fixed left-0 top-0 h-full w-60 border-r z-30 flex flex-col ${
        isDark ? 'bg-cyber-800 border-cyber-700' : 'bg-white border-gray-200'
      }`}
    >
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-inherit">
        <div className="w-8 h-8 rounded-lg bg-accent-primary flex items-center justify-center">
          <span className="text-white font-bold text-sm">SP</span>
        </div>
        <div>
          <h1 className="text-sm font-bold tracking-tight">SmartPhish</h1>
          <p className={`text-[10px] ${isDark ? 'text-cyber-400' : 'text-gray-400'}`}>
            Reporter
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className={`px-4 py-2 text-[10px] font-semibold uppercase tracking-wider ${isDark ? 'text-cyber-500' : 'text-gray-400'}`}>
          Main
        </p>
        <NavLink to="/dashboard" className={({ isActive }) => linkClass(isActive)}>
          <span>📊</span> Dashboard
        </NavLink>
        <NavLink to="/reports" className={({ isActive }) => linkClass(isActive)}>
          <span>📋</span> Reports
        </NavLink>
        <NavLink to="/submit-report" className={({ isActive }) => linkClass(isActive)}>
          <span>🚨</span> Submit Report
        </NavLink>

        {/* Analyst+ only */}
        {user && (user.role === 'analyst' || user.role === 'admin') && (
          <>
            <p className={`px-4 py-2 mt-4 text-[10px] font-semibold uppercase tracking-wider ${isDark ? 'text-cyber-500' : 'text-gray-400'}`}>
              Analysis
            </p>
            <NavLink to="/analyst" className={({ isActive }) => linkClass(isActive)}>
              <span>🔍</span> Incident Review
            </NavLink>
          </>
        )}

        {/* Admin only */}
        {user?.role === 'admin' && (
          <>
            <p className={`px-4 py-2 mt-4 text-[10px] font-semibold uppercase tracking-wider ${isDark ? 'text-cyber-500' : 'text-gray-400'}`}>
              Admin
            </p>
            <NavLink to="/admin" className={({ isActive }) => linkClass(isActive)}>
              <span>📈</span> Analytics
            </NavLink>
            <NavLink to="/users" className={({ isActive }) => linkClass(isActive)}>
              <span>👥</span> Users
            </NavLink>
            <NavLink to="/audit-logs" className={({ isActive }) => linkClass(isActive)}>
              <span>📜</span> Audit Logs
            </NavLink>
          </>
        )}
      </nav>

      {/* User info */}
      <div className={`px-4 py-3 border-t border-inherit ${isDark ? 'bg-cyber-900/50' : 'bg-gray-50'}`}>
        <p className="text-xs font-medium truncate">{user?.first_name} {user?.last_name}</p>
        <p className={`text-[10px] ${isDark ? 'text-cyber-400' : 'text-gray-400'}`}>
          {user?.role?.toUpperCase()}
        </p>
      </div>
    </aside>
  );
}

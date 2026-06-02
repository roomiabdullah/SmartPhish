/**
 * Dashboard Page — Overview stats for all roles
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { reportsAPI } from '../api/reports';
import Card from '../components/Card';
import Badge from '../components/Badge';
import type { Report } from '../types';

export default function DashboardPage() {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await reportsAPI.list();
        setReports(res.data.results || []);
      } catch {
        // silently fail
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const stats = {
    total: reports.length,
    submitted: reports.filter((r) => r.status === 'submitted').length,
    reviewing: reports.filter((r) => r.status === 'reviewing').length,
    resolved: reports.filter((r) => r.status === 'resolved').length,
    critical: reports.filter((r) => r.severity === 'critical').length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-accent-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className={`text-sm mt-1 ${isDark ? 'text-cyber-400' : 'text-gray-500'}`}>
          {user?.role === 'user' ? 'Your phishing report overview' : 'Phishing incident overview'}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card title="Total Reports" value={stats.total} icon="📋" />
        <Card title="Pending" value={stats.submitted} icon="⏳" color="text-yellow-400" />
        <Card title="Under Review" value={stats.reviewing} icon="🔍" color="text-blue-400" />
        <Card title="Resolved" value={stats.resolved} icon="✅" color="text-green-400" />
      </div>

      {stats.critical > 0 && (
        <div className="px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center gap-2">
          <span>🚨</span>
          <span><strong>{stats.critical}</strong> critical severity report{stats.critical > 1 ? 's' : ''} require attention</span>
        </div>
      )}

      {/* Recent Reports */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">Recent Reports</h2>
          <button
            onClick={() => navigate('/reports')}
            className="text-xs text-accent-primary hover:underline"
          >
            View all →
          </button>
        </div>

        <div className="space-y-2">
          {reports.slice(0, 5).map((report) => (
            <div
              key={report.id}
              onClick={() => navigate(`/reports/${report.id}`)}
              className={`glass-card p-4 cursor-pointer transition-all hover:scale-[1.01] ${
                isDark ? 'hover:border-cyber-500' : 'hover:border-gray-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium truncate">{report.title}</h3>
                  <p className={`text-xs mt-0.5 ${isDark ? 'text-cyber-400' : 'text-gray-500'}`}>
                    {new Date(report.created_at).toLocaleDateString()} · {report.reporter_name}
                  </p>
                </div>
                <div className="flex items-center gap-2 ml-3">
                  <Badge label={report.severity} />
                  <Badge label={report.status} />
                </div>
              </div>
            </div>
          ))}

          {reports.length === 0 && (
            <div className={`text-center py-12 ${isDark ? 'text-cyber-500' : 'text-gray-400'}`}>
              <p className="text-3xl mb-2">📭</p>
              <p className="text-sm">No reports yet</p>
              <button
                onClick={() => navigate('/submit-report')}
                className="mt-3 text-xs text-accent-primary hover:underline"
              >
                Submit your first report →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

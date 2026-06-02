/**
 * Report List Page — Filterable table of all reports
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { reportsAPI } from '../api/reports';
import { useTheme } from '../contexts/ThemeContext';
import DataTable from '../components/DataTable';
import Badge from '../components/Badge';
import type { Report } from '../types';

export default function ReportListPage() {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', severity: '', search: '' });

  useEffect(() => {
    loadReports();
  }, [filters]);

  async function loadReports() {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (filters.status) params.status = filters.status;
      if (filters.severity) params.severity = filters.severity;
      if (filters.search) params.search = filters.search;
      const res = await reportsAPI.list(params);
      setReports(res.data.results || []);
    } catch { /* silently fail */ } finally { setLoading(false); }
  }

  const sc = `px-3 py-2 rounded-lg text-xs border outline-none ${isDark ? 'bg-cyber-700 border-cyber-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`;

  const columns = [
    { key: 'title', label: 'Title', render: (r: Report) => <span className="font-medium text-sm">{r.title}</span> },
    { key: 'phishing_type', label: 'Type', render: (r: Report) => <span className="text-xs capitalize">{r.phishing_type.replace('_', ' ')}</span> },
    { key: 'severity', label: 'Severity', render: (r: Report) => <Badge label={r.severity} /> },
    { key: 'status', label: 'Status', render: (r: Report) => <Badge label={r.status} /> },
    { key: 'created_at', label: 'Date', render: (r: Report) => <span className="text-xs">{new Date(r.created_at).toLocaleDateString()}</span> },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Reports</h1>
          <p className={`text-sm mt-1 ${isDark ? 'text-cyber-400' : 'text-gray-500'}`}>{reports.length} total reports</p>
        </div>
        <button onClick={() => navigate('/submit-report')} className="px-4 py-2 rounded-lg bg-accent-primary hover:bg-accent-hover text-white text-sm font-medium">+ New Report</button>
      </div>
      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <input id="report-search" placeholder="Search reports..." value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} className={`${sc} w-52`} />
        <select id="filter-status" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className={sc}>
          <option value="">All Status</option>
          <option value="submitted">Submitted</option>
          <option value="reviewing">Reviewing</option>
          <option value="resolved">Resolved</option>
          <option value="dismissed">Dismissed</option>
        </select>
        <select id="filter-severity" value={filters.severity} onChange={(e) => setFilters({ ...filters, severity: e.target.value })} className={sc}>
          <option value="">All Severity</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
      </div>
      {loading ? (
        <div className="flex justify-center py-12"><div className="w-8 h-8 border-2 border-accent-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <DataTable columns={columns} data={reports} onRowClick={(r) => navigate(`/reports/${r.id}`)} emptyMessage="No reports match your filters." />
      )}
    </div>
  );
}

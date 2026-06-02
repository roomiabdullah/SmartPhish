/**
 * Analyst Dashboard — Incident review table with filters
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { reportsAPI } from '../api/reports';
import { useTheme } from '../contexts/ThemeContext';
import DataTable from '../components/DataTable';
import Badge from '../components/Badge';
import Card from '../components/Card';
import type { Report } from '../types';

export default function AnalystDashboard() {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => { load(); }, [filter]);

  async function load() {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (filter) params.status = filter;
      const res = await reportsAPI.list(params);
      setReports(res.data.results || []);
    } catch {} finally { setLoading(false); }
  }

  const pending = reports.filter((r) => r.status === 'submitted').length;
  const reviewing = reports.filter((r) => r.status === 'reviewing').length;
  const critical = reports.filter((r) => r.severity === 'critical').length;

  const columns = [
    { key: 'id', label: '#', render: (r: Report) => <span className="text-xs font-mono">#{r.id}</span> },
    { key: 'title', label: 'Incident', render: (r: Report) => <span className="font-medium text-sm">{r.title}</span> },
    { key: 'phishing_type', label: 'Type', render: (r: Report) => <span className="text-xs capitalize">{r.phishing_type.replace('_', ' ')}</span> },
    { key: 'severity', label: 'Severity', render: (r: Report) => <Badge label={r.severity} /> },
    { key: 'status', label: 'Status', render: (r: Report) => <Badge label={r.status} /> },
    { key: 'reporter_name', label: 'Reporter', render: (r: Report) => <span className="text-xs">{r.reporter_name}</span> },
    { key: 'created_at', label: 'Date', render: (r: Report) => <span className="text-xs">{new Date(r.created_at).toLocaleDateString()}</span> },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Incident Review</h1>
        <p className={`text-sm mt-1 ${isDark ? 'text-cyber-400' : 'text-gray-500'}`}>Review and manage phishing incidents</p>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <Card title="Pending Review" value={pending} icon="⏳" color="text-yellow-400" />
        <Card title="Under Investigation" value={reviewing} icon="🔍" color="text-blue-400" />
        <Card title="Critical Alerts" value={critical} icon="🚨" color="text-red-400" />
      </div>
      <div className="flex gap-2">
        {['', 'submitted', 'reviewing', 'resolved', 'dismissed'].map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
              filter === f ? 'bg-accent-primary text-white' : isDark ? 'bg-cyber-700 text-cyber-300 hover:bg-cyber-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}>{f || 'All'}</button>
        ))}
      </div>
      {loading ? (
        <div className="flex justify-center py-12"><div className="w-8 h-8 border-2 border-accent-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <DataTable columns={columns} data={reports} onRowClick={(r) => navigate(`/reports/${r.id}`)} />
      )}
    </div>
  );
}

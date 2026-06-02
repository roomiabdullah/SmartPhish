/**
 * Admin Dashboard — Analytics with Chart.js charts
 */
import { useState, useEffect } from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import { useTheme } from '../contexts/ThemeContext';
import Card from '../components/Card';
import client from '../api/client';
import type { DashboardStats, ChartData } from '../types';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement);

export default function AdminDashboard() {
  const { isDark } = useTheme();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [charts, setCharts] = useState<ChartData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [statsRes, chartsRes] = await Promise.all([
          client.get('/dashboard/stats/'),
          client.get('/dashboard/charts/'),
        ]);
        setStats(statsRes.data);
        setCharts(chartsRes.data);
      } catch {} finally { setLoading(false); }
    }
    load();
  }, []);

  if (loading) return <div className="flex justify-center py-12"><div className="w-8 h-8 border-2 border-accent-primary border-t-transparent rounded-full animate-spin" /></div>;

  const severityColors = { low: '#22c55e', medium: '#eab308', high: '#f97316', critical: '#ef4444' };
  const statusColors = { submitted: '#3b82f6', reviewing: '#eab308', resolved: '#22c55e', dismissed: '#64748b' };

  const severityChartData = {
    labels: charts?.severity.map((s) => s.severity.charAt(0).toUpperCase() + s.severity.slice(1)) || [],
    datasets: [{
      data: charts?.severity.map((s) => s.count) || [],
      backgroundColor: charts?.severity.map((s) => severityColors[s.severity as keyof typeof severityColors] || '#666') || [],
      borderWidth: 0,
    }],
  };

  const statusChartData = {
    labels: charts?.status.map((s) => s.status.charAt(0).toUpperCase() + s.status.slice(1)) || [],
    datasets: [{
      label: 'Reports',
      data: charts?.status.map((s) => s.count) || [],
      backgroundColor: charts?.status.map((s) => statusColors[s.status as keyof typeof statusColors] || '#666') || [],
      borderRadius: 6,
    }],
  };

  const chartOptions = {
    responsive: true,
    plugins: { legend: { labels: { color: isDark ? '#94a3b8' : '#374151', font: { size: 11 } } } },
    scales: { x: { ticks: { color: isDark ? '#64748b' : '#6b7280' }, grid: { display: false } }, y: { ticks: { color: isDark ? '#64748b' : '#6b7280' }, grid: { color: isDark ? 'rgba(100,116,139,0.1)' : 'rgba(0,0,0,0.05)' } } },
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Analytics Dashboard</h1>
        <p className={`text-sm mt-1 ${isDark ? 'text-cyber-400' : 'text-gray-500'}`}>Phishing incident analytics and trends</p>
      </div>
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card title="Total Reports" value={stats.total_reports} icon="📋" />
          <Card title="Pending" value={stats.submitted} icon="⏳" color="text-yellow-400" />
          <Card title="Resolved" value={stats.resolved} icon="✅" color="text-neon-green" />
          <Card title="Critical" value={stats.critical} icon="🚨" color="text-neon-red" />
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`p-6 rounded-xl border ${isDark ? 'bg-cyber-800 border-cyber-600' : 'bg-white border-gray-200 shadow-sm'}`}>
          <h3 className="text-sm font-semibold mb-4">Severity Distribution</h3>
          <div className="h-64 flex items-center justify-center"><Pie data={severityChartData} options={{ responsive: true, plugins: { legend: { labels: { color: isDark ? '#94a3b8' : '#374151' } } } }} /></div>
        </div>
        <div className={`p-6 rounded-xl border ${isDark ? 'bg-cyber-800 border-cyber-600' : 'bg-white border-gray-200 shadow-sm'}`}>
          <h3 className="text-sm font-semibold mb-4">Status Distribution</h3>
          <div className="h-64"><Bar data={statusChartData} options={chartOptions} /></div>
        </div>
      </div>
    </div>
  );
}

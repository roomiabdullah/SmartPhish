/**
 * Audit Log Page — Admin-only view of all system activity
 */
import { useState, useEffect } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import client from '../api/client';
import DataTable from '../components/DataTable';
import type { AuditLog } from '../types';

export default function AuditLogPage() {
  const { isDark } = useTheme();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await client.get('/dashboard/audit-logs/');
        setLogs(res.data.results || res.data);
      } catch {} finally { setLoading(false); }
    }
    load();
  }, []);

  const columns = [
    { key: 'timestamp', label: 'Time', render: (l: AuditLog) => <span className="text-xs font-mono">{new Date(l.timestamp).toLocaleString()}</span> },
    { key: 'username', label: 'User', render: (l: AuditLog) => <span className="text-sm font-medium">{l.username}</span> },
    { key: 'action', label: 'Action', render: (l: AuditLog) => <span className={`text-xs px-2 py-0.5 rounded ${isDark ? 'bg-cyber-700' : 'bg-gray-100'}`}>{l.action}</span> },
    { key: 'resource_type', label: 'Resource', render: (l: AuditLog) => <span className="text-xs capitalize">{l.resource_type}</span> },
    { key: 'details', label: 'Details', render: (l: AuditLog) => <span className={`text-xs ${isDark ? 'text-cyber-400' : 'text-gray-500'}`}>{l.details}</span> },
    { key: 'ip_address', label: 'IP', render: (l: AuditLog) => <span className="text-xs font-mono">{l.ip_address || '—'}</span> },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Audit Logs</h1>
        <p className={`text-sm mt-1 ${isDark ? 'text-cyber-400' : 'text-gray-500'}`}>System activity trail</p>
      </div>
      {loading ? (
        <div className="flex justify-center py-12"><div className="w-8 h-8 border-2 border-accent-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <DataTable columns={columns} data={logs} emptyMessage="No audit logs recorded yet." />
      )}
    </div>
  );
}

/**
 * User Management Page — Admin can change roles and activate/deactivate users
 */
import { useState, useEffect } from 'react';
import { authAPI } from '../api/auth';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../components/Toast';
import DataTable from '../components/DataTable';
import type { User } from '../types';

export default function UserManagement() {
  const { isDark } = useTheme();
  const toast = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);

  async function load() {
    try {
      const res = await authAPI.getUsers();
      setUsers(Array.isArray(res.data) ? res.data : (res.data as unknown as { results: User[] }).results || []);
    } catch {} finally { setLoading(false); }
  }

  async function updateRole(userId: number, role: string) {
    try {
      await authAPI.updateUser(userId, { role } as Partial<User>);
      toast.success('Role updated');
      load();
    } catch { toast.error('Failed to update role'); }
  }

  async function toggleActive(userId: number, isActive: boolean) {
    try {
      await authAPI.updateUser(userId, { is_active: !isActive } as Partial<User>);
      toast.success(isActive ? 'User deactivated' : 'User activated');
      load();
    } catch { toast.error('Failed to update user'); }
  }

  const sc = `px-2 py-1 rounded text-xs border outline-none ${isDark ? 'bg-cyber-700 border-cyber-600 text-white' : 'bg-white border-gray-300'}`;

  const columns = [
    { key: 'id', label: '#', render: (u: User) => <span className="text-xs font-mono">{u.id}</span> },
    { key: 'username', label: 'User', render: (u: User) => (
      <div><p className="font-medium text-sm">{u.first_name} {u.last_name}</p><p className={`text-xs ${isDark ? 'text-cyber-400' : 'text-gray-500'}`}>{u.email}</p></div>
    )},
    { key: 'role', label: 'Role', render: (u: User) => (
      <select value={u.role} onChange={(e) => updateRole(u.id, e.target.value)} className={sc}>
        <option value="user">User</option>
        <option value="analyst">Analyst</option>
        <option value="admin">Admin</option>
      </select>
    )},
    { key: 'is_active', label: 'Status', render: (u: User) => (
      <button onClick={() => toggleActive(u.id, u.is_active)}
        className={`px-2 py-0.5 rounded text-xs font-medium ${u.is_active ? 'bg-green-500/15 text-green-400' : 'bg-red-500/15 text-red-400'}`}>
        {u.is_active ? 'Active' : 'Inactive'}
      </button>
    )},
    { key: 'date_joined', label: 'Joined', render: (u: User) => <span className="text-xs">{new Date(u.date_joined).toLocaleDateString()}</span> },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">User Management</h1>
        <p className={`text-sm mt-1 ${isDark ? 'text-cyber-400' : 'text-gray-500'}`}>{users.length} registered users</p>
      </div>
      {loading ? (
        <div className="flex justify-center py-12"><div className="w-8 h-8 border-2 border-accent-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <DataTable columns={columns} data={users} />
      )}
    </div>
  );
}

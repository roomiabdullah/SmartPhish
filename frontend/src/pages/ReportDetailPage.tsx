/**
 * Report Detail Page — Full report view with attachments and notes
 */
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { reportsAPI } from '../api/reports';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../components/Toast';
import Badge from '../components/Badge';
import type { Report, InvestigationNote } from '../types';

export default function ReportDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const toast = useToast();
  const [report, setReport] = useState<Report | null>(null);
  const [notes, setNotes] = useState<InvestigationNote[]>([]);
  const [newNote, setNewNote] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadReport(); }, [id]);

  async function loadReport() {
    try {
      const res = await reportsAPI.get(Number(id));
      setReport(res.data);
      if (user?.role !== 'user') {
        const notesRes = await reportsAPI.getNotes(Number(id));
        setNotes(Array.isArray(notesRes.data) ? notesRes.data : (notesRes.data as unknown as { results: InvestigationNote[] }).results || []);
      }
    } catch { navigate('/reports'); } finally { setLoading(false); }
  }

  async function handleStatusChange(status: string) {
    try {
      await reportsAPI.update(Number(id), { status } as Partial<Report>);
      toast.success(`Status updated to ${status}`);
      loadReport();
    } catch { toast.error('Failed to update status'); }
  }

  async function handleAddNote() {
    if (!newNote.trim()) return;
    try {
      await reportsAPI.addNote(Number(id), newNote);
      setNewNote('');
      toast.success('Note added');
      loadReport();
    } catch { toast.error('Failed to add note'); }
  }

  if (loading || !report) return <div className="flex justify-center py-12"><div className="w-8 h-8 border-2 border-accent-primary border-t-transparent rounded-full animate-spin" /></div>;

  const canEdit = user?.role === 'analyst' || user?.role === 'admin';
  const ic = `w-full px-3 py-2 rounded-lg text-sm border outline-none ${isDark ? 'bg-cyber-700 border-cyber-600 text-white' : 'bg-gray-50 border-gray-300'}`;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <button onClick={() => navigate(-1)} className={`text-sm ${isDark ? 'text-cyber-400' : 'text-gray-500'} hover:underline`}>← Back</button>

      <div className={`p-6 rounded-xl border ${isDark ? 'bg-cyber-800 border-cyber-600' : 'bg-white border-gray-200 shadow-sm'}`}>
        <div className="flex items-start justify-between mb-4">
          <h1 className="text-xl font-bold flex-1">{report.title}</h1>
          <div className="flex gap-2 ml-3">
            <Badge label={report.severity} />
            <Badge label={report.status} />
          </div>
        </div>

        <div className={`grid grid-cols-2 gap-4 text-sm mb-4 ${isDark ? 'text-cyber-300' : 'text-gray-600'}`}>
          <div><span className="font-medium">Type:</span> {report.phishing_type.replace('_', ' ')}</div>
          <div><span className="font-medium">Reporter:</span> {report.reporter_name}</div>
          <div><span className="font-medium">Date:</span> {new Date(report.created_at).toLocaleString()}</div>
          <div><span className="font-medium">Analyst:</span> {report.analyst_name || 'Unassigned'}</div>
          {report.suspicious_url && <div className="col-span-2"><span className="font-medium">URL:</span> <span className="text-red-400 break-all">{report.suspicious_url}</span></div>}
          {report.sender_email && <div className="col-span-2"><span className="font-medium">Sender:</span> <span className="text-yellow-400">{report.sender_email}</span></div>}
        </div>

        <div>
          <h3 className="text-sm font-semibold mb-2">Description</h3>
          <p className={`text-sm leading-relaxed ${isDark ? 'text-cyber-300' : 'text-gray-600'}`}>{report.description}</p>
        </div>

        {/* Attachments */}
        {report.attachments.length > 0 && (
          <div className="mt-4">
            <h3 className="text-sm font-semibold mb-2">Attachments</h3>
            <div className="space-y-1">
              {report.attachments.map((a) => (
                <a key={a.id} href={a.file} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-xs text-accent-primary hover:underline">
                  📎 {a.original_name} ({(a.file_size / 1024).toFixed(1)} KB)
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Analyst Actions */}
        {canEdit && (
          <div className={`mt-6 pt-4 border-t ${isDark ? 'border-cyber-600' : 'border-gray-200'}`}>
            <h3 className="text-sm font-semibold mb-3">Update Status</h3>
            <div className="flex flex-wrap gap-2">
              {['submitted', 'reviewing', 'resolved', 'dismissed'].map((s) => (
                <button key={s} onClick={() => handleStatusChange(s)} disabled={report.status === s}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                    report.status === s ? 'bg-accent-primary text-white' : isDark ? 'bg-cyber-700 text-cyber-300 hover:bg-cyber-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}>{s}</button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Investigation Notes */}
      {canEdit && (
        <div className={`p-6 rounded-xl border ${isDark ? 'bg-cyber-800 border-cyber-600' : 'bg-white border-gray-200 shadow-sm'}`}>
          <h2 className="text-lg font-semibold mb-4">Investigation Notes</h2>
          <div className="space-y-3 mb-4">
            {notes.length === 0 ? (
              <p className={`text-sm ${isDark ? 'text-cyber-500' : 'text-gray-400'}`}>No notes yet.</p>
            ) : (
              notes.map((n) => (
                <div key={n.id} className={`p-3 rounded-lg ${isDark ? 'bg-cyber-700/50' : 'bg-gray-50'}`}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium">{n.analyst_name}</span>
                    <span className={isDark ? 'text-cyber-500' : 'text-gray-400'}>{new Date(n.created_at).toLocaleString()}</span>
                  </div>
                  <p className="text-sm">{n.content}</p>
                </div>
              ))
            )}
          </div>
          <div className="flex gap-2">
            <input value={newNote} onChange={(e) => setNewNote(e.target.value)} placeholder="Add investigation note..." className={`${ic} flex-1`} onKeyDown={(e) => e.key === 'Enter' && handleAddNote()} />
            <button onClick={handleAddNote} className="px-4 py-2 rounded-lg bg-accent-primary hover:bg-accent-hover text-white text-sm font-medium">Add</button>
          </div>
        </div>
      )}
    </div>
  );
}

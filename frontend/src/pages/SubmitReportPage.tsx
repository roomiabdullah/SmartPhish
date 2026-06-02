/**
 * Submit Report Page — Phishing incident report form
 */

import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { reportsAPI } from '../api/reports';
import { useTheme } from '../contexts/ThemeContext';
import { useToast } from '../components/Toast';

interface ReportForm {
  title: string;
  description: string;
  phishing_type: string;
  suspicious_url: string;
  sender_email: string;
}

export default function SubmitReportPage() {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const toast = useToast();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ReportForm>();

  async function onSubmit(data: ReportForm) {
    try {
      const res = await reportsAPI.create(data);
      toast.success('Report submitted successfully!');
      navigate(`/reports/${res.data.id}`);
    } catch {
      toast.error('Failed to submit report.');
    }
  }

  const ic = `w-full px-4 py-2.5 rounded-lg text-sm border outline-none transition-colors ${
    isDark ? 'bg-cyber-700 border-cyber-600 text-white placeholder:text-cyber-500 focus:border-accent-primary'
      : 'bg-gray-50 border-gray-300 text-gray-900 placeholder:text-gray-400 focus:border-blue-500'
  }`;
  const lc = `block text-xs font-medium mb-1.5 ${isDark ? 'text-cyber-300' : 'text-gray-600'}`;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Submit Phishing Report</h1>
        <p className={`text-sm mt-1 ${isDark ? 'text-cyber-400' : 'text-gray-500'}`}>Report suspicious emails, URLs, or attachments</p>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className={`p-6 rounded-xl border space-y-5 ${isDark ? 'bg-cyber-800 border-cyber-600' : 'bg-white border-gray-200 shadow-sm'}`}>
        <div>
          <label className={lc}>Report Title *</label>
          <input id="report-title" {...register('title', { required: 'Title is required', minLength: { value: 5, message: 'Min 5 chars' } })} className={ic} placeholder="e.g. Suspicious PayPal Email" />
          {errors.title && <p className="text-red-400 text-xs mt-1">{errors.title.message}</p>}
        </div>
        <div>
          <label className={lc}>Phishing Type *</label>
          <select id="report-type" {...register('phishing_type', { required: 'Required' })} className={ic}>
            <option value="email">Phishing Email</option>
            <option value="url">Malicious URL</option>
            <option value="attachment">Suspicious Attachment</option>
            <option value="login_page">Fake Login Page</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <label className={lc}>Description *</label>
          <textarea id="report-description" {...register('description', { required: 'Required', minLength: { value: 20, message: 'Min 20 chars' } })} className={`${ic} h-32 resize-none`} placeholder="Describe the phishing attempt in detail..." />
          {errors.description && <p className="text-red-400 text-xs mt-1">{errors.description.message}</p>}
        </div>
        <div>
          <label className={lc}>Suspicious URL (optional)</label>
          <input id="report-url" {...register('suspicious_url')} className={ic} placeholder="https://..." />
        </div>
        <div>
          <label className={lc}>Sender Email (optional)</label>
          <input id="report-sender" type="email" {...register('sender_email')} className={ic} placeholder="phisher@example.com" />
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => navigate(-1)} className={`px-4 py-2.5 rounded-lg text-sm font-medium ${isDark ? 'bg-cyber-700 hover:bg-cyber-600 text-cyber-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}>Cancel</button>
          <button id="report-submit" type="submit" disabled={isSubmitting} className="px-6 py-2.5 rounded-lg bg-accent-primary hover:bg-accent-hover text-white text-sm font-medium disabled:opacity-50">{isSubmitting ? 'Submitting...' : 'Submit Report'}</button>
        </div>
      </form>
    </div>
  );
}

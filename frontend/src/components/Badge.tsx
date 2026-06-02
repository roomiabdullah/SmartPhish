/**
 * Badge — Colored status/severity label
 */

interface BadgeProps {
  label: string;
  type?: 'status' | 'severity' | 'role';
}

const colors: Record<string, string> = {
  // Status
  submitted: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  reviewing: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
  resolved: 'bg-green-500/15 text-green-400 border-green-500/30',
  dismissed: 'bg-gray-500/15 text-gray-400 border-gray-500/30',
  // Severity
  low: 'bg-green-500/15 text-green-400 border-green-500/30',
  medium: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
  high: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  critical: 'bg-red-500/15 text-red-400 border-red-500/30',
  // Roles
  user: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  analyst: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
  admin: 'bg-red-500/15 text-red-400 border-red-500/30',
};

export default function Badge({ label }: BadgeProps) {
  const colorClass = colors[label.toLowerCase()] || 'bg-gray-500/15 text-gray-400 border-gray-500/30';

  return (
    <span
      className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border ${colorClass}`}
    >
      {label}
    </span>
  );
}

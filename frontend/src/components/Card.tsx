/**
 * Card — Glassmorphism stat card component
 */

import { useTheme } from '../contexts/ThemeContext';

interface CardProps {
  title: string;
  value: string | number;
  icon: string;
  color?: string;
  subtitle?: string;
}

export default function Card({ title, value, icon, color = 'text-accent-primary', subtitle }: CardProps) {
  const { isDark } = useTheme();

  return (
    <div className="glass-card p-5 animate-slide-up">
      <div className="flex items-start justify-between">
        <div>
          <p className={`text-xs font-medium ${isDark ? 'text-cyber-400' : 'text-gray-500'}`}>
            {title}
          </p>
          <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
          {subtitle && (
            <p className={`text-[10px] mt-1 ${isDark ? 'text-cyber-500' : 'text-gray-400'}`}>
              {subtitle}
            </p>
          )}
        </div>
        <span className="text-2xl">{icon}</span>
      </div>
    </div>
  );
}

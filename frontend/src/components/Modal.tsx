/**
 * Modal — Simple overlay dialog
 */

import { useTheme } from '../contexts/ThemeContext';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export default function Modal({ isOpen, onClose, title, children }: ModalProps) {
  const { isDark } = useTheme();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Dialog */}
      <div
        className={`relative w-full max-w-lg mx-4 rounded-xl border p-6 animate-slide-up ${
          isDark ? 'bg-cyber-800 border-cyber-600' : 'bg-white border-gray-200 shadow-xl'
        }`}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button
            onClick={onClose}
            className={`w-7 h-7 rounded-lg flex items-center justify-center text-sm transition-colors ${
              isDark ? 'hover:bg-cyber-700 text-cyber-400' : 'hover:bg-gray-100 text-gray-400'
            }`}
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

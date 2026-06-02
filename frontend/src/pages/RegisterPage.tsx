/**
 * Register Page — New account creation
 */

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../api/auth';
import { useTheme } from '../contexts/ThemeContext';

interface RegisterForm {
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  password: string;
  password_confirm: string;
}

export default function RegisterPage() {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterForm>();

  async function onSubmit(data: RegisterForm) {
    setError('');
    try {
      await authAPI.register(data);
      navigate('/login');
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: Record<string, string[]> } };
      if (axiosErr.response?.data) {
        const messages = Object.values(axiosErr.response.data).flat();
        setError(messages.join(' '));
      } else {
        setError('Registration failed. Please try again.');
      }
    }
  }

  const inputClass = `w-full px-4 py-2.5 rounded-lg text-sm border outline-none transition-colors ${
    isDark
      ? 'bg-cyber-700 border-cyber-600 text-white placeholder:text-cyber-500 focus:border-accent-primary'
      : 'bg-gray-50 border-gray-300 text-gray-900 placeholder:text-gray-400 focus:border-blue-500'
  }`;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8">
      <div className="fixed inset-0 opacity-5" style={{
        backgroundImage: 'radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)',
        backgroundSize: '40px 40px',
      }} />

      <div className={`relative w-full max-w-md p-8 rounded-2xl border animate-slide-up ${
        isDark ? 'bg-cyber-800 border-cyber-600' : 'bg-white border-gray-200 shadow-lg'
      }`}>
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-accent-primary mx-auto flex items-center justify-center mb-4">
            <span className="text-white text-xl font-bold">SP</span>
          </div>
          <h1 className="text-2xl font-bold">Create Account</h1>
          <p className={`text-sm mt-1 ${isDark ? 'text-cyber-400' : 'text-gray-500'}`}>
            Join SmartPhish Reporter
          </p>
        </div>

        {error && (
          <div className="mb-4 px-4 py-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={`block text-xs font-medium mb-1 ${isDark ? 'text-cyber-300' : 'text-gray-600'}`}>
                First Name
              </label>
              <input
                id="register-first-name"
                {...register('first_name', { required: 'Required' })}
                className={inputClass}
                placeholder="John"
              />
              {errors.first_name && <p className="text-red-400 text-xs mt-0.5">{errors.first_name.message}</p>}
            </div>
            <div>
              <label className={`block text-xs font-medium mb-1 ${isDark ? 'text-cyber-300' : 'text-gray-600'}`}>
                Last Name
              </label>
              <input
                id="register-last-name"
                {...register('last_name', { required: 'Required' })}
                className={inputClass}
                placeholder="Doe"
              />
              {errors.last_name && <p className="text-red-400 text-xs mt-0.5">{errors.last_name.message}</p>}
            </div>
          </div>

          <div>
            <label className={`block text-xs font-medium mb-1 ${isDark ? 'text-cyber-300' : 'text-gray-600'}`}>
              Username
            </label>
            <input
              id="register-username"
              {...register('username', { required: 'Required', minLength: { value: 3, message: 'Min 3 chars' } })}
              className={inputClass}
              placeholder="johndoe"
            />
            {errors.username && <p className="text-red-400 text-xs mt-0.5">{errors.username.message}</p>}
          </div>

          <div>
            <label className={`block text-xs font-medium mb-1 ${isDark ? 'text-cyber-300' : 'text-gray-600'}`}>
              Email
            </label>
            <input
              id="register-email"
              type="email"
              {...register('email', { required: 'Required' })}
              className={inputClass}
              placeholder="you@example.com"
            />
            {errors.email && <p className="text-red-400 text-xs mt-0.5">{errors.email.message}</p>}
          </div>

          <div>
            <label className={`block text-xs font-medium mb-1 ${isDark ? 'text-cyber-300' : 'text-gray-600'}`}>
              Password
            </label>
            <input
              id="register-password"
              type="password"
              {...register('password', { required: 'Required', minLength: { value: 8, message: 'Min 8 chars' } })}
              className={inputClass}
              placeholder="••••••••"
            />
            {errors.password && <p className="text-red-400 text-xs mt-0.5">{errors.password.message}</p>}
          </div>

          <div>
            <label className={`block text-xs font-medium mb-1 ${isDark ? 'text-cyber-300' : 'text-gray-600'}`}>
              Confirm Password
            </label>
            <input
              id="register-confirm"
              type="password"
              {...register('password_confirm', { required: 'Required' })}
              className={inputClass}
              placeholder="••••••••"
            />
            {errors.password_confirm && <p className="text-red-400 text-xs mt-0.5">{errors.password_confirm.message}</p>}
          </div>

          <button
            id="register-submit"
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 rounded-lg bg-accent-primary hover:bg-accent-hover text-white font-medium text-sm transition-colors disabled:opacity-50 mt-2"
          >
            {isSubmitting ? 'Creating...' : 'Create Account'}
          </button>
        </form>

        <p className={`text-center text-sm mt-5 ${isDark ? 'text-cyber-400' : 'text-gray-500'}`}>
          Already have an account?{' '}
          <Link to="/login" className="text-accent-primary hover:underline font-medium">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}

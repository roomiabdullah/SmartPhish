/**
 * Login Page — Email + password authentication
 */

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

interface LoginForm {
  email: string;
  password: string;
}

export default function LoginPage() {
  const { login } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginForm>();

  async function onSubmit(data: LoginForm) {
    setError('');
    try {
      await login(data.email, data.password);
      navigate('/dashboard');
    } catch {
      setError('Invalid email or password. Please try again.');
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      {/* Background grid pattern */}
      <div className="fixed inset-0 opacity-5" style={{
        backgroundImage: 'radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)',
        backgroundSize: '40px 40px',
      }} />

      <div className={`relative w-full max-w-md p-8 rounded-2xl border animate-slide-up ${
        isDark ? 'bg-cyber-800 border-cyber-600' : 'bg-white border-gray-200 shadow-lg'
      }`}>
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-accent-primary mx-auto flex items-center justify-center mb-4 animate-pulse-glow">
            <span className="text-white text-xl font-bold">SP</span>
          </div>
          <h1 className="text-2xl font-bold">SmartPhish Reporter</h1>
          <p className={`text-sm mt-1 ${isDark ? 'text-cyber-400' : 'text-gray-500'}`}>
            Sign in to your account
          </p>
        </div>

        {error && (
          <div className="mb-4 px-4 py-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className={`block text-xs font-medium mb-1.5 ${isDark ? 'text-cyber-300' : 'text-gray-600'}`}>
              Email
            </label>
            <input
              id="login-email"
              type="email"
              {...register('email', { required: 'Email is required' })}
              className={`w-full px-4 py-2.5 rounded-lg text-sm border outline-none transition-colors ${
                isDark
                  ? 'bg-cyber-700 border-cyber-600 text-white placeholder:text-cyber-500 focus:border-accent-primary'
                  : 'bg-gray-50 border-gray-300 text-gray-900 placeholder:text-gray-400 focus:border-blue-500'
              }`}
              placeholder="you@example.com"
            />
            {errors.email && (
              <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className={`block text-xs font-medium mb-1.5 ${isDark ? 'text-cyber-300' : 'text-gray-600'}`}>
              Password
            </label>
            <input
              id="login-password"
              type="password"
              {...register('password', { required: 'Password is required' })}
              className={`w-full px-4 py-2.5 rounded-lg text-sm border outline-none transition-colors ${
                isDark
                  ? 'bg-cyber-700 border-cyber-600 text-white placeholder:text-cyber-500 focus:border-accent-primary'
                  : 'bg-gray-50 border-gray-300 text-gray-900 placeholder:text-gray-400 focus:border-blue-500'
              }`}
              placeholder="••••••••"
            />
            {errors.password && (
              <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>
            )}
          </div>

          <button
            id="login-submit"
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 rounded-lg bg-accent-primary hover:bg-accent-hover text-white font-medium text-sm transition-colors disabled:opacity-50"
          >
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className={`text-center text-sm mt-6 ${isDark ? 'text-cyber-400' : 'text-gray-500'}`}>
          Don't have an account?{' '}
          <Link to="/register" className="text-accent-primary hover:underline font-medium">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}

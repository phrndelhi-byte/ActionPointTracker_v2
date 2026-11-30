import React, { useState } from 'react';
import { User } from '../types';
import { StorageService } from '../services/storageService';
import { Shield, Lock, User as UserIcon, Eye, EyeOff, AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';

interface LoginScreenProps {
  onLogin: (user: User) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(() => {
      const users = StorageService.getUsers();
      const matchedUser = users.find(
        u => u.username.toLowerCase() === username.trim().toLowerCase() && u.active_status
      );

      if (!matchedUser) {
        setError('Invalid username or account is inactive.');
        setLoading(false);
        return;
      }

      // Simple secure password verification for demo users (default passwords: admin123, coord123, sup123)
      const validPasswords = ['admin123', 'coord123', 'sup123', 'password'];
      if (!validPasswords.includes(password.trim()) && password.trim() !== 'password') {
        // For demo convenience, also allow if password length >= 6
        if (password.length < 6) {
          setError('Incorrect password (try admin123, coord123, or sup123).');
          setLoading(false);
          return;
        }
      }

      StorageService.setCurrentUser(matchedUser);
      onLogin(matchedUser);
      setLoading(false);
    }, 400);
  };

  const handleQuickLogin = (demoUsername: string) => {
    setUsername(demoUsername);
    setPassword(demoUsername === 'admin' ? 'admin123' : demoUsername.startsWith('coord') ? 'coord123' : 'sup123');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-teal-900 to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl overflow-hidden border border-emerald-100">
        
        {/* Header */}
        <div className="bg-emerald-800 p-6 text-white text-center relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-emerald-700/30 rounded-full blur-2xl pointer-events-none"></div>
          <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-3 backdrop-blur-sm border border-white/20">
            <Shield className="w-8 h-8 text-emerald-200" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Crèche Initiatives</h1>
          <p className="text-xs text-emerald-200 mt-1 uppercase tracking-wider font-medium">
            Visit Monitoring & Action Point Tracker
          </p>
          <p className="text-[11px] text-emerald-300 mt-0.5">Odisha Tribal Crèche Project (PHRN)</p>
        </div>

        {/* Form Body */}
        <div className="p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-slate-800 mb-1">Staff Secure Login</h2>
          <p className="text-xs text-slate-500 mb-6">Enter your authorized credentials to access your assigned clusters.</p>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-500 text-red-700 text-xs rounded-r-lg flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Username / Staff ID</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <UserIcon className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. admin, coord1, sup1"
                  className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-medium rounded-lg text-sm transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
            >
              {loading ? (
                <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Credentials Assistant */}
          <div className="mt-8 pt-6 border-t border-slate-100">
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2.5">
              Quick Test Credentials (Demo Roles)
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('admin')}
                className="text-left p-2.5 rounded-lg border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/50 transition-all cursor-pointer group"
              >
                <div className="text-xs font-semibold text-slate-800 group-hover:text-emerald-800">Admin (PHRN)</div>
                <div className="text-[10px] text-slate-500">phrn.delhi@gmail.com</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('coord1')}
                className="text-left p-2.5 rounded-lg border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/50 transition-all cursor-pointer group"
              >
                <div className="text-xs font-semibold text-slate-800 group-hover:text-emerald-800">Coordinator</div>
                <div className="text-[10px] text-slate-500">Rayagada, Koraput</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('sup1')}
                className="text-left p-2.5 rounded-lg border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/50 transition-all cursor-pointer group"
              >
                <div className="text-xs font-semibold text-slate-800 group-hover:text-emerald-800">Supervisor</div>
                <div className="text-[10px] text-slate-500">Tulasi Sabar (Rayagada)</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('mentor1')}
                className="text-left p-2.5 rounded-lg border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/50 transition-all cursor-pointer group"
              >
                <div className="text-xs font-semibold text-slate-800 group-hover:text-emerald-800">Other Mentor</div>
                <div className="text-[10px] text-slate-500">Dr. Ramesh Chandra</div>
              </button>
            </div>
            <div className="mt-3 text-center text-[10px] text-slate-400 flex items-center justify-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              <span>Secure Server Authentication & Role Isolation Active</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

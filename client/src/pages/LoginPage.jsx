import { useState } from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, Lock, Mail, User, ShieldCheck } from 'lucide-react';
import { loginUser, registerUser } from '../api/api';

export default function LoginPage({ onLoginSuccess }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    role: 'ADMIN'
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      if (mode === 'login') {
        const res = await loginUser({
          email: form.email,
          password: form.password
        });
        const { token, user } = res.data.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        onLoginSuccess(user);
      } else {
        await registerUser({
          full_name: form.full_name,
          email: form.email,
          password: form.password,
          role: form.role
        });
        setMessage({
          type: 'success',
          text: 'Account created successfully! Please sign in.'
        });
        setMode('login');
      }
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Authentication failed'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F6F2] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-2xl border border-[#E5E3DC] shadow-sm overflow-hidden"
      >
        <div className="bg-[#162B4D] px-6 py-6 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#C59B4E] text-[#162B4D] flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">CampusCore Portal</h1>
              <p className="text-xs text-slate-300">Admin & Staff Authentication</p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex rounded-xl bg-[#F7F6F2] p-1 border border-[#E5E3DC]">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setMessage({ type: '', text: '' });
              }}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-[#162B4D] shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setMessage({ type: '', text: '' });
              }}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'bg-white text-[#162B4D] shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Create Account
            </button>
          </div>

          {message.text && (
            <div
              className={`p-3 rounded-xl text-xs border ${
                message.type === 'error'
                  ? 'bg-rose-50 border-rose-200 text-rose-700'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-700'
              }`}
            >
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                    placeholder="e.g. Dr. Mehta"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#E5E3DC] text-sm focus:outline-none focus:border-[#162B4D]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="admin@college.edu"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#E5E3DC] text-sm focus:outline-none focus:border-[#162B4D]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Enter password"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#E5E3DC] text-sm focus:outline-none focus:border-[#162B4D]"
                />
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  Role
                </label>
                <div className="relative">
                  <ShieldCheck className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#E5E3DC] text-sm bg-white focus:outline-none focus:border-[#162B4D]"
                  >
                    <option value="ADMIN">ADMIN (Full Access + Approve & Students)</option>
                    <option value="STAFF">STAFF (Fees, Payments & Attendance)</option>
                  </select>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-[#162B4D] text-white text-sm font-medium hover:bg-[#244B8A] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {loading
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign In to Dashboard'
                  : 'Create Account'}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}


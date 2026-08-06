import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, AlertCircle, Loader2 } from 'lucide-react';
import { getRoleBasePath } from '../../utils/slugUtils';

const TPOLogin = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/auth/tpo-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const result = await response.json();
      console.log('Login result:', result);

      if (!response.ok) {
        setError(result.message || 'Invalid email or password.');
        return;
      }

      // Save token and user — both required for ProtectedRoute to work
      localStorage.setItem('token', result.token);
      localStorage.setItem('user', JSON.stringify(result.user));

      const basePath = getRoleBasePath('tpo', result.user);
      navigate(`${basePath}/dashboard`, { replace: true });

    } catch (err) {
      setError('Server connection failed. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">

        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-7 text-white text-center">
          <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <svg viewBox="0 0 28 28" fill="none" className="w-7 h-7">
              <rect width="28" height="28" rx="7" fill="white" fillOpacity="0.2"/>
              <rect x="6" y="6" width="7" height="7" rx="1.5" fill="white"/>
              <rect x="15" y="6" width="7" height="7" rx="1.5" fill="white" fillOpacity="0.6"/>
              <rect x="6" y="15" width="7" height="7" rx="1.5" fill="white" fillOpacity="0.6"/>
              <rect x="15" y="15" width="7" height="7" rx="1.5" fill="#93C5FD"/>
            </svg>
          </div>
          <h1 className="text-xl font-bold" style={{ fontFamily: "'Sora', sans-serif" }}>
            PlaceCore
          </h1>
          <p className="text-blue-100 text-sm mt-1">TPO Portal</p>
        </div>

        <div className="p-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900">Welcome back</h2>
            <p className="text-gray-400 text-sm mt-1">Sign in to manage your college placements</p>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-5 p-3.5 bg-red-50 border border-red-100 text-red-600 rounded-xl flex items-start gap-2.5 text-sm">
              <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Official Email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email" name="email" required
                  value={formData.email} onChange={handleChange}
                  placeholder="tpo@college.edu"
                  className="w-full pl-9 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400/30 focus:border-blue-400 focus:bg-white placeholder-gray-400 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="password" name="password" required
                  value={formData.password} onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400/30 focus:border-blue-400 focus:bg-white placeholder-gray-400 transition-all"
                />
              </div>
            </div>

            <button
              type="submit" disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2.5 px-6 rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm shadow-blue-200 mt-2"
            >
              {loading
                ? <><Loader2 size={16} className="animate-spin" /> Signing in...</>
                : <> Access Dashboard <ArrowRight size={16} /></>
              }
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TPOLogin;
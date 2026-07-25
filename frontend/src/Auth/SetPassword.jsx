import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Lock } from 'lucide-react';

const SetPassword = () => {
  const navigate  = useNavigate();
  const [loading,      setLoading]      = useState(false);
  const [showPass,     setShowPass]     = useState(false);
  const [showConfirm,  setShowConfirm]  = useState(false);
  const [token,        setToken]        = useState(null);
  const [errorMsg,     setErrorMsg]     = useState('');
  const [success,      setSuccess]      = useState(false);
  const [passwords,    setPasswords]    = useState({ newPassword: '', confirmPassword: '' });

  // Extract access_token from Supabase invite link (hash or query)
  useEffect(() => {
    let accessToken = null;
    let errorCode = null;
    let errorDesc = null;

    const hash = window.location.hash;
    if (hash) {
      const params = new URLSearchParams(hash.replace('#', '?'));
      accessToken = params.get('access_token');
      errorCode = params.get('error_code');
      errorDesc = params.get('error_description');
    }

    if (!accessToken && !errorCode) {
      const queryParams = new URLSearchParams(window.location.search);
      accessToken = queryParams.get('access_token') || queryParams.get('token');
      errorCode = queryParams.get('error_code');
      errorDesc = queryParams.get('error_description');
    }

    if (errorCode || errorDesc) {
      setErrorMsg("This activation link has expired or is invalid. Please ask the Super Admin to resend the invite.");
      return;
    }

    if (accessToken) {
      setToken(accessToken);
    } else {
      setErrorMsg("No activation token found. Please use the link from your invitation email.");
    }
  }, []);

  const handleSetPassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (passwords.newPassword.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/tpo/activate-account`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ password: passwords.newPassword }),
      });

      const result = await response.json();

      if (!response.ok) {
        setErrorMsg(result.message || "Failed to activate account.");
        return;
      }

      // Show success then redirect to appropriate login page based on role
      setSuccess(true);
      const userRole = result.role || 'tpo';
      let redirectPath = '/tpo/login';
      if (userRole === 'student') {
        redirectPath = '/login';
      } else if (['super_admin', 'college_admin', 'sub_admin', 'admin'].includes(userRole)) {
        redirectPath = '/superadmin/login';
      }

      setTimeout(() => navigate(redirectPath), 2500);

    } catch (err) {
      setErrorMsg("Server connection failed. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">

        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-6 text-white">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mb-3">
            <Lock size={20} className="text-white" />
          </div>
          <h2 className="text-xl font-bold">Set Your Password</h2>
          <p className="text-blue-100 text-sm mt-1">Activate your PlaceCore TPO account</p>
        </div>

        <div className="p-8">
          {/* Success state */}
          {success ? (
            <div className="text-center py-4">
              <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 size={28} className="text-emerald-500" />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-1">Account Activated!</h3>
              <p className="text-sm text-gray-400">Redirecting you to login...</p>
            </div>
          ) : (
            <>
              {/* Error message */}
              {errorMsg && (
                <div className="flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-100 text-red-600 rounded-xl mb-5 text-sm">
                  <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSetPassword} className="space-y-4">
                {/* New password */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest">New Password</label>
                  <div className="relative">
                    <input
                      type={showPass ? 'text' : 'password'}
                      placeholder="Min. 6 characters"
                      required
                      className="w-full px-4 py-2.5 pr-10 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400/30 focus:border-blue-400 focus:bg-white placeholder-gray-400 transition-all"
                      onChange={e => setPasswords({ ...passwords, newPassword: e.target.value })}
                    />
                    <button type="button" onClick={() => setShowPass(p => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                {/* Confirm password */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Confirm Password</label>
                  <div className="relative">
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      placeholder="Re-enter your password"
                      required
                      className="w-full px-4 py-2.5 pr-10 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400/30 focus:border-blue-400 focus:bg-white placeholder-gray-400 transition-all"
                      onChange={e => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                    />
                    <button type="button" onClick={() => setShowConfirm(p => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !token}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold py-2.5 rounded-xl transition-all mt-2 flex items-center justify-center gap-2"
                >
                  {loading
                    ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Activating...</>
                    : 'Activate Account'
                  }
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SetPassword;
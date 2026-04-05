import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Lock } from 'lucide-react';

const SetPassword = () => {
  const navigate = useNavigate();
  const [loading,     setLoading]     = useState(false);
  const [showPass,    setShowPass]    = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [token,       setToken]       = useState(null);
  const [role,        setRole]        = useState(null); // 'tpo' or 'student'
  const [errorMsg,    setErrorMsg]    = useState('');
  const [success,     setSuccess]     = useState(false);
  const [passwords,   setPasswords]   = useState({ newPassword: '', confirmPassword: '' });
 
  useEffect(() => {
    const hash = window.location.hash;
    if (hash) {
      const params      = new URLSearchParams(hash.replace('#', '?'));
      const accessToken = params.get('access_token');
      const errorCode   = params.get('error_code');
      const errorDesc   = params.get('error_description');
 
      if (errorCode || errorDesc) {
        setErrorMsg("This activation link has expired or is invalid. Please ask the admin to resend the invite.");
        return;
      }
 
      if (accessToken) {
        setToken(accessToken);
 
        // Detect role from JWT payload
        try {
          const payload = JSON.parse(atob(accessToken.split('.')[1]));
          const userRole = payload?.user_metadata?.role || payload?.app_metadata?.role || '';
          setRole(userRole);
        } catch {
          setRole('tpo'); // default to tpo
        }
      } else {
        setErrorMsg("No activation token found. Please use the link from your invitation email.");
      }
    } else {
      setErrorMsg("No activation token found. Please use the link from your invitation email.");
    }
  }, []);
 
  const isStudent = role === 'student';
 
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
 
      // Use tpo/activate-account for both roles — it just updates password + status
      // Students use same endpoint since it's just a password update
      const endpoint = isStudent
        ? `${import.meta.env.VITE_BACKEND_URL}/api/tpo/activate-account`
        : `${import.meta.env.VITE_BACKEND_URL}/api/tpo/activate-account`;
 
      const response = await fetch(endpoint, {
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
 
      setSuccess(true);
      // Redirect based on role
      setTimeout(() => {
        if (isStudent) {
          navigate('/login'); // Student login page
        } else {
          navigate('/tpo/login'); // TPO login page
        }
      }, 2500);
 
    } catch (err) {
      setErrorMsg("Server connection failed. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  };
 
  const accentColor = isStudent ? 'from-violet-600 to-violet-700' : 'from-blue-600 to-blue-700';
  const ringColor   = isStudent ? 'focus:ring-violet-400/30 focus:border-violet-400' : 'focus:ring-blue-400/30 focus:border-blue-400';
  const btnColor    = isStudent ? 'bg-violet-600 hover:bg-violet-700' : 'bg-blue-600 hover:bg-blue-700';
  const portalLabel = isStudent ? 'Student Portal' : 'TPO Portal';
 
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
 
        {/* Header */}
        <div className={`bg-gradient-to-r ${accentColor} px-8 py-6 text-white`}>
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mb-3">
            <Lock size={20} className="text-white" />
          </div>
          <h2 className="text-xl font-bold">Set Your Password</h2>
          <p className="text-blue-100 text-sm mt-1">Activate your PlaceCore {portalLabel} account</p>
        </div>
 
        <div className="p-8">
          {success ? (
            <div className="text-center py-4">
              <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 size={28} className="text-emerald-500" />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-1">Account Activated!</h3>
              <p className="text-sm text-gray-400">
                Redirecting you to {isStudent ? 'student' : 'TPO'} login...
              </p>
            </div>
          ) : (
            <>
              {errorMsg && (
                <div className="flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-100 text-red-600 rounded-xl mb-5 text-sm">
                  <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}
 
              {/* Role indicator */}
              {role && (
                <div className={`mb-5 px-3 py-2 rounded-xl text-xs font-semibold text-center ${
                  isStudent ? 'bg-violet-50 text-violet-600' : 'bg-blue-50 text-blue-600'
                }`}>
                  Setting up your {portalLabel} account
                </div>
              )}
 
              <form onSubmit={handleSetPassword} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest">New Password</label>
                  <div className="relative">
                    <input
                      type={showPass ? 'text' : 'password'}
                      placeholder="Min. 6 characters"
                      required
                      className={`w-full px-4 py-2.5 pr-10 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 ${ringColor} focus:bg-white placeholder-gray-400 transition-all`}
                      onChange={e => setPasswords({ ...passwords, newPassword: e.target.value })}
                    />
                    <button type="button" onClick={() => setShowPass(p => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
 
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Confirm Password</label>
                  <div className="relative">
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      placeholder="Re-enter your password"
                      required
                      className={`w-full px-4 py-2.5 pr-10 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 ${ringColor} focus:bg-white placeholder-gray-400 transition-all`}
                      onChange={e => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                    />
                    <button type="button" onClick={() => setShowConfirm(p => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
 
                <button type="submit" disabled={loading || !token}
                  className={`w-full ${btnColor} disabled:opacity-50 text-white text-sm font-semibold py-2.5 rounded-xl transition-all mt-2 flex items-center justify-center gap-2`}>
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
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getRoleBasePath } from "../../utils/slugUtils";
 
const inputStyle = "w-full px-4 py-3 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all bg-gray-50 focus:bg-white";
 
const EyeIcon = ({ visible }) => (
  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    {visible ? (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
    ) : (
      <>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
      </>
    )}
  </svg>
);
 
const Login = () => {
  const navigate = useNavigate();
  const [data,     setData]     = useState({ username: "", password: "" });
  const [loading,  setLoading]  = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [error,    setError]    = useState("");
 
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!data.username || !data.password) return setError("Please fill all fields");
    setLoading(true);
    setError("");
 
    try {
      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'}/api/auth/student-login`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            enrollment_number: data.username,
            password: data.password,
          }),
        }
      );
 
      const result = await response.json();
 
      if (!response.ok) {
        setError(result.message || 'Invalid credentials. Please try again.');
        return;
      }
 
      localStorage.setItem('token', result.token);
      localStorage.setItem('user', JSON.stringify(result.user));
      const basePath = getRoleBasePath('student', result.user);
      navigate(`${basePath}/dashboard`, { replace: true });
 
    } catch (err) {
      setError('Server connection failed. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };
 
  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 font-sans bg-gray-50">
      <style>{`input::-ms-reveal,input::-ms-clear{display:none}`}</style>
      <div className="fixed inset-0 -z-10" style={{ background: 'linear-gradient(135deg, #f0f4ff 0%, #e2e8f0 100%)' }} />
 
      <div className="w-full max-w-[850px] bg-white rounded-2xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2 min-h-[520px]">
 
        <div className="hidden md:flex flex-col justify-center items-center text-white p-10 relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #1e40af 100%)' }}>
          <div className="absolute top-[-20%] left-[-20%] w-64 h-64 bg-white opacity-5 rounded-full blur-3xl" />
          <div className="mb-6 bg-white/10 p-4 rounded-2xl backdrop-blur-sm shadow-lg relative z-10">
            <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3z M5 13v4c0 1.66 3.13 3 7 3s7-1.34 7-3v-4" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold mb-2 relative z-10">PlaceCore</h2>
          <p className="text-blue-100 text-center opacity-90 text-sm leading-relaxed px-6 relative z-10">
            Centralized placement & internship tracking platform for students and TPOs
          </p>
        </div>
 
        <div className="p-8 md:p-10 flex flex-col justify-center w-full bg-white">
          <div className="flex md:hidden justify-center mb-6">
            <div className="bg-blue-600 p-3 rounded-2xl shadow-md">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3z M5 13v4c0 1.66 3.13 3 7 3s7-1.34 7-3v-4" />
              </svg>
            </div>
          </div>
 
          <div className="mb-8 text-center md:text-left">
            <h1 className="text-2xl font-bold text-gray-800 md:hidden mb-2">PlaceCore</h1>
            <h3 className="text-2xl font-bold text-gray-800 hidden md:block">Welcome Back</h3>
            <p className="text-gray-500 text-sm mt-2">Enter your credentials to access your dashboard</p>
          </div>
 
          {error && (
            <div className="text-red-600 text-xs mb-4 bg-red-50 p-3 rounded border border-red-100 text-center font-medium">
              {error}
            </div>
          )}
 
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5">Enrollment Number</label>
              <input
                type="text"
                value={data.username}
                onChange={e => setData({ ...data, username: e.target.value })}
                placeholder="e.g. 0832CS231220"
                className={inputStyle}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  value={data.password}
                  onChange={e => setData({ ...data, password: e.target.value })}
                  placeholder="Enter your password"
                  className={`${inputStyle} pr-10`}
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1">
                  <EyeIcon visible={showPass} />
                </button>
              </div>
            </div>
 
            <button type="submit" disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded-lg text-sm font-bold uppercase tracking-wide hover:bg-blue-700 transition shadow-lg mt-4 disabled:opacity-70 flex items-center justify-center gap-2">
              {loading
                ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Logging in...</>
                : 'Login'}
            </button>
          </form>
 
          <div className="mt-8 pt-6 border-t border-gray-100 text-center">
            <p className="text-xs text-gray-400">For login issues, contact the <span className="text-blue-600 cursor-pointer">Training & Placement Office</span></p>
          </div>
        </div>
      </div>
    </div>
  );
};
 
export default Login;
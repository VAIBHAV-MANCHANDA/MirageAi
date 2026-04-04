import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, Lock, User, AlertTriangle, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, API } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(username, password);
      toast.success('Access granted — Welcome to Mirage AI');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication failed');
      toast.error('Access denied');
    } finally {
      setLoading(false);
    }
  };

  const seedAdmin = async () => {
    try {
      const res = await API.post('/auth/seed-admin');
      toast.success(res.data.message || 'Admin account ready');
    } catch (err) {
      toast.error('Seed failed: ' + (err.response?.data?.error || err.message));
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      position: 'relative',
    }}>
      {/* Background glow */}
      <div style={{
        position: 'fixed',
        top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 600, height: 600,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0,240,255,0.06) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        style={{ width: '100%', maxWidth: 420, position: 'relative', zIndex: 1 }}
      >
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <motion.div
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
            style={{
              width: 72, height: 72, borderRadius: 20,
              background: 'linear-gradient(135deg, rgba(0,240,255,0.2), rgba(0,102,255,0.2))',
              border: '1px solid rgba(0,240,255,0.3)',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              marginBottom: 16,
              boxShadow: '0 0 40px rgba(0,240,255,0.2)',
            }}
          >
            <Eye size={34} color="#00f0ff" />
          </motion.div>
          <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 24, fontWeight: 700, color: '#00f0ff', letterSpacing: '0.08em', textShadow: '0 0 30px rgba(0,240,255,0.4)' }}>
            MIRAGE AI
          </div>
          <div style={{ fontSize: 12, color: '#3a5070', fontFamily: 'JetBrains Mono, monospace', marginTop: 6, letterSpacing: '0.15em' }}>
            SECURE CONTROL ACCESS
          </div>
        </div>

        {/* Login card */}
        <div className="glass-card" style={{ padding: 36 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 28 }}>
            <Shield size={16} color="#00f0ff" />
            <span style={{ fontSize: 13, fontFamily: 'JetBrains Mono, monospace', color: '#7a9bbf', letterSpacing: '0.1em' }}>
              ADMINISTRATOR LOGIN
            </span>
          </div>

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: 18 }}>
              <label style={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace', color: '#00f0ff', letterSpacing: '0.1em', display: 'block', marginBottom: 8 }}>
                USERNAME
              </label>
              <div style={{ position: 'relative' }}>
                <User size={15} color="#3a5070" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="input-cyber"
                  style={{ paddingLeft: 40 }}
                  required
                  id="login-username"
                />
              </div>
            </div>

            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace', color: '#00f0ff', letterSpacing: '0.1em', display: 'block', marginBottom: 8 }}>
                PASSWORD
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} color="#3a5070" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="input-cyber"
                  style={{ paddingLeft: 40 }}
                  required
                  id="login-password"
                />
              </div>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  background: 'rgba(255,45,85,0.1)',
                  border: '1px solid rgba(255,45,85,0.3)',
                  borderRadius: 8, padding: '10px 14px',
                  marginBottom: 20,
                  fontSize: 12, fontFamily: 'JetBrains Mono, monospace', color: '#ff2d55',
                }}
              >
                <AlertTriangle size={14} />
                {error}
              </motion.div>
            )}

            <motion.button
              type="submit"
              className="btn btn-primary"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={loading}
              id="login-submit"
              style={{ width: '100%', padding: '13px', fontSize: 15, justifyContent: 'center' }}
            >
              {loading ? (
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
                  <Eye size={16} />
                </motion.div>
              ) : (
                <><Shield size={16} /> Access Control Center</>
              )}
            </motion.button>
          </form>

          <div style={{ marginTop: 20, padding: '14px', background: 'rgba(0,240,255,0.04)', borderRadius: 8, border: '1px solid rgba(0,240,255,0.1)' }}>
            <div style={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace', color: '#3a5070', marginBottom: 10 }}>
              DEMO CREDENTIALS
            </div>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#7a9bbf' }}>
              Username: <span style={{ color: '#00f0ff' }}>admin</span><br />
              Password: <span style={{ color: '#00f0ff' }}>mirage2024</span>
            </div>
            <button
              onClick={seedAdmin}
              className="btn btn-ghost"
              style={{ marginTop: 12, padding: '6px 14px', fontSize: 11, width: '100%', justifyContent: 'center' }}
            >
              Seed Admin Account
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

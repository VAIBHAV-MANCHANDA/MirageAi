import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useMirage } from '../context/MirageContext';
import {
  LayoutDashboard, Shield, Zap, Database,
  LogOut, Activity, Eye
} from 'lucide-react';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/threats',   label: 'Threats',   icon: Shield },
  { path: '/simulate',  label: 'Simulator', icon: Zap },
  { path: '/data',      label: 'Data',      icon: Database },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { mirageMode, attackLog } = useMirage();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <motion.nav
      initial={{ y: -60 }}
      animate={{ y: 0 }}
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: 'rgba(2, 4, 8, 0.9)',
        borderBottom: '1px solid rgba(0, 240, 255, 0.12)',
        backdropFilter: 'blur(20px)',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        height: 60,
        gap: 24,
      }}
    >
      {/* Logo */}
      <Link to="/dashboard" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: 'linear-gradient(135deg, #00f0ff, #0066ff)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 0 20px rgba(0, 240, 255, 0.4)',
        }}>
          <Eye size={18} color="#000" />
        </div>
        <span style={{
          fontFamily: 'Orbitron, sans-serif',
          fontSize: 16,
          fontWeight: 700,
          color: '#00f0ff',
          textShadow: '0 0 20px rgba(0,240,255,0.4)',
          letterSpacing: '0.05em',
        }}>
          MIRAGE<span style={{ color: '#7a9bbf' }}>AI</span>
        </span>
      </Link>

      {/* Nav links */}
      <div style={{ display: 'flex', gap: 4, flex: 1 }}>
        {navItems.map(({ path, label, icon: Icon }) => {
          const active = location.pathname === path;
          return (
            <Link key={path} to={path} style={{ textDecoration: 'none' }}>
              <motion.div
                whileHover={{ y: -1 }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 7,
                  padding: '6px 14px',
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 500,
                  color: active ? '#00f0ff' : '#7a9bbf',
                  background: active ? 'rgba(0, 240, 255, 0.08)' : 'transparent',
                  border: `1px solid ${active ? 'rgba(0,240,255,0.25)' : 'transparent'}`,
                  transition: 'all 200ms',
                }}
              >
                <Icon size={15} />
                {label}
              </motion.div>
            </Link>
          );
        })}
      </div>

      {/* Right side: attack counter + status + user */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexShrink: 0 }}>
        {/* Live attack count */}
        {attackLog.length > 0 && (
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: 'rgba(255, 45, 85, 0.1)',
              border: '1px solid rgba(255, 45, 85, 0.3)',
              borderRadius: 20,
              padding: '4px 12px',
              fontSize: 12,
              fontFamily: 'JetBrains Mono, monospace',
              color: '#ff2d55',
            }}
          >
            <Activity size={12} />
            {attackLog.length} attacks
          </motion.div>
        )}

        {/* Mirage status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span className={`status-dot ${mirageMode ? 'active' : 'idle'}`} />
          <span style={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace', color: mirageMode ? '#00ff88' : '#3a5070' }}>
            {mirageMode ? 'MIRAGE ACTIVE' : 'STANDBY'}
          </span>
        </div>

        {/* User */}
        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 30, height: 30, borderRadius: '50%',
              background: 'linear-gradient(135deg, #00f0ff, #b44fff)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 12, fontWeight: 700, color: '#000',
            }}>
              {user.username?.[0]?.toUpperCase() || 'A'}
            </div>
            <span style={{ fontSize: 13, color: '#7a9bbf' }}>{user.username}</span>
          </div>
        )}

        <button
          onClick={handleLogout}
          className="btn btn-ghost"
          style={{ padding: '6px 12px', fontSize: 13 }}
        >
          <LogOut size={14} />
          Logout
        </button>
      </div>
    </motion.nav>
  );
}

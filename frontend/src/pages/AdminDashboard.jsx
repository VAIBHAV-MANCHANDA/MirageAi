import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer,
} from 'recharts';
import {
  Shield, Activity, Globe, AlertTriangle, Users,
  TrendingUp, Database, Zap, RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMirage } from '../context/MirageContext';
import LiveLogStream from '../components/LiveLogStream';
import WorldMap from '../components/WorldMap';
import AttackerTimeline from '../components/AttackerTimeline';
import OWASPMatrix from '../components/OWASPMatrix';
import toast from 'react-hot-toast';

const STAT_COLORS = ['#ff2d55', '#00f0ff', '#00ff88', '#b44fff', '#ff6b00', '#ffbd2e'];
const PIE_COLORS = ['#ff2d55', '#ff6b00', '#ffbd2e', '#00ff88', '#00f0ff', '#b44fff', '#0066ff', '#ff2d55', '#e8f4ff', '#7a9bbf'];

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'rgba(6,20,40,0.95)', border: '1px solid rgba(0,240,255,0.2)',
      borderRadius: 8, padding: '8px 14px', fontSize: 12,
      fontFamily: 'JetBrains Mono, monospace', color: '#e8f4ff',
    }}>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color || '#00f0ff' }}>
          {p.name}: {p.value}
        </div>
      ))}
    </div>
  );
};

export default function AdminDashboard() {
  const { API } = useAuth();
  const { triggerBreach, attackLog } = useMirage();
  const [summary, setSummary] = useState(null);
  const [liveFeed, setLiveFeed] = useState([]);
  const [geoData, setGeoData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [triggeredIds, setTriggeredIds] = useState([]);

  const fetchData = useCallback(async () => {
    try {
      const [sumRes, feedRes, mapRes] = await Promise.all([
        API.get('/dashboard/summary'),
        API.get('/dashboard/live-feed'),
        API.get('/dashboard/world-map'),
      ]);
      setSummary(sumRes.data);
      setLiveFeed(feedRes.data);
      setGeoData(mapRes.data);
      if (feedRes.data.length > 0) {
        setTriggeredIds([...new Set(feedRes.data.map((l) => l.owaspId).filter(Boolean))]);
      }
    } catch (err) {
      console.error('Dashboard fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  }, [API]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000); // Poll every 10s
    return () => clearInterval(interval);
  }, [fetchData]);

  const simulateAttack = async () => {
    try {
      const attackTypes = ['A01','A02','A03','A04','A05','A06','A07','A08','A09','A10'];
      const owaspId = attackTypes[Math.floor(Math.random() * attackTypes.length)];
      const res = await API.post('/mirage/detect', {
        owaspId,
        simulatedIp: `${Math.floor(Math.random()*200)+10}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}`,
      });
      triggerBreach({
        ip: res.data.metadata?.sessionIp || '0.0.0.0',
        category: res.data.category,
        owaspId,
        threatScore: 90,
      });
      setTriggeredIds((prev) => [...new Set([...prev, owaspId])]);
      toast.success(`🎭 Mirage deployed for ${res.data.category}`);
      setTimeout(fetchData, 1000);
    } catch (err) {
      toast.error('Simulation failed — is backend running?');
    }
  };

  const stats = summary?.stats || {};
  const byHour = summary?.byHour || [];
  const byCategory = summary?.byCategory || [];

  return (
    <div className="main-content">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 24, fontWeight: 700, color: '#e8f4ff', marginBottom: 6 }}>
            Command Center
          </h1>
          <div style={{ fontSize: 13, color: '#3a5070', fontFamily: 'JetBrains Mono, monospace' }}>
            Real-time threat intelligence & mirage operations
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={fetchData} className="btn btn-ghost" style={{ padding: '8px 16px', fontSize: 13 }}>
            <RefreshCw size={14} /> Refresh
          </button>
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={simulateAttack}
            className="btn btn-danger"
            style={{ padding: '8px 20px', fontSize: 13 }}
          >
            <Zap size={14} /> Simulate Attack
          </motion.button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid-4" style={{ marginBottom: 24 }}>
        {[
          { label: 'Total Attacks', value: stats.totalAttacks || 0, icon: AlertTriangle, color: '#ff2d55', sub: `${stats.todayAttacks || 0} today` },
          { label: 'Unique Attackers', value: stats.uniqueAttackers || 0, icon: Users, color: '#00f0ff', sub: `${stats.activeSessions || 0} active sessions` },
          { label: 'Avg Threat Score', value: `${stats.avgThreatScore || 0}/100`, icon: TrendingUp, color: '#ff6b00', sub: 'across all attacks' },
          { label: 'Data Trapped', value: formatBytes(stats.dataTrappedBytes || 0), icon: Database, color: '#00ff88', sub: 'sent to attackers' },
        ].map(({ label, value, icon: Icon, color, sub }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="stat-card"
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 10,
                background: `${color}18`, border: `1px solid ${color}30`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Icon size={18} color={color} />
              </div>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: color, marginTop: 4, animation: 'pulse-green 2s infinite' }} />
            </div>
            <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 26, fontWeight: 700, color, marginBottom: 4 }}>
              {loading ? '—' : value}
            </div>
            <div style={{ fontSize: 12, color: '#7a9bbf', fontWeight: 600 }}>{label}</div>
            <div style={{ fontSize: 11, color: '#3a5070', fontFamily: 'JetBrains Mono, monospace', marginTop: 4 }}>{sub}</div>
          </motion.div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid-2" style={{ marginBottom: 24 }}>
        {/* Area chart */}
        <div className="glass-card" style={{ padding: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#e8f4ff', marginBottom: 4 }}>
            Attacks by Hour (UTC)
          </div>
          <div style={{ fontSize: 11, color: '#3a5070', fontFamily: 'JetBrains Mono, monospace', marginBottom: 16 }}>
            24-hour distribution
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={byHour}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ff2d55" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ff2d55" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="hour" tick={{ fill: '#3a5070', fontSize: 10 }} />
              <YAxis tick={{ fill: '#3a5070', fontSize: 10 }} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="count" stroke="#ff2d55" fill="url(#areaGrad)" strokeWidth={2} name="Attacks" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart */}
        <div className="glass-card" style={{ padding: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#e8f4ff', marginBottom: 4 }}>
            Attack Categories
          </div>
          <div style={{ fontSize: 11, color: '#3a5070', fontFamily: 'JetBrains Mono, monospace', marginBottom: 8 }}>
            OWASP distribution
          </div>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <ResponsiveContainer width="50%" height={160}>
              <PieChart>
                <Pie data={byCategory.length ? byCategory : [{ _id: 'No data', count: 1 }]}
                  dataKey="count" nameKey="_id" cx="50%" cy="50%" innerRadius={40} outerRadius={65}>
                  {(byCategory.length ? byCategory : [{ _id: 'No data', count: 1 }]).map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex: 1 }}>
              {byCategory.slice(0, 5).map((cat, i) => (
                <div key={cat._id} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: PIE_COLORS[i % PIE_COLORS.length], flexShrink: 0 }} />
                  <span style={{ fontSize: 11, color: '#7a9bbf', flex: 1 }}>{cat._id}</span>
                  <span style={{ fontSize: 11, color: '#e8f4ff', fontFamily: 'JetBrains Mono, monospace' }}>{cat.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* OWASP Matrix */}
      <div className="glass-card" style={{ padding: 24, marginBottom: 24 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#e8f4ff', marginBottom: 4 }}>
          OWASP Top 10 Attack Matrix
        </div>
        <div style={{ fontSize: 11, color: '#3a5070', fontFamily: 'JetBrains Mono, monospace', marginBottom: 18 }}>
          Active detections highlighted in red — click to simulate
        </div>
        <OWASPMatrix triggeredIds={triggeredIds} onSelect={async (attack) => {
          try {
            const res = await API.post('/mirage/detect', {
              owaspId: attack.id,
              simulatedIp: `${Math.floor(Math.random()*200)+10}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.1`,
            });
            triggerBreach({ ip: res.data.metadata?.sessionIp, category: attack.name, owaspId: attack.id, threatScore: 90 });
            setTriggeredIds((prev) => [...new Set([...prev, attack.id])]);
            toast.success(`${attack.id} — Mirage deployed!`);
            setTimeout(fetchData, 1000);
          } catch {
            toast.error('Backend not connected');
          }
        }} />
      </div>

      {/* Bottom row: World map + live feed + timeline */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: 24 }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#e8f4ff', marginBottom: 12 }}>Attack Origins</div>
          <WorldMap geoData={geoData} />
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#e8f4ff', marginBottom: 12 }}>Live Threat Feed</div>
          <LiveLogStream logs={liveFeed.concat(attackLog)} />
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#e8f4ff', marginBottom: 12 }}>Attacker Timeline</div>
          <div className="glass-card" style={{ padding: 16, height: 390, overflowY: 'auto' }}>
            <AttackerTimeline events={liveFeed.slice(0, 6)} />
          </div>
        </div>
      </div>
    </div>
  );
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

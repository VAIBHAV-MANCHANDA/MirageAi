import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Shield, Search, Filter, Download, RefreshCw, AlertTriangle, MapPin, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const OWASP_LABELS = {
  A01:'Injection', A02:'Broken Auth', A03:'Sensitive Data', A04:'XXE',
  A05:'Access Control', A06:'Misconfig', A07:'XSS', A08:'Deserialization',
  A09:'Known Vulns', A10:'No Logging',
};
const OWASP_COLORS = {
  A01:'#ff2d55', A02:'#ff6b00', A03:'#ffbd2e', A04:'#b44fff',
  A05:'#ff2d55', A06:'#00f0ff', A07:'#ff6b00', A08:'#b44fff',
  A09:'#ffbd2e', A10:'#00ff88',
};
const SCORE_COLOR = (s) => s >= 80 ? '#ff2d55' : s >= 50 ? '#ff6b00' : '#ffbd2e';

export default function ThreatIntelligence() {
  const { API } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [stats, setStats] = useState(null);

  const fetchLogs = useCallback(async () => {
    try {
      const [logsRes, statsRes] = await Promise.all([
        API.get('/attacks?limit=100'),
        API.get('/attacks/stats/summary'),
      ]);
      setLogs(logsRes.data.logs);
      setStats(statsRes.data);
    } catch (err) {
      toast.error('Failed to load threat logs');
    } finally {
      setLoading(false);
    }
  }, [API]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const filtered = logs.filter((l) => {
    const matchSearch = search === '' || l.ip?.includes(search) || l.primaryCategory?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || l.owaspId === filter;
    return matchSearch && matchFilter;
  });

  return (
    <div className="main-content">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 22, fontWeight: 700, color: '#e8f4ff', marginBottom: 6 }}>
            Threat Intelligence
          </h1>
          <div style={{ fontSize: 12, color: '#3a5070', fontFamily: 'JetBrains Mono, monospace' }}>
            All detected attack vectors with OWASP classification
          </div>
        </div>
        <button onClick={fetchLogs} className="btn btn-ghost" style={{ fontSize: 13 }}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Stats cards */}
      {stats && (
        <div style={{ display: 'flex', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
          {[
            { label: 'Total', value: stats.total, color: '#00f0ff' },
            { label: 'Today', value: stats.today, color: '#ff2d55' },
            { label: 'Unique IPs', value: stats.uniqueAttackers, color: '#00ff88' },
            { label: 'Avg Score', value: stats.avgThreatScore, color: '#ff6b00' },
          ].map(({ label, value, color }) => (
            <div key={label} style={{
              background: 'rgba(6,20,40,0.6)', border: '1px solid rgba(0,240,255,0.1)',
              borderRadius: 10, padding: '12px 20px', display: 'flex', gap: 12, alignItems: 'center',
            }}>
              <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 22, fontWeight: 700, color }}>{value || 0}</div>
              <div style={{ fontSize: 11, color: '#7a9bbf', fontFamily: 'JetBrains Mono, monospace' }}>{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={14} color="#3a5070" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search by IP or attack type..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-cyber"
            style={{ paddingLeft: 38 }}
            id="threat-search"
          />
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="input-cyber"
          style={{ width: 200 }}
          id="threat-filter"
        >
          <option value="all">All Categories</option>
          {Object.entries(OWASP_LABELS).map(([id, label]) => (
            <option key={id} value={id}>{id}: {label}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="glass-card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>OWASP</th>
                <th>IP ADDRESS</th>
                <th>CATEGORY</th>
                <th>SCORE</th>
                <th>LOCATION</th>
                <th>METHOD</th>
                <th>STATUS</th>
                <th>TIME</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40, color: '#3a5070' }}>Loading threat data...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40, color: '#3a5070' }}>
                  No attacks detected yet. Try simulating from the Dashboard or Simulator.
                </td></tr>
              ) : filtered.map((log) => (
                <motion.tr
                  key={log._id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onClick={() => setSelected(selected?._id === log._id ? null : log)}
                  style={{ cursor: 'pointer' }}
                >
                  <td>
                    <span style={{
                      fontFamily: 'Orbitron, sans-serif', fontSize: 11, fontWeight: 700,
                      color: OWASP_COLORS[log.owaspId] || '#7a9bbf',
                    }}>
                      {log.owaspId || '—'}
                    </span>
                  </td>
                  <td>
                    <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#ff2d55' }}>
                      {log.ip}
                    </span>
                  </td>
                  <td>
                    <span className="badge" style={{
                      background: `${OWASP_COLORS[log.owaspId] || '#7a9bbf'}15`,
                      color: OWASP_COLORS[log.owaspId] || '#7a9bbf',
                      border: `1px solid ${OWASP_COLORS[log.owaspId] || '#7a9bbf'}30`,
                    }}>
                      {log.primaryCategory || '—'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="threat-bar" style={{ width: 60 }}>
                        <div className="threat-bar-fill" style={{
                          width: `${log.threatScore}%`,
                          background: `linear-gradient(90deg, ${SCORE_COLOR(log.threatScore)}, ${SCORE_COLOR(log.threatScore)}88)`,
                        }} />
                      </div>
                      <span style={{ fontSize: 12, fontFamily: 'JetBrains Mono, monospace', color: SCORE_COLOR(log.threatScore) }}>
                        {log.threatScore}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#7a9bbf' }}>
                      <MapPin size={10} />
                      {log.geo?.city ? `${log.geo.city}, ${log.geo.country}` : 'Unknown'}
                    </div>
                  </td>
                  <td><span className="badge badge-cyan">{log.method}</span></td>
                  <td>
                    <span className="badge badge-green">MIRAGE</span>
                  </td>
                  <td>
                    <div style={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace', color: '#3a5070' }}>
                      {new Date(log.createdAt).toLocaleString()}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail panel */}
      {selected && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card"
          style={{ marginTop: 24, padding: 24 }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
            <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 16, color: OWASP_COLORS[selected.owaspId] || '#00f0ff' }}>
              {selected.owaspId} — {selected.primaryCategory}
            </div>
            <button onClick={() => setSelected(null)} className="btn btn-ghost" style={{ padding: '4px 12px', fontSize: 12 }}>
              Close
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
            {[
              { label: 'Source IP', value: selected.ip },
              { label: 'Threat Score', value: `${selected.threatScore}/100` },
              { label: 'Request Method', value: selected.method },
              { label: 'Path', value: selected.path },
              { label: 'User Agent', value: selected.userAgent?.substring(0, 40) + '...' },
              { label: 'Location', value: selected.geo ? `${selected.geo.city}, ${selected.geo.country}` : 'Unknown' },
            ].map(({ label, value }) => (
              <div key={label}>
                <div style={{ fontSize: 10, fontFamily: 'JetBrains Mono, monospace', color: '#00f0ff', letterSpacing: '0.1em', marginBottom: 6 }}>{label}</div>
                <div style={{ fontSize: 13, color: '#e8f4ff', fontFamily: 'JetBrains Mono, monospace' }}>{value || '—'}</div>
              </div>
            ))}
          </div>
          {selected.payload?.body && (
            <div style={{ marginTop: 20 }}>
              <div style={{ fontSize: 10, fontFamily: 'JetBrains Mono, monospace', color: '#00f0ff', letterSpacing: '0.1em', marginBottom: 8 }}>ATTACK PAYLOAD</div>
              <pre style={{
                background: 'rgba(0,20,40,0.8)', border: '1px solid rgba(0,240,255,0.1)',
                borderRadius: 8, padding: 16, overflow: 'auto', maxHeight: 200,
                fontSize: 11, color: '#7a9bbf', fontFamily: 'JetBrains Mono, monospace',
              }}>
                {JSON.stringify(selected.payload.body, null, 2)}
              </pre>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}

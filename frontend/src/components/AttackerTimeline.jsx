import { motion } from 'framer-motion';
import { Clock, MapPin, AlertTriangle } from 'lucide-react';

const OWASP_COLORS = {
  'A01': '#ff2d55', 'A02': '#ff6b00', 'A03': '#ffbd2e',
  'A04': '#b44fff', 'A05': '#ff2d55', 'A06': '#00f0ff',
  'A07': '#ff6b00', 'A08': '#b44fff', 'A09': '#ffbd2e',
  'A10': '#00ff88',
};

const OWASP_LABELS = {
  'A01': 'Injection', 'A02': 'Broken Auth', 'A03': 'Sensitive Data',
  'A04': 'XXE', 'A05': 'Access Control', 'A06': 'Misconfig',
  'A07': 'XSS', 'A08': 'Deserialize', 'A09': 'Known Vulns', 'A10': 'No Logging',
};

export default function AttackerTimeline({ events = [] }) {
  if (events.length === 0) {
    return (
      <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace', fontSize: 13 }}>
        No attacker activity yet
      </div>
    );
  }

  return (
    <div style={{ padding: '8px 0', position: 'relative' }}>
      {/* Vertical line */}
      <div style={{
        position: 'absolute',
        left: 31,
        top: 16,
        bottom: 16,
        width: 2,
        background: 'linear-gradient(to bottom, rgba(0,240,255,0.3), rgba(0,240,255,0.05))',
      }} />

      {events.map((event, i) => {
        const color = OWASP_COLORS[event.owaspId] || '#7a9bbf';
        return (
          <motion.div
            key={event._id || i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05, duration: 0.3 }}
            style={{ display: 'flex', gap: 16, marginBottom: 20, position: 'relative' }}
          >
            {/* Timeline dot */}
            <div style={{
              width: 14, height: 14,
              borderRadius: '50%',
              background: color,
              border: `3px solid ${color}44`,
              flexShrink: 0,
              marginTop: 4,
              marginLeft: 25,
              boxShadow: `0 0 10px ${color}66`,
            }} />

            {/* Content */}
            <div style={{
              flex: 1,
              background: `${color}08`,
              border: `1px solid ${color}22`,
              borderRadius: 10,
              padding: '10px 14px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                <span style={{
                  fontFamily: 'Orbitron, sans-serif',
                  fontSize: 11,
                  color,
                  fontWeight: 700,
                }}>
                  {event.owaspId}
                </span>
                <span style={{ fontSize: 12, color: 'var(--text-primary)', fontWeight: 600 }}>
                  {event.primaryCategory || OWASP_LABELS[event.owaspId] || 'Attack'}
                </span>
                <span style={{
                  fontSize: 10,
                  fontFamily: 'JetBrains Mono, monospace',
                  color: (event.threatScore || 0) >= 80 ? '#ff2d55' : '#ff6b00',
                  marginLeft: 'auto',
                }}>
                  Score: {event.threatScore || '?'}
                </span>
              </div>

              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
                  <AlertTriangle size={10} color="#ff2d55" />
                  {event.ip || '0.0.0.0'}
                </div>
                {event.geo?.city && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--text-muted)' }}>
                    <MapPin size={10} />
                    {event.geo.city}, {event.geo.country}
                  </div>
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--text-muted)' }}>
                  <Clock size={10} />
                  {new Date(event.createdAt || Date.now()).toLocaleTimeString()}
                </div>
              </div>

              {/* Mirage indicator */}
              <div style={{ marginTop: 6, fontSize: 10, color: '#00ff88', fontFamily: 'JetBrains Mono, monospace' }}>
                ✓ Mirage environment deployed — attacker trapped
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

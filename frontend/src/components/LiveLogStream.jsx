import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal as TerminalIcon, Wifi } from 'lucide-react';

const OWASP_COLORS = {
  'A01': '#ff2d55', 'A02': '#ff6b00', 'A03': '#ffbd2e',
  'A04': '#b44fff', 'A05': '#ff2d55', 'A06': '#00f0ff',
  'A07': '#ff6b00', 'A08': '#b44fff', 'A09': '#ffbd2e',
  'A10': '#00ff88',
};

export default function LiveLogStream({ logs = [], maxLines = 30 }) {
  const scrollRef = useRef(null);
  const [visibleLogs, setVisibleLogs] = useState([]);

  useEffect(() => {
    setVisibleLogs(logs.slice(0, maxLines));
  }, [logs, maxLines]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [visibleLogs]);

  return (
    <div className="terminal" style={{ minHeight: 320 }}>
      <div className="terminal-header">
        <div className="terminal-dot red" />
        <div className="terminal-dot yellow" />
        <div className="terminal-dot green" />
        <span style={{ flex: 1, fontSize: 11, color: '#3a5070', fontFamily: 'JetBrains Mono, monospace', marginLeft: 8 }}>
          mirage-ai — threat_monitor
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#00ff88' }}>
          <Wifi size={12} />
          LIVE
        </div>
      </div>

      <div
        ref={scrollRef}
        className="terminal-body"
        style={{ height: 300, overflowY: 'auto', padding: '12px 16px' }}
      >
        {visibleLogs.length === 0 ? (
          <div style={{ color: '#3a5070', fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }}>
            <span style={{ color: '#00ff88' }}>$</span> Waiting for attack signals...
            <span className="terminal-cursor" />
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {visibleLogs.map((log, i) => (
              <motion.div
                key={log._id || log.id || i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
                className="terminal-line"
                style={{ marginBottom: 6, display: 'flex', gap: 8, alignItems: 'flex-start', flexWrap: 'wrap' }}
              >
                {/* Timestamp */}
                <span style={{ color: '#3a5070', fontSize: 11, flexShrink: 0 }}>
                  {new Date(log.createdAt || Date.now()).toLocaleTimeString('en-US', { hour12: false })}
                </span>

                {/* OWASP badge */}
                <span style={{
                  color: OWASP_COLORS[log.owaspId] || '#00f0ff',
                  fontSize: 10,
                  fontWeight: 700,
                  background: `${OWASP_COLORS[log.owaspId] || '#00f0ff'}18`,
                  border: `1px solid ${OWASP_COLORS[log.owaspId] || '#00f0ff'}44`,
                  borderRadius: 4,
                  padding: '1px 6px',
                  flexShrink: 0,
                }}>
                  {log.owaspId || 'A??'}
                </span>

                {/* IP */}
                <span style={{ color: '#ff2d55', fontWeight: 600, fontSize: 12 }}>
                  {log.ip || '0.0.0.0'}
                </span>

                {/* Arrow */}
                <span style={{ color: '#3a5070' }}>→</span>

                {/* Category */}
                <span style={{ color: '#e8f4ff', fontSize: 12 }}>
                  {log.primaryCategory || 'Unknown'}
                </span>

                {/* Score */}
                <span style={{
                  color: (log.threatScore || 0) >= 80 ? '#ff2d55' : (log.threatScore || 0) >= 50 ? '#ff6b00' : '#ffbd2e',
                  fontSize: 11,
                  marginLeft: 'auto',
                }}>
                  [{log.threatScore || 0}/100]
                </span>

                {/* Mirage tag */}
                <span style={{ fontSize: 10, color: '#00ff88', fontStyle: 'italic' }}>
                  →mirage
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
        {visibleLogs.length > 0 && (
          <div style={{ display: 'flex', gap: 6, marginTop: 8, color: '#3a5070', fontSize: 11 }}>
            <span style={{ color: '#00ff88' }}>$</span>
            <span>Monitoring active... </span>
            <span className="terminal-cursor" />
          </div>
        )}
      </div>
    </div>
  );
}

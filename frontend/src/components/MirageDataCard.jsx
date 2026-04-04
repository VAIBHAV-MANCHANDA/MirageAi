import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Download, Cpu, Shield } from 'lucide-react';
import { useState } from 'react';

export default function MirageDataCard({ data, type = 'users', onDownload, isRevealed = false }) {
  const [revealed, setRevealed] = useState(isRevealed);
  const [showReveal, setShowReveal] = useState(false);

  const handleReveal = () => {
    setShowReveal(true);
    setTimeout(() => { setShowReveal(false); setRevealed(true); }, 2000);
  };

  return (
    <div className="glass-card" style={{ padding: 24, position: 'relative', overflow: 'hidden' }}>
      {/* "AI Generated" watermark */}
      {revealed && (
        <div style={{
          position: 'absolute',
          top: 20, right: -30,
          transform: 'rotate(45deg)',
          background: 'rgba(0,255,136,0.15)',
          border: '1px solid rgba(0,255,136,0.3)',
          color: '#00ff88',
          fontSize: 9,
          fontFamily: 'JetBrains Mono, monospace',
          fontWeight: 700,
          padding: '2px 40px',
          letterSpacing: '0.1em',
          zIndex: 10,
        }}>
          AI GENERATED
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <div style={{
          background: revealed ? 'rgba(0,255,136,0.1)' : 'rgba(255,45,85,0.1)',
          border: `1px solid ${revealed ? 'rgba(0,255,136,0.3)' : 'rgba(255,45,85,0.3)'}`,
          borderRadius: 8,
          width: 36, height: 36,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {revealed ? <Cpu size={18} color="#00ff88" /> : <Shield size={18} color="#ff2d55" />}
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
            {revealed ? 'Mirage Data — AI Generated' : 'Captured Database Dump'}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
            {data?.length || 0} records • {type}
          </div>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 10 }}>
          {onDownload && (
            <button className="btn btn-ghost" style={{ padding: '6px 12px', fontSize: 12 }} onClick={onDownload}>
              <Download size={13} /> CSV
            </button>
          )}
          {!revealed && (
            <button className="btn btn-success" style={{ padding: '6px 12px', fontSize: 12 }} onClick={handleReveal}>
              <Eye size={13} /> Reveal
            </button>
          )}
        </div>
      </div>

      {/* Reveal Animation */}
      <AnimatePresence>
        {showReveal && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.2 }}
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(0,20,10,0.95)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 20,
              borderRadius: 16,
            }}
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              style={{ marginBottom: 16 }}
            >
              <Cpu size={40} color="#00ff88" />
            </motion.div>
            <div style={{ fontFamily: 'Orbitron, sans-serif', color: '#00ff88', fontSize: 16, fontWeight: 700, textAlign: 'center' }}>
              MIRAGE REVEALED
            </div>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#7a9bbf', marginTop: 8, textAlign: 'center' }}>
              This data was generated {Math.floor(Math.random() * 5) + 1} seconds ago by AI
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Data preview table */}
      <div style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              {data?.[0] && Object.keys(data[0]).slice(0, 5).map((k) => (
                <th key={k}>{k.replace(/_/g, ' ')}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(data || []).slice(0, 8).map((row, i) => (
              <tr key={i}>
                {Object.values(row).slice(0, 5).map((val, j) => (
                  <td key={j} style={{ position: 'relative' }}>
                    {!revealed ? (
                      <span style={{
                        background: 'rgba(255,45,85,0.1)',
                        borderRadius: 3,
                        padding: '2px 6px',
                        color: 'var(--text-secondary)',
                        fontFamily: 'JetBrains Mono, monospace',
                        fontSize: 11,
                      }}>
                        {String(val)?.substring(0, 20) || '—'}
                      </span>
                    ) : (
                      <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#00ff88' }}>
                        {String(val)?.substring(0, 20) || '—'}
                      </span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {revealed && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            marginTop: 16,
            padding: '10px 14px',
            background: 'rgba(0,255,136,0.06)',
            border: '1px solid rgba(0,255,136,0.2)',
            borderRadius: 8,
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 11,
            color: '#00ff88',
          }}
        >
          🎭 MIRAGE COMPLETE — This data was fabricated by Mirage AI Engine in real-time.
          The attacker was never exposed to real data. Every record is statistically realistic but entirely fake.
        </motion.div>
      )}
    </div>
  );
}

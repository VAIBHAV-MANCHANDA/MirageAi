import { AnimatePresence, motion } from 'framer-motion';
import { useMirage } from '../context/MirageContext';
import { Shield, X, AlertTriangle } from 'lucide-react';

export default function BreachAlert() {
  const { breachActive, currentAttack, clearBreach } = useMirage();

  return (
    <AnimatePresence>
      {breachActive && (
        <>
          {/* Red border pulse */}
          <div className="breach-overlay" />

          {/* Alert banner */}
          <motion.div
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -100, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            style={{
              position: 'fixed',
              top: 20,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 10000,
              background: 'rgba(255, 45, 85, 0.15)',
              border: '2px solid #ff2d55',
              borderRadius: 16,
              backdropFilter: 'blur(20px)',
              padding: '16px 24px',
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              minWidth: 500,
              boxShadow: '0 0 40px rgba(255, 45, 85, 0.4)',
            }}
          >
            {/* Icon pulse */}
            <motion.div
              animate={{ scale: [1, 1.2, 1], opacity: [1, 0.7, 1] }}
              transition={{ duration: 0.8, repeat: Infinity }}
              style={{
                background: 'rgba(255, 45, 85, 0.2)',
                borderRadius: '50%',
                width: 48, height: 48,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                border: '2px solid rgba(255, 45, 85, 0.5)',
              }}
            >
              <AlertTriangle size={22} color="#ff2d55" />
            </motion.div>

            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <span style={{
                  fontFamily: 'Orbitron, sans-serif',
                  fontSize: 14,
                  fontWeight: 700,
                  color: '#ff2d55',
                  letterSpacing: '0.1em',
                  textShadow: '0 0 20px #ff2d55',
                }}>
                  ⚠ BREACH DETECTED
                </span>
                <span className="badge badge-red">MIRAGE ACTIVE</span>
              </div>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#7a9bbf' }}>
                {currentAttack?.category || 'Unknown Attack'} detected from{' '}
                <span style={{ color: '#ff2d55' }}>{currentAttack?.ip || '0.0.0.0'}</span>
                {' '} — Threat Score:{' '}
                <span style={{ color: '#ff6b00' }}>{currentAttack?.threatScore || 90}/100</span>
              </div>
              <div style={{ fontSize: 11, color: '#3a5070', marginTop: 4, fontFamily: 'JetBrains Mono, monospace' }}>
                Mirage Engine activated — deploying fake environment...
              </div>
            </div>

            <button
              onClick={clearBreach}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#3a5070', flexShrink: 0 }}
            >
              <X size={18} />
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

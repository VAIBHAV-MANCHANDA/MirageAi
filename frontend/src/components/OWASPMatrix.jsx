import { motion } from 'framer-motion';

const OWASP_ATTACKS = [
  { id: 'A01', name: 'Injection', short: 'SQLi/NoSQLi' },
  { id: 'A02', name: 'Broken Auth', short: 'Brute Force' },
  { id: 'A03', name: 'Sensitive Data', short: 'Data Exposure' },
  { id: 'A04', name: 'XXE', short: 'XML Entities' },
  { id: 'A05', name: 'Access Ctrl', short: 'Path Traversal' },
  { id: 'A06', name: 'Misconfig', short: 'Env Exposure' },
  { id: 'A07', name: 'XSS', short: 'Script Inject' },
  { id: 'A08', name: 'Deserial.', short: 'Object Inject' },
  { id: 'A09', name: 'Known Vulns', short: 'Log4j / CVEs' },
  { id: 'A10', name: 'No Logging', short: 'Log Evasion' },
];

export default function OWASPMatrix({ triggeredIds = [], onSelect }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(5, 1fr)',
      gap: 8,
    }}>
      {OWASP_ATTACKS.map((attack) => {
        const isTriggered = triggeredIds.includes(attack.id);
        return (
          <motion.div
            key={attack.id}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => onSelect?.(attack)}
            className={`owasp-cell ${isTriggered ? 'triggered' : ''}`}
            style={{ cursor: onSelect ? 'pointer' : 'default' }}
          >
            <div style={{
              fontFamily: 'Orbitron, sans-serif',
              fontSize: 13,
              fontWeight: 700,
              color: isTriggered ? '#ff2d55' : '#00f0ff',
              marginBottom: 4,
              textShadow: isTriggered ? '0 0 10px #ff2d55' : 'none',
            }}>
              {attack.id}
            </div>
            <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>
              {attack.name}
            </div>
            <div style={{ fontSize: 9, color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
              {attack.short}
            </div>
            {isTriggered && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                style={{
                  marginTop: 6,
                  fontSize: 9,
                  color: '#ff2d55',
                  fontFamily: 'JetBrains Mono, monospace',
                  fontWeight: 700,
                }}
              >
                ● DETECTED
              </motion.div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}

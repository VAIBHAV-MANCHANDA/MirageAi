import { motion } from 'framer-motion';
import { MapPin, Globe } from 'lucide-react';

// Simplified SVG world map with attack dots
const ATTACK_LOCATIONS = [
  { country: 'Russia',      city: 'Moscow',    x: 62, y: 28, count: 0 },
  { country: 'China',       city: 'Beijing',   x: 76, y: 33, count: 0 },
  { country: 'North Korea', city: 'Pyongyang', x: 79, y: 32, count: 0 },
  { country: 'Iran',        city: 'Tehran',    x: 60, y: 38, count: 0 },
  { country: 'Romania',     city: 'Bucharest', x: 54, y: 30, count: 0 },
  { country: 'Brazil',      city: 'São Paulo', x: 30, y: 65, count: 0 },
  { country: 'Ukraine',     city: 'Kyiv',      x: 55, y: 28, count: 0 },
  { country: 'Nigeria',     city: 'Lagos',     x: 47, y: 53, count: 0 },
  { country: 'India',       city: 'Mumbai',    x: 67, y: 45, count: 0 },
  { country: 'Turkey',      city: 'Istanbul',  x: 56, y: 35, count: 0 },
];

export default function WorldMap({ geoData = [] }) {
  // Merge real data with default locations
  const locations = ATTACK_LOCATIONS.map((loc) => {
    const real = geoData.find((g) => g.country === loc.country);
    return { ...loc, count: real?.count || Math.floor(Math.random() * 20) + 1 };
  });

  const maxCount = Math.max(...locations.map((l) => l.count), 1);

  return (
    <div style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', background: 'rgba(0,20,40,0.5)', border: '1px solid rgba(0,240,255,0.1)' }}>
      <div style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid rgba(0,240,255,0.1)' }}>
        <Globe size={16} color="#00f0ff" />
        <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: '#7a9bbf' }}>
          ATTACK ORIGIN MAP — LIVE
        </span>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
          <motion.div
            animate={{ opacity: [1, 0, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
            style={{ width: 6, height: 6, borderRadius: '50%', background: '#ff2d55' }}
          />
          <span style={{ fontSize: 10, color: '#ff2d55', fontFamily: 'JetBrains Mono, monospace' }}>TRACKING</span>
        </div>
      </div>

      <svg
        viewBox="0 0 100 60"
        style={{ width: '100%', display: 'block', height: 280 }}
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Ocean background */}
        <rect width="100" height="60" fill="rgba(0,10,25,0.8)" />

        {/* Simplified continent shapes */}
        {/* North America */}
        <path d="M 8 12 L 25 10 L 28 15 L 26 25 L 22 30 L 15 32 L 10 28 L 7 22 Z" fill="rgba(0,240,255,0.08)" stroke="rgba(0,240,255,0.2)" strokeWidth="0.3" />
        {/* South America */}
        <path d="M 20 38 L 30 36 L 34 42 L 32 55 L 25 58 L 20 52 Z" fill="rgba(0,240,255,0.08)" stroke="rgba(0,240,255,0.2)" strokeWidth="0.3" />
        {/* Europe */}
        <path d="M 44 16 L 56 14 L 58 22 L 54 26 L 48 25 L 44 20 Z" fill="rgba(0,240,255,0.08)" stroke="rgba(0,240,255,0.2)" strokeWidth="0.3" />
        {/* Africa */}
        <path d="M 44 28 L 56 27 L 58 38 L 54 52 L 48 54 L 43 45 Z" fill="rgba(0,240,255,0.08)" stroke="rgba(0,240,255,0.2)" strokeWidth="0.3" />
        {/* Asia */}
        <path d="M 57 14 L 84 12 L 86 28 L 80 35 L 70 36 L 58 30 L 56 22 Z" fill="rgba(0,240,255,0.08)" stroke="rgba(0,240,255,0.2)" strokeWidth="0.3" />
        {/* Australia */}
        <path d="M 76 42 L 88 40 L 90 50 L 84 54 L 76 52 Z" fill="rgba(0,240,255,0.08)" stroke="rgba(0,240,255,0.2)" strokeWidth="0.3" />

        {/* Grid lines */}
        {[20, 40, 60, 80].map((x) => (
          <line key={x} x1={x} y1="0" x2={x} y2="60" stroke="rgba(0,240,255,0.05)" strokeWidth="0.2" />
        ))}
        {[15, 30, 45].map((y) => (
          <line key={y} x1="0" y1={y} x2="100" y2={y} stroke="rgba(0,240,255,0.05)" strokeWidth="0.2" />
        ))}

        {/* Target: server location (center-ish) */}
        <circle cx="40" cy="22" r="1.5" fill="rgba(0,240,255,0.8)" />
        <circle cx="40" cy="22" r="3" fill="none" stroke="rgba(0,240,255,0.3)" strokeWidth="0.4">
          <animate attributeName="r" values="1.5;5;1.5" dur="3s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="1;0;1" dur="3s" repeatCount="indefinite" />
        </circle>

        {/* Attack origin dots */}
        {locations.map((loc, i) => {
          const intensity = loc.count / maxCount;
          const r = 0.5 + intensity * 1.5;
          return (
            <g key={i}>
              {/* Attack line to server */}
              <line
                x1={loc.x} y1={loc.y}
                x2="40" y2="22"
                stroke="rgba(255,45,85,0.15)"
                strokeWidth="0.2"
                strokeDasharray="1 2"
              />
              {/* Attack dot */}
              <circle cx={loc.x} cy={loc.y} r={r + 1} fill="rgba(255,45,85,0.1)">
                <animate attributeName="r" values={`${r};${r + 2};${r}`} dur={`${1.5 + i * 0.3}s`} repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.8;0.2;0.8" dur={`${1.5 + i * 0.3}s`} repeatCount="indefinite" />
              </circle>
              <circle cx={loc.x} cy={loc.y} r={r} fill="#ff2d55" opacity="0.9" />
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      <div style={{ padding: '8px 16px', display: 'flex', gap: 16, flexWrap: 'wrap', borderTop: '1px solid rgba(0,240,255,0.1)' }}>
        {locations.slice(0, 5).map((loc) => (
          <div key={loc.country} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <MapPin size={10} color="#ff2d55" />
            <span style={{ fontSize: 10, fontFamily: 'JetBrains Mono, monospace', color: '#7a9bbf' }}>
              {loc.city} ({loc.count})
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

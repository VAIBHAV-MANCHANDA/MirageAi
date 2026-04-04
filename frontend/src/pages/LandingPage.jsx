import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Shield, Eye, Zap, ChevronRight, Lock, Activity, Globe } from 'lucide-react';
import { useEffect, useRef } from 'react';

const FEATURES = [
  { icon: Eye, title: 'Deception Engine', desc: 'AI generates hyper-realistic fake environments that trap attackers in a believable mirage.', color: '#00f0ff' },
  { icon: Shield, title: 'OWASP Top 10', desc: 'Detects and responds to all 10 OWASP attack categories with tailored fake responses.', color: '#00ff88' },
  { icon: Zap, title: 'Real-Time Detection', desc: 'Every request is analyzed in milliseconds with threat scoring and instant mirage activation.', color: '#ff6b00' },
  { icon: Globe, title: 'Global Tracking', desc: 'Map and track attacker origins worldwide, building intelligence while serving fake data.', color: '#b44fff' },
  { icon: Activity, title: 'Live Analytics', desc: 'Real-time dashboards show attacker journeys, behavior patterns, and trapped sessions.', color: '#ffbd2e' },
  { icon: Lock, title: 'Session Persistence', desc: 'Each attacker gets a consistent fake identity — the same fake world every time they return.', color: '#00f0ff' },
];

// Animated matrix background characters
function MatrixRain({ count = 20 }) {
  const chars = '01アイウエオカキクケコサシスセソABCDEFGHIJKLMNOPQRSTUVWXYZ';
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} style={{
          position: 'absolute',
          top: '-100%',
          left: `${(i / count) * 100}%`,
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: 14,
          color: 'rgba(0, 255, 136, 0.12)',
          animation: `matrix-rain ${4 + (i % 5)}s linear ${(i * 0.3) % 4}s infinite`,
          userSelect: 'none',
          writingMode: 'vertical-rl',
          letterSpacing: '6px',
        }}>
          {Array.from({ length: 20 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')}
        </div>
      ))}
    </div>
  );
}

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', position: 'relative', overflow: 'hidden' }}>
      <MatrixRain count={25} />

      {/* Radial glow */}
      <div style={{
        position: 'fixed',
        top: '30%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 800, height: 800,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0,240,255,0.06) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* Navbar-like header */}
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        padding: '16px 40px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: 'rgba(2,4,8,0.8)',
        borderBottom: '1px solid rgba(0,240,255,0.08)',
        backdropFilter: 'blur(20px)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, #00f0ff, #0066ff)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 20px rgba(0,240,255,0.5)',
          }}>
            <Eye size={20} color="#000" />
          </div>
          <span style={{
            fontFamily: 'Orbitron, sans-serif', fontSize: 20, fontWeight: 700,
            color: '#00f0ff', letterSpacing: '0.08em',
            textShadow: '0 0 30px rgba(0,240,255,0.5)',
          }}>
            MIRAGE<span style={{ color: '#7a9bbf' }}>AI</span>
          </span>
        </div>
        <Link to="/login">
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            className="btn btn-primary"
          >
            Access Control Center <ChevronRight size={16} />
          </motion.button>
        </Link>
      </div>

      {/* Hero */}
      <div style={{
        minHeight: '100vh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        textAlign: 'center', padding: '120px 40px 80px',
        position: 'relative', zIndex: 1,
      }}>
        {/* Status badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'rgba(0,255,136,0.08)',
            border: '1px solid rgba(0,255,136,0.25)',
            borderRadius: 30, padding: '6px 18px',
            marginBottom: 32,
          }}
        >
          <motion.div
            animate={{ opacity: [1,0,1] }}
            transition={{ duration: 1, repeat: Infinity }}
            style={{ width: 7, height: 7, borderRadius: '50%', background: '#00ff88' }}
          />
          <span style={{ fontSize: 12, fontFamily: 'JetBrains Mono, monospace', color: '#00ff88', letterSpacing: '0.1em' }}>
            THREAT DECEPTION SYSTEM ONLINE
          </span>
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          style={{
            fontFamily: 'Orbitron, sans-serif',
            fontSize: 'clamp(40px, 7vw, 90px)',
            fontWeight: 900,
            lineHeight: 1.1,
            marginBottom: 24,
            letterSpacing: '-0.02em',
          }}
        >
          <span style={{
            background: 'linear-gradient(135deg, #00f0ff, #0066ff)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            display: 'block',
          }}>
            MIRAGE
          </span>
          <span style={{ color: '#e8f4ff', fontSize: '0.6em', letterSpacing: '0.05em' }}>
            AI DECEPTION PLATFORM
          </span>
        </motion.h1>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          style={{
            fontSize: 'clamp(16px, 2.5vw, 24px)',
            color: '#7a9bbf',
            maxWidth: 700, marginBottom: 16,
            fontStyle: 'italic',
          }}
        >
          "We don't stop hackers.
          <br />
          <span style={{ color: '#00f0ff' }}>We make them believe they've already won.</span>"
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          style={{ fontSize: 15, color: '#3a5070', maxWidth: 600, marginBottom: 48 }}
        >
          An AI-powered honeypot and deception system that detects OWASP Top 10 attacks
          and dynamically deploys fake environments to trap, study, and expose attackers in real-time.
        </motion.p>

        {/* CTA buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}
        >
          <Link to="/login">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn btn-primary"
              style={{ padding: '14px 32px', fontSize: 16 }}
            >
              <Shield size={18} /> Enter Control Center
            </motion.button>
          </Link>
          <motion.button
            whileHover={{ scale: 1.03 }}
            className="btn btn-ghost"
            style={{ padding: '14px 32px', fontSize: 16 }}
            onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
          >
            <Eye size={18} /> Watch Demo
          </motion.button>
        </motion.div>

        {/* Floating stats */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.3 }}
          style={{ display: 'flex', gap: 40, marginTop: 80, flexWrap: 'wrap', justifyContent: 'center' }}
        >
          {[
            { label: 'OWASP Attacks Covered', value: '10/10' },
            { label: 'Fake Records Generated', value: '∞' },
            { label: 'Detection Accuracy', value: '98.7%' },
            { label: 'Response Time', value: '<3ms' },
          ].map(({ label, value }) => (
            <div key={label} style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 28, fontWeight: 700, color: '#00f0ff', textShadow: '0 0 20px rgba(0,240,255,0.4)' }}>
                {value}
              </div>
              <div style={{ fontSize: 11, color: '#3a5070', fontFamily: 'JetBrains Mono, monospace', letterSpacing: '0.1em', marginTop: 4 }}>
                {label}
              </div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Features section */}
      <div id="features" style={{ padding: '80px 40px', position: 'relative', zIndex: 1, maxWidth: 1200, margin: '0 auto' }}>
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{
            fontFamily: 'Orbitron, sans-serif', fontSize: 32, fontWeight: 700,
            textAlign: 'center', marginBottom: 16,
            color: '#e8f4ff', letterSpacing: '0.05em',
          }}
        >
          SYSTEM CAPABILITIES
        </motion.h2>
        <div style={{ textAlign: 'center', color: '#3a5070', marginBottom: 60, fontSize: 14 }}>
          Every layer of the deception architecture explained
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24 }}>
          {FEATURES.map(({ icon: Icon, title, desc, color }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -6 }}
              className="glass-card"
              style={{ padding: 28 }}
            >
              <div style={{
                width: 48, height: 48, borderRadius: 12,
                background: `${color}18`,
                border: `1px solid ${color}33`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: 16,
                boxShadow: `0 0 20px ${color}22`,
              }}>
                <Icon size={22} color={color} />
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#e8f4ff', marginBottom: 10 }}>{title}</h3>
              <p style={{ fontSize: 13, color: '#7a9bbf', lineHeight: 1.7 }}>{desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Bottom CTA */}
      <div style={{
        padding: '80px 40px',
        textAlign: 'center',
        borderTop: '1px solid rgba(0,240,255,0.08)',
        position: 'relative', zIndex: 1,
      }}>
        <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 11, color: '#3a5070', letterSpacing: '0.2em', marginBottom: 16 }}>
          READY TO DEPLOY?
        </div>
        <Link to="/login">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="btn btn-primary"
            style={{ padding: '16px 48px', fontSize: 18 }}
          >
            Launch Mirage AI <ChevronRight size={20} />
          </motion.button>
        </Link>
        <div style={{ marginTop: 24, fontSize: 11, color: '#3a5070', fontFamily: 'JetBrains Mono, monospace' }}>
          Default credentials: admin / mirage2024 (run /api/auth/seed-admin first)
        </div>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function TerminalEmulator({ lines = [], title = 'attack_terminal', isRunning = false }) {
  const bottomRef = useRef(null);
  const [displayedLines, setDisplayedLines] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showCursor, setShowCursor] = useState(true);

  // Cursor blink
  useEffect(() => {
    const interval = setInterval(() => setShowCursor((v) => !v), 500);
    return () => clearInterval(interval);
  }, []);

  // Typewriter effect: reveal lines one by one
  useEffect(() => {
    if (!isRunning) {
      setDisplayedLines(lines);
      setCurrentIndex(lines.length);
      return;
    }
    setDisplayedLines([]);
    setCurrentIndex(0);
  }, [lines, isRunning]);

  useEffect(() => {
    if (!isRunning || currentIndex >= lines.length) return;
    const delay = lines[currentIndex]?.delay || 300;
    const timer = setTimeout(() => {
      setDisplayedLines((prev) => [...prev, lines[currentIndex]]);
      setCurrentIndex((i) => i + 1);
    }, delay);
    return () => clearTimeout(timer);
  }, [currentIndex, lines, isRunning]);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [displayedLines]);

  return (
    <div className="terminal" style={{ height: '100%', minHeight: 400 }}>
      <div className="terminal-header">
        <div className="terminal-dot red" />
        <div className="terminal-dot yellow" />
        <div className="terminal-dot green" />
        <span style={{
          flex: 1,
          fontSize: 11,
          fontFamily: 'JetBrains Mono, monospace',
          color: '#3a5070',
          marginLeft: 8,
        }}>
          {title}
        </span>
        {isRunning && (
          <motion.span
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
            style={{ fontSize: 10, color: '#00ff88', fontFamily: 'JetBrains Mono, monospace' }}
          >
            ● EXECUTING
          </motion.span>
        )}
      </div>

      <div
        className="terminal-body"
        style={{ height: 360, overflowY: 'auto', padding: '14px 18px', lineHeight: 1.8 }}
      >
        <AnimatePresence initial={false}>
          {displayedLines.map((line, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -5 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.1 }}
              className="terminal-line"
            >
              {line.type === 'command' && (
                <span>
                  <span style={{ color: '#00ff88' }}>attacker@host</span>
                  <span style={{ color: '#7a9bbf' }}>:~$</span>
                  <span style={{ color: '#e8f4ff', marginLeft: 8 }}>{line.text}</span>
                </span>
              )}
              {line.type === 'output' && (
                <span style={{ color: '#cce8d0', paddingLeft: 16, display: 'block' }}>{line.text}</span>
              )}
              {line.type === 'success' && (
                <span style={{ color: '#00ff88', paddingLeft: 16, display: 'block', fontWeight: 600 }}>
                  ✓ {line.text}
                </span>
              )}
              {line.type === 'error' && (
                <span style={{ color: '#ff2d55', paddingLeft: 16, display: 'block' }}>✗ {line.text}</span>
              )}
              {line.type === 'info' && (
                <span style={{ color: '#00f0ff', paddingLeft: 16, display: 'block' }}>▸ {line.text}</span>
              )}
              {line.type === 'warning' && (
                <span style={{ color: '#ff6b00', paddingLeft: 16, display: 'block' }}>⚠ {line.text}</span>
              )}
              {line.type === 'progress' && (
                <div style={{ paddingLeft: 16 }}>
                  <span style={{ color: '#7a9bbf' }}>{line.text}</span>
                  <div style={{
                    marginTop: 4,
                    height: 4,
                    borderRadius: 2,
                    background: 'rgba(0,255,136,0.15)',
                    overflow: 'hidden',
                  }}>
                    <motion.div
                      initial={{ width: '0%' }}
                      animate={{ width: '100%' }}
                      transition={{ duration: line.duration || 2, ease: 'linear' }}
                      style={{ height: '100%', background: 'linear-gradient(90deg, #00ff88, #00f0ff)', borderRadius: 2 }}
                    />
                  </div>
                </div>
              )}
              {!line.type && (
                <span style={{ color: '#7a9bbf' }}>{line.text || line}</span>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Cursor */}
        {(isRunning || currentIndex < lines.length) && (
          <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
            <span style={{ color: '#00ff88' }}>attacker@host</span>
            <span style={{ color: '#7a9bbf' }}>:~$</span>
            {showCursor && (
              <span style={{ background: '#00ff88', width: 8, height: 16, display: 'inline-block', verticalAlign: 'middle', marginLeft: 8 }} />
            )}
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}

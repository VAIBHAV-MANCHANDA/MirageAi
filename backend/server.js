const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const threatDetector = require('./middleware/threatDetector');
const authRoutes = require('./routes/auth');
const attackRoutes = require('./routes/attacks');
const mirageRoutes = require('./routes/mirage');
const dashboardRoutes = require('./routes/dashboard');

const app = express();
const PORT = process.env.PORT || 5000;

// ── CORS ─────────────────────────────────────────────
const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(',').map((o) => o.trim())
  : ['http://localhost:5173', 'https://mirage-ai-navy.vercel.app'];


  
app.use(cors({
 origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
      return callback(null, true);
    }
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));

// ── Body parsing ─────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Logging ──────────────────────────────────────────
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// ── Rate limiting ────────────────────────────────────
const limiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 200,
  message: { error: 'Too many requests' },
});
app.use(limiter);

// ── Threat Detection ─────────────────────────────────
app.use(threatDetector);

// ── Routes ───────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/attacks', attackRoutes);
app.use('/api/mirage', mirageRoutes);
app.use('/api/dashboard', dashboardRoutes);

// ── Health check ─────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'Mirage AI Online',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    tagline: "We don't stop hackers. We make them believe they've already won.",
  });
});

// ── Global error handler ─────────────────────────────
app.use((err, req, res, next) => {
  console.error('[ERROR]', err.message);
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : err.message,
    timestamp: new Date().toISOString(),
  });
});

// ── Seed Admin ───────────────────────────────────────
async function seedAdmin() {
  try {
    const User = require('./models/User');
    const exists = await User.findOne({ username: 'admin' });

    if (!exists) {
      const admin = new User({
        username: 'admin',
        email: 'admin@mirage-ai.com',
        password: 'mirage2024',
        role: 'admin',
      });
      await admin.save();
      console.log('👤 Admin account created');
    } else {
      console.log('👤 Admin already exists');
    }
  } catch (err) {
    console.error('⚠️ Admin seed failed:', err.message);
  }
}

// ── Start Server ─────────────────────────────────────
async function startServer() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI not defined in environment variables");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log('✅ MongoDB connected');

    await seedAdmin();

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });

  } catch (err) {
    console.error('❌ Server failed to start:', err.message);
    process.exit(1);
  }
}

startServer();
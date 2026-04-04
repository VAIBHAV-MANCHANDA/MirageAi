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

// ── CORS ────────────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

// ── Body parsing ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Logging ──────────────────────────────────────────────────────────────────
app.use(morgan('dev'));

// ── Rate limiting ─────────────────────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 200,
  message: { error: 'Too many requests' },
});
app.use(limiter);

// ── Threat Detection Middleware (core of Mirage) ──────────────────────────────
app.use(threatDetector);

// ── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/attacks', attackRoutes);
app.use('/api/mirage', mirageRoutes);
app.use('/api/dashboard', dashboardRoutes);

// ── Health check ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'Mirage AI Online',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    tagline: "We don't stop hackers. We make them believe they've already won.",
  });
});

// ── Global error handler ──────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('[ERROR]', err.message);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    timestamp: new Date().toISOString(),
  });
});

// ── Auto-seed admin on every startup ─────────────────────────────────────────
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
      console.log('👤 Admin account auto-created: admin / mirage2024');
    } else {
      console.log('👤 Admin account ready');
    }
  } catch (err) {
    console.error('⚠️  Admin seed failed:', err.message);
  }
}

// ── MongoDB + Server start ────────────────────────────────────────────────────
async function startServer() {
  let mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mirage-ai';

  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 3000 });
    console.log('\n🔮 Mirage AI Backend Starting...');
    console.log('📦 MongoDB connected →', mongoUri);
  } catch (err) {
    console.log('⚠️  Local MongoDB not found — starting in-memory database...');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongod = await MongoMemoryServer.create();
      mongoUri = mongod.getUri();
      await mongoose.connect(mongoUri);
      console.log('✅ In-memory MongoDB started (no external DB needed)');
    } catch (memErr) {
      console.error('❌ Database startup failed:', memErr.message);
      process.exit(1);
    }
  }

  // Always ensure admin exists after DB connects
  await seedAdmin();

  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`🛡️  Threat detection engine ACTIVE`);
    console.log(`🎭 Mirage engine READY`);
    console.log(`🔑 Login: admin / mirage2024\n`);
  });
}

startServer();


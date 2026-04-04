const express = require('express');
const AttackLog = require('../models/AttackLog');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// ── Get all attack logs (admin only) ──────────────────────────────────────────
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { limit = 50, page = 1, category, minScore } = req.query;
    const filter = {};
    if (category) filter.primaryCategory = category;
    if (minScore) filter.threatScore = { $gte: parseInt(minScore) };

    const logs = await AttackLog.find(filter)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await AttackLog.countDocuments(filter);

    res.json({ logs, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Get single attack log ─────────────────────────────────────────────────────
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const log = await AttackLog.findById(req.params.id);
    if (!log) return res.status(404).json({ error: 'Attack log not found' });
    res.json(log);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Create attack log (used by threat detector + simulator) ───────────────────
router.post('/', async (req, res) => {
  try {
    const {
      ip, threatScore, primaryCategory, owaspId, method, path,
      payload, userAgent, status, attackTypes
    } = req.body;

    // Generate mock geo data for demo
    const geoData = generateMockGeo();

    const log = new AttackLog({
      ip: ip || req.threatInfo?.ip || '0.0.0.0',
      threatScore: threatScore || req.threatInfo?.threatScore || 50,
      primaryCategory: primaryCategory || 'Injection',
      owaspId: owaspId || 'A01',
      method: method || 'POST',
      path: path || '/api/test',
      payload: payload || {},
      userAgent: userAgent || 'AttackSimulator/1.0',
      status: status || 'mirage_active',
      attackTypes: attackTypes || [],
      mirageResponseSent: true,
      geo: geoData,
    });
    await log.save();
    res.status(201).json(log);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Stats summary ─────────────────────────────────────────────────────────────
router.get('/stats/summary', authMiddleware, async (req, res) => {
  try {
    const total = await AttackLog.countDocuments();
    const today = await AttackLog.countDocuments({
      createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
    });
    const byCategory = await AttackLog.aggregate([
      { $group: { _id: '$primaryCategory', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    const uniqueIPs = await AttackLog.distinct('ip');
    const avgScore = await AttackLog.aggregate([
      { $group: { _id: null, avg: { $avg: '$threatScore' } } },
    ]);

    res.json({
      total,
      today,
      uniqueAttackers: uniqueIPs.length,
      avgThreatScore: Math.round(avgScore[0]?.avg || 0),
      byCategory,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Recent attacks (live feed) ────────────────────────────────────────────────
router.get('/feed/live', async (req, res) => {
  try {
    const logs = await AttackLog.find().sort({ createdAt: -1 }).limit(20);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Helper: Mock geo data
function generateMockGeo() {
  const locations = [
    { country: 'Russia', city: 'Moscow', lat: 55.75, lng: 37.62 },
    { country: 'China', city: 'Beijing', lat: 39.91, lng: 116.39 },
    { country: 'North Korea', city: 'Pyongyang', lat: 39.02, lng: 125.75 },
    { country: 'Iran', city: 'Tehran', lat: 35.69, lng: 51.39 },
    { country: 'Romania', city: 'Bucharest', lat: 44.43, lng: 26.10 },
    { country: 'Brazil', city: 'São Paulo', lat: -23.55, lng: -46.63 },
    { country: 'Ukraine', city: 'Kyiv', lat: 50.45, lng: 30.52 },
    { country: 'Nigeria', city: 'Lagos', lat: 6.52, lng: 3.38 },
    { country: 'India', city: 'Mumbai', lat: 19.08, lng: 72.88 },
    { country: 'Turkey', city: 'Istanbul', lat: 41.01, lng: 28.95 },
  ];
  return locations[Math.floor(Math.random() * locations.length)];
}

module.exports = router;

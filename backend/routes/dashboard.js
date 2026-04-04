const express = require('express');
const AttackLog = require('../models/AttackLog');
const MirageSession = require('../models/MirageSession');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// ── Main dashboard summary ─────────────────────────────────────────────────────
router.get('/summary', authMiddleware, async (req, res) => {
  try {
    const totalAttacks = await AttackLog.countDocuments();
    const activeSessionsCount = await MirageSession.countDocuments({ isActive: true });
    const uniqueIPs = (await AttackLog.distinct('ip')).length;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayAttacks = await AttackLog.countDocuments({ createdAt: { $gte: today } });

    const avgScore = await AttackLog.aggregate([
      { $group: { _id: null, avg: { $avg: '$threatScore' } } },
    ]);

    const byCategory = await AttackLog.aggregate([
      { $group: { _id: '$primaryCategory', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const byHour = await AttackLog.aggregate([
      {
        $group: {
          _id: { $hour: '$createdAt' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id': 1 } },
    ]);

    const totalDataTrapped = await MirageSession.aggregate([
      { $group: { _id: null, total: { $sum: '$dataTrapped' } } },
    ]);

    const recentAttacks = await AttackLog.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select('ip primaryCategory owaspId threatScore createdAt geo status');

    res.json({
      stats: {
        totalAttacks,
        todayAttacks,
        uniqueAttackers: uniqueIPs,
        activeSessions: activeSessionsCount,
        avgThreatScore: Math.round(avgScore[0]?.avg || 0),
        dataTrappedBytes: totalDataTrapped[0]?.total || 0,
        mirageModeActive: true,
      },
      byCategory,
      byHour: Array.from({ length: 24 }, (_, i) => ({
        hour: i,
        count: byHour.find((h) => h._id === i)?.count || 0,
      })),
      recentAttacks,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Live attack feed (polling endpoint) ───────────────────────────────────────
router.get('/live-feed', async (req, res) => {
  try {
    const attacks = await AttackLog.find()
      .sort({ createdAt: -1 })
      .limit(20)
      .select('ip primaryCategory owaspId threatScore createdAt geo status userAgent');
    res.json(attacks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── World map data ────────────────────────────────────────────────────────────
router.get('/world-map', async (req, res) => {
  try {
    const geoData = await AttackLog.aggregate([
      {
        $group: {
          _id: { country: '$geo.country', lat: '$geo.lat', lng: '$geo.lng' },
          count: { $sum: 1 },
          avgScore: { $avg: '$threatScore' },
        },
      },
      { $sort: { count: -1 } },
    ]);

    res.json(geoData.map((g) => ({
      country: g._id.country,
      lat: g._id.lat,
      lng: g._id.lng,
      count: g.count,
      avgScore: Math.round(g.avgScore),
    })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

const express = require('express');
const { getSimulationByOwaspId, generateFakeDBDump } = require('../engine/owaspSimulations');
const {
  runMirageEngine, generateBankingRecords, generateFakeUserDump,
  generateFakeSystemLogs, jsonToCSV, getOrCreateSession
} = require('../engine/mirageEngine');
const AttackLog = require('../models/AttackLog');

const router = express.Router();

// ── Detect + respond with mirage (generic endpoint) ───────────────────────────
router.post('/detect', async (req, res) => {
  try {
    const { owaspId, attackPayload, simulatedIp } = req.body;
    const ip = simulatedIp || req.threatInfo?.ip || '127.0.0.1';
    const ua = req.headers['user-agent'] || 'AttackSimulator/1.0';

    const simulation = getSimulationByOwaspId(owaspId || 'A01');
    if (!simulation) {
      return res.status(400).json({ error: 'Unknown OWASP category' });
    }

    const { session } = await runMirageEngine(ip, simulation.category, ua, {
      owaspId: owaspId || 'A01',
    });

    const fakeResponse = simulation.respond(req, session);

    // Log the simulated attack
    const log = new AttackLog({
      ip,
      threatScore: 90,
      primaryCategory: simulation.category,
      owaspId: simulation.id,
      method: 'POST',
      path: `/api/mirage/detect`,
      payload: { body: { owaspId, attackPayload } },
      userAgent: ua,
      status: 'mirage_active',
      mirageResponseSent: true,
      attackTypes: [{ id: simulation.id, category: simulation.category, weight: 90 }],
      geo: generateMockGeo(),
    });
    await log.save();

    res.json({
      mirage: true,
      attackDetected: true,
      owaspId: simulation.id,
      category: simulation.category,
      sessionId: session.sessionId,
      response: fakeResponse,
      metadata: {
        generatedAt: new Date().toISOString(),
        dataSourced: 'Mirage AI Engine v1.0',
        sessionIp: ip,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Generate + download fake data as CSV ──────────────────────────────────────
router.get('/export/:type', async (req, res) => {
  try {
    const { type } = req.params;
    const count = parseInt(req.query.count) || 5000;

    let data;
    let filename;

    switch (type) {
      case 'banking':
        data = await generateBankingRecords(Math.min(count, 200)); // cap for perf
        filename = `banking_records_${Date.now()}.csv`;
        break;
      case 'users':
        data = generateFakeUserDump(Math.min(count, 200));
        filename = `user_dump_${Date.now()}.csv`;
        break;
      case 'logs':
        data = generateFakeSystemLogs(Math.min(count, 200));
        filename = `system_logs_${Date.now()}.csv`;
        break;
      default:
        data = generateFakeUserDump(50);
        filename = `data_dump_${Date.now()}.csv`;
    }

    const csv = jsonToCSV(data);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csv);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Get session info for attacker IP ─────────────────────────────────────────
router.get('/session/:ip', async (req, res) => {
  try {
    const session = await getOrCreateSession(req.params.ip, 'Query/1.0');
    res.json({
      sessionId: session.sessionId,
      fakeIdentity: session.fakeIdentity,
      attackHistory: session.attackHistory,
      dataTrapped: session.dataTrapped,
      mirageLevel: session.mirageLevel,
      isActive: session.isActive,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Simulate all 10 OWASP attacks (demo mode) ─────────────────────────────────
router.post('/simulate-all', async (req, res) => {
  try {
    const owaspIds = ['A01', 'A02', 'A03', 'A04', 'A05', 'A06', 'A07', 'A08', 'A09', 'A10'];
    const ip = req.body.simulatedIp || '192.168.' + Math.floor(Math.random() * 255) + '.' + Math.floor(Math.random() * 255);

    const results = [];
    for (const owaspId of owaspIds) {
      const simulation = getSimulationByOwaspId(owaspId);
      const log = new AttackLog({
        ip,
        threatScore: simulation?.id ? 80 : 50,
        primaryCategory: simulation?.category || 'Unknown',
        owaspId,
        method: 'POST',
        path: '/api/simulate',
        userAgent: 'DemoSimulator/1.0',
        status: 'mirage_active',
        mirageResponseSent: true,
        attackTypes: [{ id: owaspId, category: simulation?.category, weight: 80 }],
        geo: generateMockGeo(),
      });
      await log.save();
      results.push({ owaspId, category: simulation?.category, logged: true });
    }

    res.json({ simulated: owaspIds.length, results, ip, timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Generate fake data inline (JSON response) ──────────────────────────────────
router.post('/generate', async (req, res) => {
  try {
    const { type, count = 50 } = req.body;
    let data;

    switch (type) {
      case 'banking':
        data = await generateBankingRecords(Math.min(count, 100));
        break;
      case 'users':
        data = generateFakeUserDump(Math.min(count, 100));
        break;
      case 'logs':
        data = generateFakeSystemLogs(Math.min(count, 100));
        break;
      default:
        data = generateFakeUserDump(50);
    }

    res.json({
      generated: true,
      type,
      count: data.length,
      generatedAt: new Date().toISOString(),
      source: 'Mirage AI Engine',
      data,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

function generateMockGeo() {
  const locations = [
    { country: 'Russia', city: 'Moscow', lat: 55.75, lng: 37.62 },
    { country: 'China', city: 'Beijing', lat: 39.91, lng: 116.39 },
    { country: 'North Korea', city: 'Pyongyang', lat: 39.02, lng: 125.75 },
    { country: 'Iran', city: 'Tehran', lat: 35.69, lng: 51.39 },
    { country: 'Brazil', city: 'São Paulo', lat: -23.55, lng: -46.63 },
  ];
  return locations[Math.floor(Math.random() * locations.length)];
}

module.exports = router;

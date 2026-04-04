/**
 * Mirage AI — Threat Detection Middleware
 * Analyzes every incoming request for OWASP Top 10 attack patterns.
 * Assigns a threat score and routes to real DB or Mirage Engine.
 */

const AttackLog = require('../models/AttackLog');
const { fireN8nWebhook } = require('../engine/n8nWebhook');

// ── OWASP Pattern Definitions ─────────────────────────────────────────────────
const OWASP_PATTERNS = [
  {
    id: 'A01',
    category: 'Injection',
    weight: 90,
    patterns: [
      /(\bOR\b|\bAND\b)\s+['"]?\d+['"]?\s*=\s*['"]?\d+/i,
      /('|")\s*(OR|AND)\s*('|")\d/i,
      /\bUNION\b.*\bSELECT\b/i,
      /\bSELECT\b.*\bFROM\b.*\bWHERE\b/i,
      /\bDROP\b\s+\bTABLE\b/i,
      /\bINSERT\b\s+\bINTO\b/i,
      /\bDELETE\b\s+\bFROM\b/i,
      /\$where\s*:/i,
      /\$gt|\$lt|\$ne|\$regex/,
      /--\s*$/,
      /;\s*DROP/i,
      /1\s*=\s*1/,
      /'\s*OR\s*'1'\s*=\s*'1/i,
    ],
  },
  {
    id: 'A02',
    category: 'Broken Authentication',
    weight: 75,
    patterns: [
      /admin.*password/i,
      /password.*123/i,
      /brute.?force/i,
      /(\bpassword\b|\bpasswd\b)\s*[:=]\s*['"]?\s*['"]?/i,
    ],
    headerPatterns: [
      /x-forwarded-for.*,.*,/i, // multiple IPs = proxy chain (brute force indicator)
    ],
    bodyPatterns: [
      (body) => body && body.attempts && body.attempts > 3,
    ],
  },
  {
    id: 'A03',
    category: 'Sensitive Data Exposure',
    weight: 60,
    patterns: [
      /\/api\/users\/all/i,
      /\/api\/export/i,
      /credit.?card/i,
      /ssn|social.?security/i,
      /dump.*database/i,
    ],
  },
  {
    id: 'A04',
    category: 'XML External Entities (XXE)',
    weight: 85,
    patterns: [
      /<!DOCTYPE/i,
      /<!ENTITY/i,
      /SYSTEM\s+["']/i,
      /file:\/\//i,
      /<\?xml/i,
    ],
    contentTypePatterns: ['application/xml', 'text/xml'],
  },
  {
    id: 'A05',
    category: 'Broken Access Control',
    weight: 70,
    patterns: [
      /\.\.\/|\.\.%2F|%2e%2e/i,
      /\/admin\//i,
      /\/root\//i,
      /role\s*[:=]\s*["']?admin/i,
      /isAdmin\s*[:=]\s*true/i,
      /\/etc\/passwd/i,
      /\/proc\/self/i,
    ],
  },
  {
    id: 'A06',
    category: 'Security Misconfiguration',
    weight: 50,
    patterns: [
      /\/\.env/i,
      /\/config\b/i,
      /\/phpinfo/i,
      /\/server-status/i,
      /\/actuator/i,
      /\/swagger/i,
      /X-Powered-By/i,
    ],
  },
  {
    id: 'A07',
    category: 'Cross-Site Scripting (XSS)',
    weight: 80,
    patterns: [
      /<script[\s>]/i,
      /javascript:/i,
      /on(load|error|click|mouse)\s*=/i,
      /<img[^>]+src\s*=\s*["']?\s*javascript/i,
      /alert\s*\(/i,
      /document\.cookie/i,
      /eval\s*\(/i,
      /&#\d+;/,
      /%3Cscript/i,
    ],
  },
  {
    id: 'A08',
    category: 'Insecure Deserialization',
    weight: 85,
    patterns: [
      /rO0AB/i, // Java serialized base64
      /\bserialize\b|\bunserialize\b/i,
      /__PHP_Incomplete_Class/i,
      /ObjectInputStream/i,
      /pickle\.loads/i,
    ],
    headerPatterns: [
      /application\/x-java-serialized-object/i,
    ],
  },
  {
    id: 'A09',
    category: 'Known Vulnerabilities',
    weight: 65,
    patterns: [
      /struts/i,
      /log4j|jndi:/i,
      /heartbleed/i,
      /shellshock/i,
      /\$\{jndi:/i,
      /\.git\//i,
      /wp-admin|wp-login/i,
    ],
  },
  {
    id: 'A10',
    category: 'Insufficient Logging',
    weight: 30,
    patterns: [
      /\/api\/logs/i,
      /clearlog|deletelog/i,
      /\/var\/log/i,
    ],
  },
];

// ── Helper: Stringify request for scanning ─────────────────────────────────────
function getRequestString(req) {
  const parts = [
    req.path || '',
    JSON.stringify(req.query || {}),
    JSON.stringify(req.body || {}),
    JSON.stringify(req.headers || {}),
  ];
  return parts.join(' ');
}

// ── Helper: Get client IP ──────────────────────────────────────────────────────
function getClientIP(req) {
  return (
    req.headers['x-forwarded-for']?.split(',')[0] ||
    req.headers['x-real-ip'] ||
    req.connection?.remoteAddress ||
    req.ip ||
    '0.0.0.0'
  );
}

// ── Core Detection Function ───────────────────────────────────────────────────
function analyzeRequest(req) {
  const requestStr = getRequestString(req);
  const detectedAttacks = [];
  let maxScore = 0;

  for (const owasp of OWASP_PATTERNS) {
    let matched = false;

    // Check URL/body/query patterns
    for (const pattern of owasp.patterns || []) {
      if (pattern.test(requestStr)) {
        matched = true;
        break;
      }
    }

    // Check header-specific patterns
    if (!matched && owasp.headerPatterns) {
      const headerStr = JSON.stringify(req.headers);
      for (const pattern of owasp.headerPatterns) {
        if (pattern.test(headerStr)) {
          matched = true;
          break;
        }
      }
    }

    // Check content-type patterns
    if (!matched && owasp.contentTypePatterns) {
      const ct = req.headers['content-type'] || '';
      if (owasp.contentTypePatterns.some((p) => ct.includes(p))) {
        matched = true;
      }
    }

    // Check functional body patterns
    if (!matched && owasp.bodyPatterns) {
      for (const fn of owasp.bodyPatterns) {
        if (fn(req.body)) {
          matched = true;
          break;
        }
      }
    }

    if (matched) {
      detectedAttacks.push({ id: owasp.id, category: owasp.category, weight: owasp.weight });
      if (owasp.weight > maxScore) maxScore = owasp.weight;
    }
  }

  return { detectedAttacks, threatScore: maxScore };
}

// ── Middleware ────────────────────────────────────────────────────────────────
const threatDetector = async (req, res, next) => {
  // Skip auth routes from deep scanning (allow login to work)
  const skipPaths = ['/api/health', '/api/auth/login', '/api/auth/register'];
  if (skipPaths.some((p) => req.path.startsWith(p)) && req.method === 'POST') {
    return next();
  }

  const ip = getClientIP(req);
  const { detectedAttacks, threatScore } = analyzeRequest(req);

  // Attach to request for downstream use
  req.threatInfo = {
    ip,
    threatScore,
    detectedAttacks,
    isThreat: threatScore >= 30,
    primaryAttack: detectedAttacks.length > 0 ? detectedAttacks[0] : null,
    timestamp: new Date(),
    method: req.method,
    path: req.path,
    userAgent: req.headers['user-agent'] || 'Unknown',
  };

  if (req.threatInfo.isThreat) {
    console.log(`\n🚨 THREAT DETECTED [Score: ${threatScore}]`);
    console.log(`   IP: ${ip} | Path: ${req.path}`);
    console.log(`   Attack: ${detectedAttacks.map((a) => a.category).join(', ')}\n`);

    // Log to MongoDB (async, don't block response)
    try {
      const log = new AttackLog({
        ip,
        threatScore,
        attackTypes: detectedAttacks,
        primaryCategory: detectedAttacks[0]?.category || 'Unknown',
        owaspId: detectedAttacks[0]?.id || 'A00',
        method: req.method,
        path: req.path,
        payload: {
          query: req.query,
          body: req.body,
          headers: req.headers,
        },
        userAgent: req.headers['user-agent'] || 'Unknown',
        status: 'mirage_active',
      });
      await log.save();

      // Fire n8n webhook async
      fireN8nWebhook({
        ip,
        threatScore,
        attackType: detectedAttacks[0]?.category,
        owaspId: detectedAttacks[0]?.id,
        path: req.path,
        timestamp: new Date().toISOString(),
      }).catch(() => {}); // Silent fail if n8n not running
    } catch (err) {
      // Don't crash on log failure
      console.error('[ThreatLog] Save failed:', err.message);
    }
  }

  next();
};

module.exports = threatDetector;

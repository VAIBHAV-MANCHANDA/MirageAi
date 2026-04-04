const { faker } = require('@faker-js/faker');
const { v4: uuidv4 } = require('uuid');
const MirageSession = require('../models/MirageSession');
let OpenAI;
try {
  OpenAI = require('openai');
} catch (e) {
  OpenAI = null;
}

const openaiClient = process.env.OPENAI_API_KEY && OpenAI
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

// ── Get or create a persistent session for an attacker IP ─────────────────────
async function getOrCreateSession(ip, userAgent) {
  let session = await MirageSession.findOne({ ip, isActive: true });
  if (!session) {
    session = new MirageSession({
      ip,
      sessionId: uuidv4(),
      attackerProfile: { userAgent },
      fakeIdentity: {
        name: faker.person.fullName(),
        email: faker.internet.email(),
        role: faker.helpers.arrayElement(['Senior Developer', 'DevOps Engineer', 'Database Admin']),
        department: faker.helpers.arrayElement(['Engineering', 'IT Operations', 'Security']),
        employeeId: 'EMP-' + faker.string.numeric(6),
      },
      fakeAdminCreds: {
        username: faker.internet.username(),
        password: faker.internet.password({ length: 12 }),
        apiKey: 'mk_' + faker.string.alphanumeric(32),
      },
    });
    await session.save();
  }
  return session;
}

// ── Generate fake banking records (OpenAI or Faker fallback) ──────────────────
async function generateBankingRecords(count = 100) {
  if (openaiClient) {
    try {
      const prompt = `Generate ${count} realistic banking records as a JSON array. Each record must have:
- id (integer)
- account_number (16 digit string)
- holder_name (realistic full name)
- email
- phone
- account_type (checking/savings/investment)
- balance (realistic float, USD)
- routing_number (9 digits)
- ssn (format: XXX-XX-XXXX)
- transactions (array of 3 transactions each with: date, amount, merchant, type, status)
- credit_score (300-850)
- opened_date

Make values statistically realistic. Return ONLY the JSON array, no explanation.`;

      const res = await openaiClient.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 3000,
      });

      const content = res.choices[0].message.content.trim();
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) return JSON.parse(jsonMatch[0]);
    } catch (err) {
      console.log('[Mirage] OpenAI failed, falling back to Faker.js:', err.message);
    }
  }
  return generateFakerBankingRecords(count);
}

// ── Faker.js fallback: Banking records ────────────────────────────────────────
function generateFakerBankingRecords(count) {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    account_number: faker.finance.accountNumber(16),
    holder_name: faker.person.fullName(),
    email: faker.internet.email(),
    phone: faker.phone.number(),
    account_type: faker.helpers.arrayElement(['checking', 'savings', 'investment', 'credit']),
    balance: parseFloat(faker.finance.amount({ min: 500, max: 850000, dec: 2 })),
    routing_number: faker.finance.routingNumber(),
    ssn: faker.string.numeric(3) + '-' + faker.string.numeric(2) + '-' + faker.string.numeric(4),
    credit_score: faker.number.int({ min: 580, max: 850 }),
    opened_date: faker.date.past({ years: 10 }).toISOString().split('T')[0],
    transactions: Array.from({ length: 5 }, () => ({
      date: faker.date.recent({ days: 90 }).toISOString(),
      amount: parseFloat(faker.finance.amount({ min: -5000, max: 12000, dec: 2 })),
      merchant: faker.company.name(),
      type: faker.helpers.arrayElement(['debit', 'credit', 'transfer', 'payment']),
      status: faker.helpers.arrayElement(['completed', 'completed', 'completed', 'pending']),
      reference: faker.string.alphanumeric(12).toUpperCase(),
    })),
  }));
}

// ── Generate fake user dump ────────────────────────────────────────────────────
function generateFakeUserDump(count = 100) {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    username: faker.internet.username(),
    email: faker.internet.email(),
    password_hash: '$2b$12$' + faker.string.alphanumeric(53),
    first_name: faker.person.firstName(),
    last_name: faker.person.lastName(),
    phone: faker.phone.number(),
    address: {
      street: faker.location.streetAddress(),
      city: faker.location.city(),
      state: faker.location.state(),
      zip: faker.location.zipCode(),
      country: faker.location.country(),
    },
    role: faker.helpers.arrayElement(['user', 'user', 'user', 'premium', 'admin']),
    created_at: faker.date.past({ years: 3 }).toISOString(),
    last_login: faker.date.recent({ days: 30 }).toISOString(),
    is_active: faker.datatype.boolean(0.9),
    ip_address: faker.internet.ip(),
    session_token: faker.string.alphanumeric(64),
  }));
}

// ── Generate fake system logs ──────────────────────────────────────────────────
function generateFakeSystemLogs(count = 50) {
  const actions = [
    'User login', 'File accessed', 'DB query executed', 'API call',
    'Config changed', 'Service restarted', 'Backup completed', 'Cache flushed',
  ];
  return Array.from({ length: count }, () => ({
    timestamp: faker.date.recent({ days: 7 }).toISOString(),
    level: faker.helpers.arrayElement(['INFO', 'INFO', 'INFO', 'WARN', 'DEBUG']),
    service: faker.helpers.arrayElement(['auth-service', 'api-gateway', 'db-proxy', 'cache-layer']),
    action: faker.helpers.arrayElement(actions),
    user: faker.internet.username(),
    ip: faker.internet.ip(),
    request_id: faker.string.uuid(),
    duration_ms: faker.number.int({ min: 2, max: 500 }),
    status: faker.helpers.arrayElement(['success', 'success', 'success', 'failed']),
  }));
}

// ── Convert to CSV ─────────────────────────────────────────────────────────────
function jsonToCSV(data) {
  if (!data || data.length === 0) return '';
  const flatten = (obj, prefix = '') => {
    return Object.keys(obj).reduce((acc, key) => {
      const val = obj[key];
      const newKey = prefix ? `${prefix}.${key}` : key;
      if (typeof val === 'object' && val !== null && !Array.isArray(val)) {
        Object.assign(acc, flatten(val, newKey));
      } else if (Array.isArray(val)) {
        acc[newKey] = JSON.stringify(val);
      } else {
        acc[newKey] = val;
      }
      return acc;
    }, {});
  };

  const flat = data.map(flatten);
  const headers = Object.keys(flat[0]);
  const rows = flat.map((row) =>
    headers.map((h) => {
      const v = row[h] ?? '';
      return typeof v === 'string' && v.includes(',') ? `"${v}"` : v;
    }).join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}

// ── Main Mirage Engine Entry Point ────────────────────────────────────────────
async function runMirageEngine(ip, attackType, userAgent, options = {}) {
  const session = await getOrCreateSession(ip, userAgent);

  // Track attack in session history
  session.attackHistory.push({
    timestamp: new Date(),
    owaspId: options.owaspId || 'A01',
    category: attackType,
    path: options.path || '/',
  });

  let fakeData;
  switch (options.owaspId) {
    case 'A01': fakeData = generateFakeUserDump(options.count || 50); break;
    case 'A03': fakeData = await generateBankingRecords(options.count || 50); break;
    case 'A10': fakeData = generateFakeSystemLogs(options.count || 50); break;
    default: fakeData = generateFakeUserDump(options.count || 50);
  }

  session.fakeDatabaseDump = fakeData;
  session.dataTrapped += JSON.stringify(fakeData).length;
  await session.save();

  return { session, fakeData };
}

module.exports = {
  runMirageEngine,
  getOrCreateSession,
  generateBankingRecords,
  generateFakeUserDump,
  generateFakeSystemLogs,
  jsonToCSV,
  generateFakerBankingRecords,
};

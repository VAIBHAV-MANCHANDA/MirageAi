const mongoose = require('mongoose');

/**
 * MirageSession — tracks a persistent fake identity per attacker IP.
 * Ensures the attacker sees consistent fake data across requests.
 */
const mirageSessionSchema = new mongoose.Schema(
  {
    ip: { type: String, required: true, unique: true, index: true },
    sessionId: { type: String, required: true },
    attackerProfile: {
      country: String,
      city: String,
      isp: String,
      userAgent: String,
    },
    fakeIdentity: {
      name: String,
      email: String,
      role: String,
      department: String,
      employeeId: String,
    },
    fakeDatabaseDump: mongoose.Schema.Types.Mixed,
    fakeSystemInfo: mongoose.Schema.Types.Mixed,
    fakeAdminCreds: {
      username: String,
      password: String,
      apiKey: String,
    },
    attackHistory: [
      {
        timestamp: Date,
        owaspId: String,
        category: String,
        path: String,
      },
    ],
    mirageLevel: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    dataTrapped: { type: Number, default: 0 }, // bytes of fake data served
    isActive: { type: Boolean, default: true },
    expiresAt: { type: Date, default: () => new Date(Date.now() + 24 * 60 * 60 * 1000) },
  },
  { timestamps: true }
);

module.exports = mongoose.model('MirageSession', mirageSessionSchema);

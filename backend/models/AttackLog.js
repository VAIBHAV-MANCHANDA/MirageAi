const mongoose = require('mongoose');

const attackLogSchema = new mongoose.Schema(
  {
    ip: { type: String, required: true, index: true },
    threatScore: { type: Number, default: 0 },
    attackTypes: [
      {
        id: String,
        category: String,
        weight: Number,
      },
    ],
    primaryCategory: { type: String, default: 'Unknown' },
    owaspId: { type: String, default: 'A00' },
    method: { type: String },
    path: { type: String },
    payload: {
      query: mongoose.Schema.Types.Mixed,
      body: mongoose.Schema.Types.Mixed,
      headers: mongoose.Schema.Types.Mixed,
    },
    userAgent: { type: String },
    status: {
      type: String,
      enum: ['detected', 'mirage_active', 'contained', 'resolved'],
      default: 'detected',
    },
    mirageResponseSent: { type: Boolean, default: false },
    sessionId: { type: String },
    // Geo data (mock for demo)
    geo: {
      country: String,
      city: String,
      lat: Number,
      lng: Number,
    },
  },
  { timestamps: true }
);

// Virtual: time since attack
attackLogSchema.virtual('timeSince').get(function () {
  return Math.floor((Date.now() - this.createdAt) / 1000) + 's ago';
});

module.exports = mongoose.model('AttackLog', attackLogSchema);

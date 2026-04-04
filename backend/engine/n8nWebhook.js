const axios = require('axios');

/**
 * Fires a webhook to n8n when an attack is detected.
 * n8n handles: logging, Slack alerts, IP tracking simulation, journey storage.
 */
async function fireN8nWebhook(attackData) {
  const webhookUrl = process.env.N8N_WEBHOOK_URL;
  if (!webhookUrl) return;

  try {
    await axios.post(webhookUrl, {
      event: 'mirage_attack_detected',
      timestamp: new Date().toISOString(),
      ...attackData,
    }, {
      timeout: 3000,
      headers: { 'Content-Type': 'application/json' },
    });
    console.log('[n8n] Webhook fired successfully for attack:', attackData.attackType);
  } catch (err) {
    // n8n might not be running, we silently continue
    console.log('[n8n] Webhook not available (n8n may not be running)');
  }
}

module.exports = { fireN8nWebhook };

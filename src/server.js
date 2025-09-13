import 'dotenv/config';
import express from 'express';
import rateLimit from 'express-rate-limit';
import crypto from 'crypto';

const app = express();
const PORT = process.env.PORT || 3000;
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || 'supersecret_shared_key';

// Capture raw body for webhook signature verification
const rawBodySaver = (req, res, buf) => {
  if (buf && buf.length) {
    req.rawBody = buf.toString('utf8');
  }
};

// JSON parsing, with raw body capture for webhooks
app.use((req, res, next) => {
  if (req.path === '/webhook') {
    express.json({ verify: rawBodySaver })(req, res, next);
  } else {
    express.json()(req, res, next);
  }
});

// --- Rate-limited endpoint ---
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' }
});

app.get('/api/resource', limiter, (req, res) => {
  res.json({ ok: true, message: 'Here is your limited resource.' });
});

// --- Flaky endpoint to demonstrate retries ---
// Fails first 2 times per process, then succeeds
let failCount = 0;
app.get('/api/flaky', (req, res) => {
  if (failCount < 2) {
    failCount += 1;
    return res.status(500).json({ ok: false, error: 'Temporary failure. Try again.' });
  }
  res.json({ ok: true, message: 'Succeeded after transient errors.' });
});

// --- Webhook endpoint with HMAC SHA256 verification ---
app.post('/webhook', (req, res) => {
  try {
    const signature = req.header('x-signature') || '';
    const hmac = crypto.createHmac('sha256', WEBHOOK_SECRET);
    hmac.update(req.rawBody || '');
    const expected = hmac.digest('hex');

    if (!signature || signature !== expected) {
      return res.status(400).json({ received: false, error: 'Invalid signature' });
    }

    // Process the event
    console.log('✅ Webhook verified. Event payload:', req.body);
    return res.json({ received: true });
  } catch (err) {
    console.error('Webhook error:', err);
    return res.status(500).json({ received: false, error: 'Server error' });
  }
});

app.get('/', (req, res) => {
  res.send('API Resilience Demo is running.');
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

import 'dotenv/config';
import axios from 'axios';
import crypto from 'crypto';

const PORT = process.env.PORT || 3000;
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || 'supersecret_shared_key';

const payload = {
  event: 'payment.succeeded',
  data: { id: 'evt_123', amount: 4999, currency: 'INR' },
  sentAt: new Date().toISOString()
};

const body = JSON.stringify(payload);
const signature = crypto.createHmac('sha256', WEBHOOK_SECRET).update(body).digest('hex');

(async () => {
  try {
    const res = await axios.post(`http://localhost:${PORT}/webhook`, body, {
      headers: {
        'Content-Type': 'application/json',
        'x-signature': signature
      }
    });
    console.log('Webhook response:', res.status, res.data);
  } catch (err) {
    if (err.response) {
      console.error('Webhook failed:', err.response.status, err.response.data);
    } else {
      console.error('Webhook failed:', err.message);
    }
  }
})();

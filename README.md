# API Resilience Demo (Rate Limits • Retries • Webhooks)

A tiny Node.js/Express project that demonstrates:
- **Rate limiting** using `express-rate-limit`
- **Retries with exponential backoff** using `axios` + `axios-retry`
- **Webhook handling with HMAC signature verification**

## Quick Start
```bash
# 1) Extract and install
unzip api-resilience-demo.zip && cd api-resilience-demo
npm i

# 2) Configure env
cp .env.example .env
# (Optionally change PORT/WEBHOOK_SECRET)

# 3) Run the server
npm run dev
```

### Test the Rate Limiter
The `/api/resource` endpoint allows only 5 requests per 15 minutes per IP.
```bash
# Run this 6+ times to see 429 responses
curl -i http://localhost:3000/api/resource
```

### Test Retries (Flaky endpoint)
The `/api/flaky` endpoint fails the first 2 times, then succeeds.
Run the retry demo in another terminal:
```bash
npm run retry
```
You’ll see automatic retries with exponential delays until it succeeds.

### Test Webhook Handling
Start the server (`npm run dev`) then, in another terminal:
```bash
npm run send:webhook
```
- This sends a JSON payload with an `x-signature` header (HMAC SHA256).
- The server verifies the signature using `WEBHOOK_SECRET` and logs the event.
- Try tampering with the payload or the secret to see verification fail.

## File Structure
```
api-resilience-demo/
├─ src/
│  ├─ server.js            # Express app: rate limit, flaky endpoint, webhook
│  ├─ retry-demo.js        # Axios + axios-retry demo script
│  └─ webhook-sender.js    # Local webhook sender with HMAC signature
├─ .env.example
├─ package.json
└─ README.md
```

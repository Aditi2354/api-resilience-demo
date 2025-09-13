import axios from 'axios';
import axiosRetry from 'axios-retry';

const client = axios.create({
  baseURL: 'http://localhost:3000',
  timeout: 5000
});

axiosRetry(client, {
  retries: 3,
  retryDelay: axiosRetry.exponentialDelay,
  retryCondition: (error) => {
    // Retry on network errors or 5xx
    return axiosRetry.isNetworkOrIdempotentRequestError(error) || (error.response && error.response.status >= 500);
  }
});

(async () => {
  try {
    console.log('Calling /api/flaky with retries...');
    const res = await client.get('/api/flaky');
    console.log('Success:', res.data);
  } catch (err) {
    if (err.response) {
      console.error('Final failure:', err.response.status, err.response.data);
    } else {
      console.error('Final failure:', err.message);
    }
    process.exit(1);
  }
})();

import express from 'express';
import { ratelimiter } from '../src/middleware/rateLimiter.ts';

const app = express();

app.use(
  ratelimiter({
    algorithm: 'tokenBucket',
    bucketSize: 5,
    refillRate: 3,
  }),
);
// app.use(
//   ratelimiter({
//     algorithm: 'slidingWindow',
//     limit: 5,
//     window: 60,
//   }),
// );

// app.use(
//   ratelimiter({
//     algorithm: 'fixedWindow',
//     limit: 5,
//     window: 60,
//   }),
// );

app.get('/', (_req, res) => {
  res.json({ message: 'Request allowed' });
});

app.listen(3000, () => {
  console.log('Rate limiter example listening at http://localhost:3000');
});

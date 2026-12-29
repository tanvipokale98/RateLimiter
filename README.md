# Redis Rate Limiter

A small TypeScript rate limiter for Express. It stores request state in Redis and currently supports fixed window, sliding window, and token bucket algorithms.

## Requirements

- Node.js
- A Redis-compatible server listening at the URL in `REDIS_URL`

The default `.env` value is:

```env
REDIS_URL=redis://localhost:6379
```

## Install and run

From the project root, install dependencies and start the Express example:

```powershell
npm.cmd install
npm.cmd run dev
```

The example listens at `http://localhost:3000`. Send several requests 

The current example is configured for a token bucket with capacity 5 and refill rate 3 tokens per second. A new client can make 5 requests immediately; later requests are rejected until tokens refill. A rejected request responds with HTTP `429` and a `Retry-After` header. An allowed request includes `X-RateLimit-Remaining`.

## Choose an algorithm

Edit `tests/example.ts` and keep one `app.use(ratelimiter(...))` configuration enabled. The file currently enables token bucket and has fixed window and sliding window examples commented out.

### Fixed window

Allows up to `limit` requests per `window` seconds. The count resets when the window expires.

```ts
app.use(
  ratelimiter({
    algorithm: 'fixedWindow',
    limit: 5,
    window: 60,
  }),
);
```

### Sliding window

Allows up to `limit` requests during the most recent `window` seconds.

```ts
app.use(
  ratelimiter({
    algorithm: 'slidingWindow',
    limit: 5,
    window: 60,
  }),
);
```

### Token bucket

The bucket holds up to `bucketSize` tokens and refills at `refillRate` tokens per second. Each allowed request consumes one token.

```ts
app.use(
  ratelimiter({
    algorithm: 'tokenBucket',
    bucketSize: 5,
    refillRate: 3,
  }),
);
```

## Redis data

Each client and algorithm has a separate key in the form `rate_limit:<algorithm>:<ip>`.

| Algorithm | Redis type | Data |
| --- | --- | --- |
| Fixed window | String | Request count, with an expiry for the window |
| Sliding window | Sorted set | Request IDs scored by request timestamp |
| Token bucket | Hash | `tokens` balance and `lastRefill` timestamp in milliseconds |


## Project layout

```text
src/
  algorithms/       Fixed window, sliding window, and token bucket implementations
  middleware/       Express middleware factory
  redis/            Redis client and rate-limit key helper
  types/            Options and result types
tests/example.ts    Runnable Express example (not an automated test suite)
```

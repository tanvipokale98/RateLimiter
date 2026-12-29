import type { RedisClientType } from 'redis';
import type { RateLimiterResult, TokenBucketOptions } from '../types/ratelimiter.types.ts';

export async function tokenBucket(
  key: string,
  options: TokenBucketOptions,
  redis: RedisClientType,
): Promise<RateLimiterResult> {
  const now = Date.now();
  const bucket = await redis.hGetAll(key);

  // A new client starts with a full bucket.
  let tokens = bucket.tokens ? Number(bucket.tokens) : options.bucketSize;
  const lastRefill = bucket.lastRefill ? Number(bucket.lastRefill) : now;

  // Refill based on time passed since the previous request.
  const secondsPassed = (now - lastRefill) / 1000;
  tokens = Math.min(options.bucketSize, tokens + secondsPassed * options.refillRate);

  const allowed = tokens >= 1;
  if (allowed) tokens -= 1;

  await redis.hSet(key, {
    tokens: tokens.toString(),
    lastRefill: now.toString(),
  });
  await redis.expire(key, Math.ceil(options.bucketSize / options.refillRate));

  return {
    allowed,
    remaining: Math.floor(tokens),
    retryAfter: allowed ? 0 : Math.ceil((1 - tokens) / options.refillRate),
  };
}
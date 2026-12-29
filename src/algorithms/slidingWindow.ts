import type { RedisClientType } from "redis";
import type { SlidingWindowOptions, RateLimiterResult } from "../types/ratelimiter.types.ts";

export async function slidingWindow(key: string, options: SlidingWindowOptions, redis: RedisClientType): Promise<RateLimiterResult> {

    const window = options.window;
    const limit = options.limit;

    const now = Date.now();

    const windowStart = now - window * 1000;

    await redis.zRemRangeByScore(key, 0, windowStart);

    const count = await redis.zCard(key);

    if (count >= limit) {
        const oldestRequest = await redis.zRangeWithScores(
            key,
            0,
            0
        );
        const oldestTimestamp =
            Number(oldestRequest[0]?.score);

        const retryAfter =
            Math.ceil(
                (oldestTimestamp +
                    options.window * 1000 -
                    now) / 1000
            );
        return {
            allowed: false,
            remaining: 0,
            retryAfter: retryAfter
        }
    }
    const requestid = `${now}-${Math.random()}`;
    await redis.zAdd(key, { score: now, value: requestid });
    return {
        allowed: true,
        remaining: limit - count,
        retryAfter: 0
    }

}

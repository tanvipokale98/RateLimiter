import { getKey } from '../redis/key.ts';
import type { RateLimiterOptions } from '../types/ratelimiter.types.ts';
import { getRedisClient } from '../redis/client.ts';
import { tokenBucket } from '../algorithms/tokenbuket.ts';
import { slidingWindow } from '../algorithms/slidingWindow.ts';
import { fixedWindow } from '../algorithms/fixedWindow.ts';
export function ratelimiter(options: RateLimiterOptions) {

    return async (req: any, res: any, next: any) => {
        try {


            const ip = req.ip;
            const key = getKey(ip, options.algorithm);
            const redis = await getRedisClient();
            let result;
            switch (options.algorithm) {
                case 'fixedWindow':
                    result = await fixedWindow(key, options, redis);
                    break;
                case 'slidingWindow':
                    result = await slidingWindow(key, options, redis);
                    break;
                case 'tokenBucket':
                    result = await tokenBucket(key, options, redis);
                    break;
                default:
                    throw new Error('Invalid rate limiting algorithm');

            }

            if (!result.allowed) {
                res.status(429).set(
                    "Retry-After", result.retryAfter.toString()
                ).json({ error: 'Rate limit exceeded' });

                return;
            }

            res.set("X-RateLimit-Remaining", result.remaining.toString());
            next();

        } catch (err) {
            next(err);
        }
    }
}

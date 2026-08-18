import { getKey } from '../redis/key';
import { RateLimiterOptions } from '../types/ratelimiter.types'
import { getRedisClient } from '../redis/client';
import { tokenBucket } from '../algorithms/tokenbuket';
import { slidingWindow } from '../algorithms/slidingWindow';
import { fixedWindow } from '../algorithms/fixedWindow';
export async function ratelimiter(options: RateLimiterOptions) {

    return async (req: any, res: any, next: any) => {
        try {


            const ip = req.ip;
            const key = getKey(ip);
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
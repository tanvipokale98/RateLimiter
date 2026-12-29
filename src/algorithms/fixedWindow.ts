import type { FixedWindowOptions, RateLimiterResult } from '../types/ratelimiter.types.ts';
import type { RedisClientType } from 'redis';

export async function fixedWindow(key: string, options: FixedWindowOptions, redis: RedisClientType):Promise<RateLimiterResult>{
   
    const window=options.window;
    const limit=options.limit;
    
    const count=await redis.incr(key);

    if(count===1){
        await redis.expire(key, window);
    }
    
    if(count>limit){
        const ttl=await redis.ttl(key);
        return {
            allowed: false,
            remaining: 0,
            retryAfter: ttl
        }
    }

    return {
        allowed: true,
        remaining: limit-count,
        retryAfter: 0
    }

}

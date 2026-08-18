import {TokenBucketOptions,RateLimiterResult} from '../types/ratelimiter.types';
import { RedisClientType} from 'redis'
export async function tokenBucket (key:string, options: TokenBucketOptions,redis: RedisClientType ):Promise<RateLimiterResult> {

    const bucketSize = options.bucketSize;
    const refillRate = options.refillRate;
    
    const now = Date.now();
    const bucket = await redis.hGetAll(key);
    let tokens:number;
    let lastRefill:number;
    
    if(!bucket || Object.keys(bucket).length === 0) {
     
        tokens = bucketSize;
        lastRefill = now;
    }
    else {
        tokens= parseFloat(bucket.tokens);
        lastRefill = parseFloat(bucket.lastRefill);
    }

    const elapsed = (now - lastRefill) / 1000;
    const refill = Math.floor(elapsed * refillRate);
    tokens = Math.min(tokens + refill, bucketSize);
    lastRefill = now;
       
   
    if(tokens<0){
        return {
            allowed: false,
            remaining: 0,
            retryAfter: Math.ceil((1/refillRate))
        }
    }
      tokens=-1;
      await redis.hSet(key, {tokens: tokens.toString(), lastRefill: lastRefill.toString()});
      
      await redis.expire(key, Math.ceil(bucketSize/refillRate));
      return {
        allowed: true,
        remaining: tokens,
        retryAfter: 0
    }
    

}
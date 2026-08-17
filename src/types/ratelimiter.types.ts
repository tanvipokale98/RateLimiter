
export type RateLimiterOptions = FixedWindowOptions | SlidingWindowOptions | TokenBucketOptions ;

export interface FixedWindowOptions {

    limit:number;
    window:number;
    algorithm: 'fixedWindow';
}

export interface SlidingWindowOptions {

    limit:number;
    window:number;
    algorithm: 'slidingWindow';
}
export interface TokenBucketOptions {

    bucketSize:number;
    refillRate:number;
    algorithm: 'tokenBucket';
}

export interface RateLimiterResult {
    allowed: boolean;
    remaining: number;
    retryAfter: number;
}
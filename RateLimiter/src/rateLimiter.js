const TokenBucket= require('./tokenBucket');

function createRateLimiter({
    capacity= 10,
    refillRate= 1,
    keyGenerator= (req)=>req.ip,
}={}){
    const buckets= new Map();

    return function rateLimiterMiddleware(req,res, next){

        const key= keyGenerator(req);

        if(!buckets.has(key)){
            buckets.set(key, new TokenBucket(capacity, refillRate));
        }
        const bucket= buckets.get(key);
        const allowed= bucket.tryConsume(1);
        const state= bucket.getState();

        res.setHeader('X-RateLimit-Limit', capacity);
        res.setHeader('X-RateLimit-Remaining', state.tokens);

        if(!allowed){
            return res.status(429).json({
                error: 'Too many requests',
                retryAfterSeconds: Math.ceil(1 / refillRate),
            });
        }
        next();
    }
}
module.exports = createRateLimiter;
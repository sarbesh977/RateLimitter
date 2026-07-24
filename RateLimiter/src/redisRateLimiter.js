const {tryConsume} = require('./redisTokenBucket');

function createRedisRateLimiter({
    capacity=10,
    refillRate=1,
    keyGenerator= (req)=>req.headers['x-client-id']||req.ip,
}={}){
    return async function redisRateLimiterMiddleware(req,res,next){
        const key= keyGenerator(req);
        const result= await tryConsume(key, capacity, refillRate, 1);

        res.setHeader('X-RateLimit-Limit', capacity);
        res.setHeader('X-RateLimit-Remaining', result.tokens);

        if (!result.allowed) {
          return res.status(429).json({
            error: 'Too many requests',
            retryAfterSeconds: Math.ceil(1 / refillRate),
          });
        }
        next();
    }
}
module.exports= createRedisRateLimiter;
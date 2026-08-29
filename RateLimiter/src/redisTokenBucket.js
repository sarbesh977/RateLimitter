const fs= require('fs');
const path= require('path');
const Redis= require('ioredis');

const redis= new Redis();

const luaScript= fs.readFileSync(
    path.join(__dirname, 'tokenBucketScript.lua'),
    'utf-8'
);

async function tryConsume(clientKey, capacity, refillRate, tokensRequested=1){

    const now= Date.now()/1000;

    const result = await redis.eval(
        luaScript, 
        1,
        clientKey,
        capacity,
        refillRate,
        now,
        tokensRequested
    );

    return {
        allowed: result[0]===1,
        tokens: result[1]
    }

}

async function peek(clientKey, capacity, refillRate){
    const now= Date.now()/1000;

    const bucketData= await redis.hmget(clientKey, 'tokens', 'lastRefill');
    let tokens= parseFloat(bucketData[0]);
    let lastRefill= parseFloat(bucketData[1]);

    if(isNaN(tokens)){
        return {
            tokens: capacity, capacity
        };
    }

    const elapsed= Math.max(0, now-lastRefill);
    tokens= Math.min(capacity, tokens+ elapsed*refillRate);

    return{ tokens: Math.round(tokens * 1000) / 1000, capacity};
}

module.exports= {tryConsume, peek};
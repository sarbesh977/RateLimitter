const Redis= require('ioredis');

const redis= new Redis();

async function test(){

    await redis.set('hello', 'world');
    const value= await redis.get('hello');
    console.log('Value from Redis: ', value);
    redis.disconnect();
}

test();
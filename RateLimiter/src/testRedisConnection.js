const { tryConsume } = require('./redisTokenBucket');

async function test() {
  console.log('Sending 7 requests for client "testUser" (capacity=5, refillRate=1)...\n');

  for (let i = 1; i <= 7; i++) {
    const result = await tryConsume('testUser', 5, 1, 1);
    console.log(
      `Request ${i}: ${result.allowed ? 'ALLOWED' : 'REJECTED'} | tokens remaining: ${result.tokens}`
    );
  }

  process.exit(0);
}

test();
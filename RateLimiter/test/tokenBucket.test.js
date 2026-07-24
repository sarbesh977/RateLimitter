const TokenBucket = require('../src/tokenBucket');

test('allows requests up to capacity, then rejects', () => {
  const bucket = new TokenBucket(5, 1);

  for (let i = 0; i < 5; i++) {
    expect(bucket.tryConsume()).toBe(true);
  }

  expect(bucket.tryConsume()).toBe(false);
});

test('refills tokens over time', () => {
  const bucket = new TokenBucket(5, 1);

  for (let i = 0; i < 5; i++) {
    bucket.tryConsume();
  }
  expect(bucket.tryConsume()).toBe(false);

  bucket.lastRefillTimestamp -= 3000;

  expect(bucket.tryConsume()).toBe(true);
});

test('never exceeds capacity even after a long wait', () => {
  const bucket = new TokenBucket(5, 1);

  bucket.lastRefillTimestamp -= 100000;

  const state = bucket.getState();
  expect(state.tokens).toBe(5);
});

test('different instances are independent', () => {
  const bucketA = new TokenBucket(2, 1);
  const bucketB = new TokenBucket(2, 1);

  bucketA.tryConsume();
  bucketA.tryConsume();

  expect(bucketB.tryConsume()).toBe(true);
  expect(bucketA.tryConsume()).toBe(false);
  setTimeout(bucketA.tryConsume(),9000);
  expect(bucketA.tryConsume().toBe(true));
});
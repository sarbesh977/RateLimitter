const express= require('express');
const createRedisRateLimiter= require('./redisRateLimiter');
const {peek}= require('./redisTokenBucket');
const cors= require('cors');

const app= express();
const PORT= 3000;
app.use(cors());

const limiter= createRedisRateLimiter({capacity:5, refillRate:0.2});
app.get('/', limiter, (req, res) => {
  res.json({ message: 'Request succeeded', time: new Date().toISOString() });
});

app.get('/status', async(req, res)=>{
  const key= req.headers['x-client-id']||req.ip;
  const state= await peek(key, 5, 0.2);
  res.json({ ...state, refillRate: 0.2 });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
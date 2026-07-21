const express= require('express');
const createRateLimiter= require('./rateLimiter');

const app= express();
const PORT= 3000;

app.use(
    createRateLimiter(
        {
            capacity: 5,
            refillRate: 1,
        }
    )
);
app.get('/', (req, res) => {
  res.json({ message: 'Request succeeded', time: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
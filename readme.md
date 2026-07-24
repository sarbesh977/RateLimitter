# Token Bucket Rate Limiter

A distributed rate limiter built with Node.js, Express, and Redis, implementing the token bucket algorithm from scratch. Includes both an in-memory version (single server) and a Redis-backed version (distributed, safe for multiple server instances) with a React dashboard for live demonstration.

## The Problem

Rate limiting controls how many requests a client can make in a given time period, protecting APIs from overload. Most implementations (like a simple fixed counter) allow bursts at time-window boundaries and don't scale across multiple servers. This project implements the token bucket algorithm, which smooths out bursts while still allowing short spikes in traffic, and extends it to work correctly across distributed systems.

## Key Features

- Token bucket algorithm implemented from scratch, no external rate-limiting libraries
- Two backends: in-memory (single server) and Redis-backed (distributed, multi-server safe)
- Atomic token consumption via a Redis Lua script, eliminating race conditions
- Per-client isolation (each client gets an independent bucket)
- A `/status` endpoint for checking current token count without consuming a token
- React dashboard for live, visual demonstration
- Jest unit tests for the core algorithm

## Design Story

The project began with a simple in memory setup. There was a TokenBucket class that kept track of tokens along with the last refill time. It got wrapped into some Express middleware and a Map stored one bucket per client using the IP as the key.

That approach worked fine when everything ran on a single server. The issue showed up once multiple instances sat behind a load balancer. Each server kept its own memory so requests from the same client could hit different instances and each one would see a full bucket. The real rate limit ended up multiplied by the number of servers in play.

Moving the bucket state into Redis made more sense since every instance could then read from the same place. The first attempt used separate get and set calls. The code would read the current count calculate the new value and write it back. That left a race condition though because two servers could read the same value before either one finished writing. Both requests might succeed when only one token should have been available.

The fix is to move the whole read-calculate-write sequence inside a single Lua script. Redis runs the script as one atomic step, so nothing else can read stale data partway through. This solves the race condition correctly, regardless of how many servers share the same Redis instance.

## Tech Stack

- Node.js / Express — API server and middleware
- Redis — shared, distributed state store
- Lua — atomic scripting inside Redis
- React (Vite) — dashboard for live demonstration
- Jest — unit testing
- Docker — running Redis locally

## Project Structure

RateLimiter/
├── src/
│ ├── tokenBucket.js # in-memory token bucket algorithm
│ ├── rateLimiter.js # Express middleware (in-memory backend)
│ ├── tokenBucketScript.lua # atomic Redis-side token bucket logic
│ ├── redisTokenBucket.js # Node wrapper calling the Lua script
│ ├── redisRateLimiter.js # Express middleware (Redis backend)
│ └── server.js # Express server
├── test/
│ └── tokenBucket.test.js # Jest unit tests
RateFrontend/
├── src/
│ ├── App.jsx 
│ └── App.css
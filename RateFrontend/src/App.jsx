import { useState, useEffect, useCallback, useRef } from 'react';
import './App.css';

const API_BASE = 'http://18.225.168.26:3000';
const CLIENTS = ['client-A', 'client-B', 'client-C'];

function App() {
  const [selectedClient, setSelectedClient] = useState(CLIENTS[0]);
  const [lastResult, setLastResult] = useState(null);
  const [status, setStatus] = useState(null);
  const [displayTokens, setDisplayTokens] = useState(0);
  const [loading, setLoading] = useState(false);

  const statusRef = useRef(null);
  const animationFrameRef = useRef(null);

  const fetchStatus = useCallback(async (client) => {
    const res = await fetch(`${API_BASE}/status`, {
      headers: { 'X-Client-Id': client },
    });
    const data = await res.json();
    const fetchedAt = Date.now();
    const snapshot = { ...data, fetchedAt };
    statusRef.current = snapshot;
    setStatus(snapshot);
  }, []);

  useEffect(() => {
    fetchStatus(selectedClient);
  }, [selectedClient, fetchStatus]);

  useEffect(() => {
    const tick = () => {
      const snapshot = statusRef.current;
      if (snapshot) {
        const elapsedSeconds = (Date.now() - snapshot.fetchedAt) / 1000;
        const projected = Math.min(
          snapshot.capacity,
          snapshot.tokens + elapsedSeconds * snapshot.refillRate
        );
        setDisplayTokens(projected);
      }
      animationFrameRef.current = requestAnimationFrame(tick);
    };
    animationFrameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationFrameRef.current);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      fetchStatus(selectedClient);
    }, 5000);
    return () => clearInterval(interval);
  }, [selectedClient, fetchStatus]);

  async function sendRequest() {
    setLoading(true);
    const response = await fetch(`${API_BASE}/`, {
      headers: { 'X-Client-Id': selectedClient },
    });
    const data = await response.json();

    setLastResult({
      allowed: response.status === 200,
      status: response.status,
      data,
    });

    await fetchStatus(selectedClient);
    setLoading(false);
  }

  const capacity = status?.capacity || 0;
  const filledCount = Math.floor(displayTokens);
  const fractional = displayTokens - filledCount;

  return (
    <div className="page">
      <div className="card">
        <h1>Token Bucket Rate Limiter</h1>
        <p className="subtitle">
          A distributed rate limiter backed by Redis and Lua, demoed live.
        </p>

        <div className="client-select">
          <label htmlFor="client">Acting as</label>
          <select
            id="client"
            value={selectedClient}
            onChange={(e) => setSelectedClient(e.target.value)}
          >
            {CLIENTS.map((client) => (
              <option key={client} value={client}>
                {client}
              </option>
            ))}
          </select>
        </div>

        <div className="bucket">
          <div className="token-row">
            {status &&
              Array.from({ length: capacity }).map((_, i) => {
                const isFilled = i < filledCount;
                const isCharging = i === filledCount && filledCount < capacity;
                return (
                  <div key={i} className="token-box-wrapper">
                    <div className={`token-box ${isFilled ? 'filled' : 'empty'}`}>
                      {isCharging && (
                        <div
                          className="token-glow"
                          style={{ height: `${fractional * 100}%` }}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
          <div className="bucket-label">
            {status ? `${filledCount} / ${capacity}` : '...'}
          </div>
        </div>

        <button className="send-btn" onClick={sendRequest} disabled={loading}>
          {loading ? 'Sending...' : 'Send Request'}
        </button>

        {lastResult && (
          <div className={`result ${lastResult.allowed ? 'allowed' : 'rejected'}`}>
            <strong>{lastResult.allowed ? 'ALLOWED' : 'REJECTED'}</strong>{' '}
            (status {lastResult.status})
            <pre>{JSON.stringify(lastResult.data, null, 2)}</pre>
          </div>
        )}
      </div>

      <footer className="footer">
        © {new Date().getFullYear()} Sarbesh. All rights reserved.
      </footer>
    </div>
  );
}

export default App;
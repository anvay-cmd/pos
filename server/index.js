'use strict';

const http   = require('http');
const { WebSocketServer } = require('ws');
const { Simulator } = require('./simulator');

const PORT         = parseInt(process.env.PORT, 10) || 3000;
const DEVICE_COUNT = parseInt(process.env.DEVICE_COUNT, 10) || 120;
const TICK_MS      = parseInt(process.env.TICK_MS, 10) || 1000;

// ---------------------------------------------------------------------------
// Bootstrap
// ---------------------------------------------------------------------------

const simulator = new Simulator(DEVICE_COUNT);
simulator.init();

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', devices: DEVICE_COUNT, uptime: process.uptime() }));
    return;
  }
  res.writeHead(404);
  res.end();
});

const wss = new WebSocketServer({ server });

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function buildSnapshotMessage(devices) {
  return JSON.stringify({
    type:      'snapshot',
    timestamp: Date.now(),
    devices,
  });
}

function buildUpdateMessage(devices) {
  return JSON.stringify({
    type:      'update',
    timestamp: Date.now(),
    devices,
  });
}

function safeSend(ws, data) {
  if (ws.readyState === ws.OPEN) {
    ws.send(data);
  }
}

// ---------------------------------------------------------------------------
// WebSocket connection handling
// ---------------------------------------------------------------------------

wss.on('connection', (ws, req) => {
  const remote = req.socket.remoteAddress;
  console.log(`[ws] Client connected: ${remote}  (total: ${wss.clients.size})`);

  // Send full snapshot immediately
  const snapshot = simulator.fullSnapshot();
  safeSend(ws, buildSnapshotMessage(snapshot));

  // Listen for client commands
  ws.on('message', raw => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }

    if (msg.type === 'request_snapshot') {
      const snap = simulator.fullSnapshot();
      safeSend(ws, buildSnapshotMessage(snap));
    }
  });

  ws.on('close', () => {
    console.log(`[ws] Client disconnected: ${remote}  (total: ${wss.clients.size})`);
  });

  ws.on('error', err => {
    console.error(`[ws] Error from ${remote}:`, err.message);
  });
});

// ---------------------------------------------------------------------------
// Broadcast updates to all connected clients
// ---------------------------------------------------------------------------

simulator.onUpdate(devices => {
  if (wss.clients.size === 0) return; // skip serialisation when no clients

  const msg = buildUpdateMessage(devices);
  for (const client of wss.clients) {
    safeSend(client, msg);
  }
});

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------

simulator.start(TICK_MS);

server.listen(PORT, () => {
  console.log(`[server] macOS Telemetry Server listening on ws://localhost:${PORT}`);
  console.log(`[server] Simulating ${DEVICE_COUNT} devices at ${TICK_MS}ms tick interval.`);
  console.log(`[server] HTTP health check: http://localhost:${PORT}/health`);
});

// Graceful shutdown
process.on('SIGTERM', () => { simulator.stop(); server.close(() => process.exit(0)); });
process.on('SIGINT',  () => { simulator.stop(); server.close(() => process.exit(0)); });

# macOS Live Dashboard — Session 4ed874

**Status**: IN PROGRESS

## Task
Build a detailed, clean, and sleek live dashboard displaying real-time statistics for 100+ simulated macOS devices. Node.js backend generates and streams telemetry data (CPU, RAM, disk, running processes, network) via WebSockets. Modern frontend visualizes the live data.

## Deliverables
- [ ] `server/` — Node.js backend (WebSocket server + device simulator)
- [ ] `dashboard/index.html` — Frontend dashboard (single-file, no build step)
- [ ] `README.md` — Setup and run instructions

## Architecture
```
[Node.js Server]
  ├── DeviceSimulator (100+ virtual macOS devices)
  │   ├── CPU simulation (multi-core, realistic load patterns)
  │   ├── Memory simulation (pressure, swap, RSS/VSZ per process)
  │   ├── Disk I/O simulation (IOPS, throughput, latency)
  │   ├── Network simulation (bytes/sec in/out per interface)
  │   └── Process table (50–200 processes per device, real names)
  └── WebSocket Server (ws)
      └── Broadcasts device snapshots every 1 second

[Frontend Dashboard]
  ├── Device Grid — 100+ cards with health indicators
  ├── Detail Panel — per-device drill-down (charts + process table)
  └── Fleet Summary — aggregated stats, top consumers, alerts
```

## Current Status
Workers being spawned — see progress.md for timeline.

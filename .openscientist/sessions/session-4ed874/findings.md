# Findings — macOS Live Dashboard (session-4ed874)

## Architecture Decisions

### Backend
- **Transport**: WebSocket (ws library) — lowest latency for 100+ device streams
- **Simulation**: 100+ virtual macOS devices with correlated, realistic metrics
  - CPU: per-core usage with load patterns (idle/active/stressed)
  - Memory: realistic RSS/VSZ distributions per process
  - Disk: read/write IOPS with filesystem structure
  - Processes: 50–200 simulated processes per device (real macOS process names)
- **Update rate**: 1 second per device; staggered to avoid burst

### Frontend
- **Stack**: React (CDN UMD), no build step — single HTML file deliverable
- **Charts**: Recharts or Chart.js (lightweight, no D3 complexity)
- **Layout**: Device grid (card per device) + right-panel detail view
- **Performance**: Virtual scroll for process table; throttled chart updates

## Key Metrics to Display
1. Device health score (composite)
2. CPU % (per-core sparkline + total)
3. Memory pressure (used/total bar + swap)
4. Disk usage (read/write throughput)
5. Network (bytes in/out)
6. Process count / top CPU processes
7. Uptime, hostname, macOS version

## Evidence
_none yet — workers not started_

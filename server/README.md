# macOS Telemetry Server

A Node.js WebSocket server that simulates realistic telemetry for 100+ virtual macOS devices.

## Requirements

- Node.js ≥ 18
- npm

## Quick Start

```bash
cd server
npm install
node index.js
```

The server starts on **ws://localhost:3000** and immediately begins streaming.

## Environment Variables

| Variable       | Default | Description                                  |
|----------------|---------|----------------------------------------------|
| `PORT`         | `3000`  | WebSocket / HTTP port                        |
| `DEVICE_COUNT` | `120`   | Number of virtual macOS devices to simulate  |
| `TICK_MS`      | `1000`  | Simulation tick interval in milliseconds     |

```bash
PORT=4000 DEVICE_COUNT=50 node index.js
```

## Health Check

```
GET http://localhost:3000/health
```

Returns `{ "status": "ok", "devices": 120, "uptime": 42.3 }`.

## WebSocket Protocol

### Client → Server

| Message | Description |
|---------|-------------|
| `{"type":"request_snapshot"}` | Request a full snapshot of all devices immediately |

### Server → Client

#### On connect — `snapshot`

Sent immediately when a client connects. Contains the full state of every simulated device.

```json
{
  "type": "snapshot",
  "timestamp": 1714000000000,
  "devices": [ /* array of device objects — see below */ ]
}
```

#### Every tick — `update`

Sent every 1 second. Contains the updated state of every device (incremental in the sense that only metrics that change are recalculated, but the array still lists all devices for simplicity).

```json
{
  "type": "update",
  "timestamp": 1714000001000,
  "devices": [ /* same structure as snapshot */ ]
}
```

### Device Object Schema

```json
{
  "id":       "uuid-v4",
  "hostname": "MacBook-Pro-42",
  "model":    "MacBook Pro 14-inch M3",
  "os":       "macOS Sonoma 14.4.1",
  "serial":   "C02XABCD1234",
  "uptime":   86400,
  "status":   "online",

  "cpu": {
    "cores":   10,
    "usage":   34.2,
    "user":    20.1,
    "system":  14.1,
    "idle":    65.8,
    "perCore": [12.0, 45.0, 8.0, 67.0, 23.0, 55.0, 10.0, 31.0, 42.0, 18.0],
    "temp":    52.3,
    "fanRpm":  2400
  },

  "memory": {
    "total":     17179869184,
    "used":      12345678901,
    "free":      4834190283,
    "swapUsed":  1073741824,
    "swapTotal": 2147483648,
    "pressure":  "normal"
  },

  "disk": {
    "total":     512000000000,
    "used":      234500000000,
    "free":      277500000000,
    "readIops":  145,
    "writeIops": 87,
    "readMbps":  2.3,
    "writeMbps": 1.1
  },

  "network": {
    "interface":        "en0",
    "bytesSentPerSec":  125000,
    "bytesRecvPerSec":  450000,
    "packetsSentPerSec": 95,
    "packetsRecvPerSec": 340
  },

  "battery": {
    "percentage":    78,
    "status":        "Discharging",
    "timeRemaining": 145
  },

  "processes": [
    {
      "pid":     1234,
      "name":    "Google Chrome",
      "cpu":     12.5,
      "memRss":  524288,
      "memVsz":  2097152,
      "user":    "alice",
      "status":  "R",
      "command": "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    }
  ]
}
```

> **Note:** `battery` is only present for laptop models (MacBook Pro, MacBook Air). Desktop models (Mac mini, iMac, Mac Pro) omit this field.

## Device Personalities

The simulator assigns each device one of three CPU personalities at startup:

| Personality | Avg CPU | Description                      |
|-------------|---------|----------------------------------|
| `idle`      | ~5%     | Light-use machine, minimal load  |
| `active`    | ~40%    | Normal developer workstation     |
| `stressed`  | ~85%    | High-load build/render machine   |

Occasional random spikes are applied to any device, causing short-term CPU surges regardless of personality.

## Simulated Hardware

| Model               | CPU Cores | Battery | RAM Options       |
|---------------------|-----------|---------|-------------------|
| MacBook Pro 14" M3  | 10        | ✓       | 16 GB, 36 GB      |
| MacBook Pro 16" M3  | 12        | ✓       | 18 GB, 36 GB      |
| MacBook Air 13" M2  | 8         | ✓       | 8 GB, 16 GB       |
| MacBook Air 15" M2  | 8         | ✓       | 8 GB, 16 GB       |
| Mac mini M2         | 8         | ✗       | 8 GB, 16 GB, 32 GB|
| Mac mini M2 Pro     | 10        | ✗       | 16 GB, 32 GB      |
| iMac 24" M3         | 8         | ✗       | 8 GB, 16 GB, 24 GB|
| Mac Pro             | 24        | ✗       | 64 GB, 192 GB     |

## Process Simulation

Each device runs 60–180 simulated processes drawn from real macOS process names, split into three categories:

- **System** — `kernel_task`, `launchd`, `WindowServer`, `bluetoothd`, etc.
- **Apps** — `Xcode`, `Safari`, `Google Chrome`, `Slack`, `zoom.us`, `iTerm2`, `Figma`, etc.
- **Background** — `cloudphotod`, `bird`, `secd`, `nsurlsessiond`, etc.

Process CPU and memory values evolve each tick using mean-reversion with Gaussian noise.

## Simple WebSocket Test

```bash
# Install wscat globally
npm install -g wscat

# Connect and watch updates
wscat -c ws://localhost:3000
```

Or from Node.js:

```js
const WebSocket = require('ws');
const ws = new WebSocket('ws://localhost:3000');

ws.on('message', data => {
  const msg = JSON.parse(data);
  console.log(msg.type, msg.devices.length, 'devices @', msg.timestamp);
});
```

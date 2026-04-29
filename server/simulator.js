'use strict';

const { v4: uuidv4 } = require('uuid');

// ---------------------------------------------------------------------------
// Constants / lookup tables
// ---------------------------------------------------------------------------

const MODELS = [
  { name: 'MacBook Pro 14-inch M3', cores: 10, hasBattery: true,  ramOptions: [16, 36] },
  { name: 'MacBook Pro 16-inch M3', cores: 12, hasBattery: true,  ramOptions: [18, 36] },
  { name: 'MacBook Air 13-inch M2', cores: 8,  hasBattery: true,  ramOptions: [8, 16] },
  { name: 'MacBook Air 15-inch M2', cores: 8,  hasBattery: true,  ramOptions: [8, 16] },
  { name: 'Mac mini M2',            cores: 8,  hasBattery: false, ramOptions: [8, 16, 32] },
  { name: 'Mac mini M2 Pro',        cores: 10, hasBattery: false, ramOptions: [16, 32] },
  { name: 'iMac 24-inch M3',        cores: 8,  hasBattery: false, ramOptions: [8, 16, 24] },
  { name: 'Mac Pro',                cores: 24, hasBattery: false, ramOptions: [64, 192] },
];

const MACOS_VERSIONS = [
  'macOS Ventura 13.6.7',
  'macOS Ventura 13.7.0',
  'macOS Sonoma 14.2.1',
  'macOS Sonoma 14.3.1',
  'macOS Sonoma 14.4.1',
  'macOS Sonoma 14.5.0',
];

const HOSTNAMES = [
  'MacBook-Pro', 'MacBook-Air', 'Mac-mini', 'iMac', 'Mac-Pro',
];

const USERNAMES = [
  'alice', 'bob', 'charlie', 'diana', 'evan', 'fiona', 'george', 'hannah',
  'ivan', 'julia', 'kevin', 'laura', 'mike', 'nancy', 'oscar', 'petra',
  'quinn', 'rachel', 'sam', 'tina', 'ulrich', 'vera', 'will', 'xena',
];

// Personality: controls average CPU and activity level
const PERSONALITIES = [
  { type: 'idle',     cpuBase: 5,  cpuVariance: 4,  netBase: 50000,   diskBase: 10 },
  { type: 'active',   cpuBase: 40, cpuVariance: 15, netBase: 500000,  diskBase: 80 },
  { type: 'stressed', cpuBase: 85, cpuVariance: 8,  netBase: 1500000, diskBase: 200 },
];

// Real macOS process list
const SYSTEM_PROCESSES = [
  { name: 'kernel_task',         command: '/kernel',                                               user: 'root',    memRssBase: 1572864 },
  { name: 'launchd',            command: '/sbin/launchd',                                         user: 'root',    memRssBase: 8192 },
  { name: 'WindowServer',        command: '/System/Library/PrivateFrameworks/SkyLight.framework/Resources/WindowServer', user: 'root', memRssBase: 262144 },
  { name: 'loginwindow',         command: '/System/Library/CoreServices/loginwindow.app/Contents/MacOS/loginwindow',    user: 'root', memRssBase: 32768 },
  { name: 'SystemUIServer',      command: '/System/Library/CoreServices/SystemUIServer.app/Contents/MacOS/SystemUIServer', user: 'root', memRssBase: 24576 },
  { name: 'Dock',                command: '/System/Library/CoreServices/Dock.app/Contents/MacOS/Dock',                user: 'root', memRssBase: 65536 },
  { name: 'Finder',              command: '/System/Library/CoreServices/Finder.app/Contents/MacOS/Finder',             user: '__user__', memRssBase: 98304 },
  { name: 'mds',                 command: '/System/Library/Frameworks/CoreServices.framework/Frameworks/Metadata.framework/Versions/A/Support/mds', user: 'root', memRssBase: 16384 },
  { name: 'mds_stores',          command: '/System/Library/Frameworks/CoreServices.framework/Frameworks/Metadata.framework/Versions/A/Support/mds_stores', user: 'root', memRssBase: 131072 },
  { name: 'mdworker_shared',     command: '/System/Library/Frameworks/CoreServices.framework/Frameworks/Metadata.framework/Versions/A/Support/mdworker_shared', user: '__user__', memRssBase: 24576 },
  { name: 'bluetoothd',          command: '/usr/sbin/bluetoothd',                                 user: 'root',    memRssBase: 4096 },
  { name: 'configd',             command: '/usr/libexec/configd',                                 user: 'root',    memRssBase: 8192 },
  { name: 'coreaudiod',          command: '/usr/sbin/coreaudiod',                                 user: '_coreaudiod', memRssBase: 16384 },
  { name: 'WiFiAgent',           command: '/System/Library/CoreServices/WiFiAgent.app/Contents/MacOS/WiFiAgent', user: '__user__', memRssBase: 12288 },
  { name: 'AppleSpell',          command: '/System/Library/Services/AppleSpell.service/Contents/MacOS/AppleSpell', user: '__user__', memRssBase: 8192 },
];

const APP_PROCESSES = [
  { name: 'Xcode',               command: '/Applications/Xcode.app/Contents/MacOS/Xcode',        user: '__user__', memRssBase: 524288 },
  { name: 'Safari',              command: '/Applications/Safari.app/Contents/MacOS/Safari',       user: '__user__', memRssBase: 196608 },
  { name: 'Google Chrome',       command: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', user: '__user__', memRssBase: 393216 },
  { name: 'Slack',               command: '/Applications/Slack.app/Contents/MacOS/Slack',         user: '__user__', memRssBase: 262144 },
  { name: 'zoom.us',             command: '/Applications/zoom.us.app/Contents/MacOS/zoom.us',     user: '__user__', memRssBase: 196608 },
  { name: 'Terminal',            command: '/System/Applications/Utilities/Terminal.app/Contents/MacOS/Terminal', user: '__user__', memRssBase: 32768 },
  { name: 'iTerm2',              command: '/Applications/iTerm.app/Contents/MacOS/iTerm2',        user: '__user__', memRssBase: 65536 },
  { name: 'Code Helper (Plugin)',command: '/Applications/Visual Studio Code.app/Contents/Frameworks/Code Helper (Plugin).app/Contents/MacOS/Code Helper (Plugin)', user: '__user__', memRssBase: 163840 },
  { name: 'Figma',               command: '/Applications/Figma.app/Contents/MacOS/Figma',         user: '__user__', memRssBase: 327680 },
  { name: 'Notion',              command: '/Applications/Notion.app/Contents/MacOS/Notion',       user: '__user__', memRssBase: 131072 },
  { name: 'Spotify',             command: '/Applications/Spotify.app/Contents/MacOS/Spotify',     user: '__user__', memRssBase: 98304 },
  { name: 'Mail',                command: '/System/Applications/Mail.app/Contents/MacOS/Mail',    user: '__user__', memRssBase: 65536 },
  { name: 'Messages',            command: '/System/Applications/Messages.app/Contents/MacOS/Messages', user: '__user__', memRssBase: 49152 },
  { name: 'Calendar',            command: '/System/Applications/Calendar.app/Contents/MacOS/Calendar', user: '__user__', memRssBase: 32768 },
  { name: 'Photos',              command: '/System/Applications/Photos.app/Contents/MacOS/Photos', user: '__user__', memRssBase: 131072 },
  { name: 'Preview',             command: '/System/Applications/Preview.app/Contents/MacOS/Preview', user: '__user__', memRssBase: 24576 },
];

const BG_PROCESSES = [
  { name: 'cloudphotod',         command: '/System/Library/PrivateFrameworks/PhotoLibraryPrivate.framework/Versions/A/Support/cloudphotod', user: '__user__', memRssBase: 32768 },
  { name: 'bird',                command: '/System/Library/PrivateFrameworks/CloudDocsDaemon.framework/Versions/A/Support/bird', user: '__user__', memRssBase: 16384 },
  { name: 'com.apple.WebKit.WebContent', command: '/System/Library/Frameworks/WebKit.framework/Versions/A/XPCServices/com.apple.WebKit.WebContent.xpc/Contents/MacOS/com.apple.WebKit.WebContent', user: '__user__', memRssBase: 98304 },
  { name: 'secd',                command: '/usr/libexec/secd',                                    user: '__user__', memRssBase: 8192 },
  { name: 'trustd',              command: '/usr/libexec/trustd',                                  user: '__user__', memRssBase: 4096 },
  { name: 'nsurlsessiond',       command: '/usr/libexec/nsurlsessiond',                           user: '__user__', memRssBase: 12288 },
  { name: 'symptomsd',           command: '/usr/libexec/symptomsd',                               user: 'root',    memRssBase: 4096 },
  { name: 'swcd',                command: '/usr/libexec/swcd',                                    user: '__user__', memRssBase: 4096 },
];

const ALL_PROCESS_TEMPLATES = [...SYSTEM_PROCESSES, ...APP_PROCESSES, ...BG_PROCESSES];

// ---------------------------------------------------------------------------
// Pure helpers
// ---------------------------------------------------------------------------

const rng = () => Math.random();

function randBetween(min, max) {
  return min + rng() * (max - min);
}

function randIntBetween(min, max) {
  return Math.floor(randBetween(min, max + 1));
}

function pick(arr) {
  return arr[Math.floor(rng() * arr.length)];
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function gaussianNoise(mean, stddev) {
  // Box-Muller transform
  let u = 0, v = 0;
  while (u === 0) u = rng();
  while (v === 0) v = rng();
  return mean + stddev * Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

/** Walk a value with mean reversion */
function meanRevert(current, target, speed, noise) {
  const drift = (target - current) * speed;
  return current + drift + gaussianNoise(0, noise);
}

function generateSerial() {
  const prefix = pick(['C02', 'C03', 'F0T', 'VMW']);
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
  let suffix = '';
  for (let i = 0; i < 8; i++) suffix += pick(chars.split(''));
  return prefix + suffix;
}

// ---------------------------------------------------------------------------
// Process simulation
// ---------------------------------------------------------------------------

function buildProcessList(user, personality) {
  const count = randIntBetween(60, 180);
  const processes = [];
  let pid = 1;

  // Always include all system processes
  for (const tmpl of SYSTEM_PROCESSES) {
    processes.push(makeProcess(pid++, tmpl, user, personality));
  }

  // Randomly add apps and background processes up to count
  const pool = [...APP_PROCESSES, ...BG_PROCESSES];
  shuffle(pool);
  const need = Math.max(0, count - processes.length);
  for (let i = 0; i < Math.min(need, pool.length); i++) {
    processes.push(makeProcess(randIntBetween(pid, pid + 50), pool[i], user, personality));
    pid += randIntBetween(1, 50);
  }

  // Fill remaining with extra WebContent / helper workers
  while (processes.length < count) {
    const tmpl = pick(BG_PROCESSES);
    processes.push(makeProcess(randIntBetween(pid, pid + 10), tmpl, user, personality));
    pid += randIntBetween(1, 10);
  }

  return processes;
}

function makeProcess(pid, tmpl, user, personality) {
  const resolvedUser = tmpl.user === '__user__' ? user : tmpl.user;
  const cpuFactor = personality.type === 'stressed' ? 3 : personality.type === 'active' ? 1.5 : 0.5;
  const cpu = clamp(gaussianNoise(2 * cpuFactor, 3 * cpuFactor), 0, 99.9);
  const memRss = Math.floor(tmpl.memRssBase * randBetween(0.5, 2));
  const memVsz = memRss * randIntBetween(4, 12);
  const statuses = ['S', 'S', 'S', 'R', 'I'];
  return {
    pid,
    name: tmpl.name,
    cpu: parseFloat(cpu.toFixed(1)),
    memRss,
    memVsz,
    user: resolvedUser,
    status: pick(statuses),
    command: tmpl.command,
    _cpuTarget: cpu,
  };
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ---------------------------------------------------------------------------
// Device factory
// ---------------------------------------------------------------------------

function createDevice(index) {
  const model = pick(MODELS);
  const personality = pick(PERSONALITIES);
  const user = pick(USERNAMES);
  const hostnameBase = pick(HOSTNAMES);
  const ramGB = pick(model.ramOptions);

  const totalRamBytes = ramGB * 1024 * 1024 * 1024;
  const swapTotalBytes = (ramGB <= 8 ? 2 : 4) * 1024 * 1024 * 1024;

  // Base disk size: pick 256GB, 512GB, 1TB, 2TB
  const diskGB = pick([256, 512, 1024, 2048]);
  const diskUsedGB = diskGB * randBetween(0.2, 0.85);

  const batPct = model.hasBattery ? randIntBetween(5, 100) : null;
  const batStatus = model.hasBattery
    ? pick(['Charging', 'Discharging', 'Discharging', 'Discharging', 'Full'])
    : null;

  const cpuBase = personality.cpuBase;

  const device = {
    id: uuidv4(),
    hostname: `${hostnameBase}-${index + 1}`,
    model: model.name,
    os: pick(MACOS_VERSIONS),
    serial: generateSerial(),
    uptime: randIntBetween(3600, 2592000), // 1hr – 30 days

    // Internal sim state (not sent)
    _personality: personality,
    _user: user,
    _hasBattery: model.hasBattery,
    _cores: model.cores,
    _totalRam: totalRamBytes,
    _swapTotal: swapTotalBytes,
    _diskTotal: diskGB * 1e9,
    _diskUsed: diskUsedGB * 1e9,
    _cpuTarget: cpuBase,
    _cpuCurrent: cpuBase,
    _spikeUntil: 0,
    _ramUsedTarget: totalRamBytes * (personality.type === 'stressed' ? 0.9 : personality.type === 'active' ? 0.6 : 0.35),
    _ramUsedCurrent: totalRamBytes * randBetween(0.2, 0.7),
    _netTarget: personality.netBase,
    _batPct: batPct,
    _batStatus: batStatus,
    _batTimeRemaining: batStatus === 'Discharging' ? randIntBetween(30, 300) : (batStatus === 'Charging' ? randIntBetween(5, 90) : null),

    // Process table (built once, CPU updated each tick)
    _processes: buildProcessList(user, personality),

    status: 'online',
  };

  return device;
}

// ---------------------------------------------------------------------------
// Metrics snapshot from device internal state
// ---------------------------------------------------------------------------

function deviceSnapshot(dev) {
  const cpuUsage = clamp(dev._cpuCurrent, 0, 100);
  const user = cpuUsage * randBetween(0.55, 0.75);
  const sys  = cpuUsage * randBetween(0.15, 0.35);
  const idle = 100 - user - sys;

  // Per-core: distribute usage with some skew
  const perCore = [];
  for (let c = 0; c < dev._cores; c++) {
    perCore.push(parseFloat(clamp(gaussianNoise(cpuUsage, cpuUsage * 0.25 + 5), 0, 100).toFixed(1)));
  }

  const cpuTemp = clamp(35 + cpuUsage * 0.65, 35, 95);
  const fanRpm  = clamp(1200 + cpuUsage * 50, 1200, 6000);

  const ramUsed = clamp(dev._ramUsedCurrent, 0, dev._totalRam);
  const ramFree = dev._totalRam - ramUsed;
  const swapUsed = ramUsed > dev._totalRam * 0.8
    ? Math.floor((ramUsed - dev._totalRam * 0.8) * 0.5)
    : 0;

  let pressure = 'normal';
  if (ramUsed / dev._totalRam > 0.85) pressure = 'critical';
  else if (ramUsed / dev._totalRam > 0.65) pressure = 'warning';

  const diskReadIops  = Math.floor(dev._personality.diskBase * randBetween(0.5, 2));
  const diskWriteIops = Math.floor(dev._personality.diskBase * randBetween(0.2, 1.5));
  const diskReadMbps  = parseFloat((diskReadIops * randBetween(0.01, 0.05)).toFixed(2));
  const diskWriteMbps = parseFloat((diskWriteIops * randBetween(0.01, 0.04)).toFixed(2));

  const netScale = dev._netTarget;
  const bytesSent = Math.floor(netScale * randBetween(0.5, 1.5));
  const bytesRecv = Math.floor(netScale * randBetween(1, 3));

  const snapshot = {
    id: dev.id,
    hostname: dev.hostname,
    model: dev.model,
    os: dev.os,
    serial: dev.serial,
    uptime: dev.uptime,
    status: dev.status,
    cpu: {
      cores: dev._cores,
      usage: parseFloat(cpuUsage.toFixed(1)),
      user:  parseFloat(user.toFixed(1)),
      system: parseFloat(sys.toFixed(1)),
      idle:  parseFloat(clamp(idle, 0, 100).toFixed(1)),
      perCore,
      temp:   parseFloat(cpuTemp.toFixed(1)),
      fanRpm: Math.round(fanRpm),
    },
    memory: {
      total:     dev._totalRam,
      used:      Math.floor(ramUsed),
      free:      Math.floor(ramFree),
      swapUsed,
      swapTotal: dev._swapTotal,
      pressure,
    },
    disk: {
      total:      Math.floor(dev._diskTotal),
      used:       Math.floor(dev._diskUsed),
      free:       Math.floor(dev._diskTotal - dev._diskUsed),
      readIops:   diskReadIops,
      writeIops:  diskWriteIops,
      readMbps:   diskReadMbps,
      writeMbps:  diskWriteMbps,
    },
    network: {
      interface:        'en0',
      bytesSentPerSec:  bytesSent,
      bytesRecvPerSec:  bytesRecv,
      packetsSentPerSec: Math.floor(bytesSent / 1400),
      packetsRecvPerSec: Math.floor(bytesRecv / 1400),
    },
    processes: dev._processes.map(p => ({
      pid:     p.pid,
      name:    p.name,
      cpu:     parseFloat(clamp(p.cpu + gaussianNoise(0, 0.5), 0, 99.9).toFixed(1)),
      memRss:  p.memRss,
      memVsz:  p.memVsz,
      user:    p.user,
      status:  p.status,
      command: p.command,
    })),
  };

  if (dev._hasBattery) {
    snapshot.battery = {
      percentage:    Math.round(dev._batPct),
      status:        dev._batStatus,
      timeRemaining: dev._batTimeRemaining,
    };
  }

  return snapshot;
}

// ---------------------------------------------------------------------------
// Simulator class
// ---------------------------------------------------------------------------

class Simulator {
  constructor(deviceCount = 120) {
    this.deviceCount = deviceCount;
    this.devices = [];
    this._tickInterval = null;
    this._listeners = new Set();
  }

  init() {
    console.log(`[simulator] Creating ${this.deviceCount} virtual macOS devices...`);
    for (let i = 0; i < this.deviceCount; i++) {
      this.devices.push(createDevice(i));
    }
    console.log(`[simulator] ${this.devices.length} devices initialised.`);
  }

  /** Register a callback invoked each tick with the delta array */
  onUpdate(fn) {
    this._listeners.add(fn);
    return () => this._listeners.delete(fn);
  }

  start(intervalMs = 1000) {
    if (this._tickInterval) return;
    this._tickInterval = setInterval(() => this._tick(), intervalMs);
    console.log(`[simulator] Running at ${intervalMs}ms tick.`);
  }

  stop() {
    if (this._tickInterval) {
      clearInterval(this._tickInterval);
      this._tickInterval = null;
    }
  }

  /** Return full snapshot of all devices */
  fullSnapshot() {
    return this.devices.map(deviceSnapshot);
  }

  _tick() {
    const updates = this.devices.map(dev => {
      this._evolve(dev);
      return deviceSnapshot(dev);
    });
    for (const fn of this._listeners) {
      try { fn(updates); } catch (e) { /* swallow per-listener errors */ }
    }
  }

  _evolve(dev) {
    // Increment uptime
    dev.uptime += 1;

    const now = Date.now();
    const p = dev._personality;

    // Occasional spike
    if (now > dev._spikeUntil && rng() < 0.01) {
      dev._cpuTarget = clamp(p.cpuBase + randBetween(30, 50), 0, 100);
      dev._spikeUntil = now + randIntBetween(3000, 15000);
    } else if (now > dev._spikeUntil) {
      dev._cpuTarget = clamp(gaussianNoise(p.cpuBase, p.cpuVariance), 0, 100);
    }

    // Mean-revert CPU
    dev._cpuCurrent = clamp(meanRevert(dev._cpuCurrent, dev._cpuTarget, 0.15, 2), 0, 100);

    // RAM (slow drift)
    const ramTargetRatio = clamp(
      dev._cpuCurrent / 100 * 0.5 + 0.3 + gaussianNoise(0, 0.02),
      0.1, 0.98,
    );
    dev._ramUsedCurrent = clamp(
      meanRevert(dev._ramUsedCurrent, dev._totalRam * ramTargetRatio, 0.05, dev._totalRam * 0.01),
      0,
      dev._totalRam,
    );

    // Net target drifts with CPU load
    dev._netTarget = clamp(
      meanRevert(dev._netTarget, p.netBase * (1 + dev._cpuCurrent / 100), 0.1, p.netBase * 0.1),
      0,
      50e6,
    );

    // Battery
    if (dev._hasBattery) {
      if (dev._batStatus === 'Discharging') {
        dev._batPct = clamp(dev._batPct - rng() * 0.02, 0, 100);
        dev._batTimeRemaining = Math.max(0, dev._batTimeRemaining - 1 / 60);
        if (dev._batPct < 2) dev._batStatus = 'Charging'; // auto-plug
      } else if (dev._batStatus === 'Charging') {
        dev._batPct = clamp(dev._batPct + rng() * 0.05, 0, 100);
        dev._batTimeRemaining = clamp((100 - dev._batPct) * 1.5, 0, 300);
        if (dev._batPct >= 100) dev._batStatus = 'Full';
      }
    }

    // Evolve process CPU targets (low noise)
    for (const proc of dev._processes) {
      proc.cpu = clamp(
        meanRevert(proc.cpu, proc._cpuTarget, 0.1, 0.3),
        0,
        99.9,
      );
    }
  }
}

module.exports = { Simulator };

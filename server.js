'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { WebSocketServer, WebSocket } = require('ws');

const PORT = parseInt(process.env.PORT || '3000', 10);
const HOST = process.env.HOST || '0.0.0.0';

const PUBLIC_DIR = path.join(__dirname, 'public');
const STATIC_FILES = new Map([
  ['/', { file: 'index.html', type: 'text/html; charset=utf-8' }],
  ['/index.html', { file: 'index.html', type: 'text/html; charset=utf-8' }],
  ['/style.css', { file: 'style.css', type: 'text/css; charset=utf-8' }],
  ['/game.js', { file: 'game.js', type: 'application/javascript; charset=utf-8' }],
]);

const MAX_ROOMS = 500;
const MAX_PLAYERS_PER_ROOM = 8;
const MAX_NAME_LEN = 18;
const MAX_SNAPSHOT_LEN = 75000;
const SNAPSHOT_RE = /^data:image\/(png|webp);base64,[A-Za-z0-9+/=]+$/;
const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // excludes I and O
const ALLOWED_DURATIONS = new Set([60, 90, 180]);
const START_DELAY_MS = 3000;
const COLLECT_TIMEOUT_MS = 2500;
const HEARTBEAT_MS = 25000;
const SWEEP_MS = 60000;
const STALE_ROOM_MS = 2 * 60 * 60 * 1000;
const PAINTING_COUNT = 10;

const ALIAS_ADJ = ['Sloppy', 'Bold', 'Messy', 'Swift', 'Wobbly', 'Grand', 'Keen', 'Sly'];
const ALIAS_NOUN = ['Brush', 'Forger', 'Painter', 'Cubist', 'Dabber', 'Sketch', 'Master', 'Faker'];

const rooms = new Map();
const startedAt = Date.now();

function randomCode() {
  for (let attempt = 0; attempt < 50; attempt++) {
    let code = '';
    const bytes = crypto.randomBytes(4);
    for (let i = 0; i < 4; i++) {
      code += ROOM_CODE_ALPHABET[bytes[i] % ROOM_CODE_ALPHABET.length];
    }
    if (!rooms.has(code)) return code;
  }
  return null;
}

function randomAlias() {
  const a = ALIAS_ADJ[Math.floor(Math.random() * ALIAS_ADJ.length)];
  const b = ALIAS_NOUN[Math.floor(Math.random() * ALIAS_NOUN.length)];
  return `${a}${b}`;
}

function sanitizeName(raw) {
  if (typeof raw !== 'string') return randomAlias();
  const cleaned = raw.replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, MAX_NAME_LEN);
  return cleaned || randomAlias();
}

function sanitizeCode(raw) {
  if (typeof raw !== 'string') return '';
  return raw.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
}

function clampScore(raw) {
  const n = Number(raw);
  if (!Number.isFinite(n)) return 0;
  return Math.round(Math.max(0, Math.min(100, n)) * 10) / 10;
}

function sendJson(ws, payload) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function broadcast(room, payload) {
  const raw = JSON.stringify(payload);
  for (const player of room.players.values()) {
    if (player.ws.readyState === WebSocket.OPEN) {
      player.ws.send(raw);
    }
  }
}

function clearRoomTimers(room) {
  if (room.startTimer) {
    clearTimeout(room.startTimer);
    room.startTimer = null;
  }
  if (room.scoreInterval) {
    clearInterval(room.scoreInterval);
    room.scoreInterval = null;
  }
  if (room.endTimer) {
    clearTimeout(room.endTimer);
    room.endTimer = null;
  }
  if (room.collectTimer) {
    clearTimeout(room.collectTimer);
    room.collectTimer = null;
  }
}

function totalPlayersCount() {
  let count = 0;
  for (const room of rooms.values()) {
    count += room.players.size;
  }
  return count;
}

function serializeRoomState(room) {
  const players = [];
  for (const p of room.players.values()) {
    players.push({
      id: p.id,
      name: p.name,
      isHost: p.id === room.hostId,
      score: p.score,
    });
  }
  return {
    type: 'room_state',
    code: room.code,
    state: room.state,
    hostId: room.hostId,
    settings: { ...room.settings },
    players,
    paintingId: room.activePaintingId,
    startsAt: room.startsAt,
    endsAt: room.endsAt,
    serverNow: Date.now(),
  };
}

function broadcastScores(room) {
  const scores = [];
  for (const p of room.players.values()) {
    scores.push({ id: p.id, name: p.name, score: p.score });
  }
  scores.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  broadcast(room, { type: 'scores', scores });
}

function finalizeRound(room) {
  if (room.state === 'results' || room.state === 'lobby') return;
  clearRoomTimers(room);
  room.state = 'results';
  room.lastActivity = Date.now();

  const sorted = Array.from(room.players.values()).sort(
    (a, b) => b.score - a.score || a.name.localeCompare(b.name)
  );

  let currentRank = 1;
  const rankings = sorted.map((p, idx) => {
    if (idx > 0 && p.score < sorted[idx - 1].score) {
      currentRank = idx + 1;
    }
    return {
      id: p.id,
      name: p.name,
      score: p.score,
      snapshot: p.snapshot,
      rank: currentRank,
    };
  });

  broadcast(room, {
    type: 'results',
    paintingId: room.activePaintingId,
    settings: {
      duration: room.roundDuration,
      tinyBrush: room.roundTinyBrush,
      pointillism: room.roundPointillism,
    },
    rankings,
  });

  broadcast(room, serializeRoomState(room));
}

function leaveCurrentRoom(ws, notifySelf = false) {
  const code = ws.roomCode;
  const playerId = ws.playerId;
  if (!code || !playerId) return;

  ws.roomCode = null;
  ws.playerId = null;

  const room = rooms.get(code);
  if (room) {
    room.players.delete(playerId);
    room.lastActivity = Date.now();

    if (room.players.size === 0) {
      clearRoomTimers(room);
      rooms.delete(code);
    } else {
      if (room.hostId === playerId) {
        const nextHost = room.players.values().next().value;
        room.hostId = nextHost.id;
      }
      broadcast(room, serializeRoomState(room));

      if (room.state === 'collecting') {
        const allSubmitted = Array.from(room.players.values()).every((p) => p.submitted);
        if (allSubmitted) {
          finalizeRound(room);
        }
      }
    }
  }

  if (notifySelf) {
    sendJson(ws, { type: 'left_room' });
  }
}

function handleCreateRoom(ws, msg) {
  leaveCurrentRoom(ws, false);

  if (rooms.size >= MAX_ROOMS) {
    sendJson(ws, { type: 'error', message: 'Server is at room capacity. Please try again shortly.' });
    return;
  }

  const code = randomCode();
  if (!code) {
    sendJson(ws, { type: 'error', message: 'Could not allocate a room code.' });
    return;
  }

  const playerId = crypto.randomUUID();
  const name = sanitizeName(msg.name);

  const room = {
    code,
    state: 'lobby',
    hostId: playerId,
    settings: {
      paintingId: 0,
      duration: 60,
      tinyBrush: false,
      pointillism: false,
    },
    activePaintingId: 0,
    roundDuration: 60,
    roundTinyBrush: false,
    roundPointillism: false,
    startsAt: 0,
    endsAt: 0,
    players: new Map(),
    startTimer: null,
    scoreInterval: null,
    endTimer: null,
    collectTimer: null,
    lastActivity: Date.now(),
  };

  room.players.set(playerId, {
    id: playerId,
    name,
    ws,
    score: 0,
    snapshot: null,
    submitted: false,
  });

  rooms.set(code, room);
  ws.roomCode = code;
  ws.playerId = playerId;

  sendJson(ws, { type: 'room_joined', code, playerId, isHost: true });
  sendJson(ws, serializeRoomState(room));
}

function handleJoinRoom(ws, msg) {
  const code = sanitizeCode(msg.code);
  if (code.length !== 4) {
    sendJson(ws, { type: 'error', message: 'Enter a valid 4-letter room code.' });
    return;
  }

  const room = rooms.get(code);
  if (!room) {
    sendJson(ws, { type: 'error', message: `Room "${code}" not found.` });
    return;
  }
  if (room.players.size >= MAX_PLAYERS_PER_ROOM) {
    sendJson(ws, { type: 'error', message: `Room "${code}" is full (max ${MAX_PLAYERS_PER_ROOM} players).` });
    return;
  }
  if (room.state !== 'lobby' && room.state !== 'results') {
    sendJson(ws, { type: 'error', message: `Room "${code}" is currently mid-round. Wait for it to finish.` });
    return;
  }

  leaveCurrentRoom(ws, false);

  const playerId = crypto.randomUUID();
  const name = sanitizeName(msg.name);

  room.players.set(playerId, {
    id: playerId,
    name,
    ws,
    score: 0,
    snapshot: null,
    submitted: false,
  });
  room.lastActivity = Date.now();

  ws.roomCode = code;
  ws.playerId = playerId;

  sendJson(ws, { type: 'room_joined', code, playerId, isHost: false });
  broadcast(room, serializeRoomState(room));
}

function getAuthorizedRoom(ws) {
  if (!ws.roomCode || !ws.playerId) return null;
  const room = rooms.get(ws.roomCode);
  if (!room) return null;
  const player = room.players.get(ws.playerId);
  if (!player) return null;
  return { room, player };
}

function handleUpdateSettings(ws, msg) {
  const ctx = getAuthorizedRoom(ws);
  if (!ctx) return;
  const { room, player } = ctx;

  if (room.hostId !== player.id) {
    sendJson(ws, { type: 'error', message: 'Only the room host can change settings.' });
    return;
  }
  if (room.state !== 'lobby' && room.state !== 'results') {
    sendJson(ws, { type: 'error', message: 'Cannot change settings during a round.' });
    return;
  }

  if (msg.paintingId === 'random') {
    room.settings.paintingId = 'random';
  } else if (Number.isInteger(msg.paintingId) && msg.paintingId >= 0 && msg.paintingId < PAINTING_COUNT) {
    room.settings.paintingId = msg.paintingId;
  }

  if (ALLOWED_DURATIONS.has(msg.duration)) {
    room.settings.duration = msg.duration;
  }
  if (typeof msg.tinyBrush === 'boolean') {
    room.settings.tinyBrush = msg.tinyBrush;
  }
  if (typeof msg.pointillism === 'boolean') {
    room.settings.pointillism = msg.pointillism;
  }

  room.lastActivity = Date.now();
  broadcast(room, serializeRoomState(room));
}

function handleStartGame(ws) {
  const ctx = getAuthorizedRoom(ws);
  if (!ctx) return;
  const { room, player } = ctx;

  if (room.hostId !== player.id) {
    sendJson(ws, { type: 'error', message: 'Only the room host can start the round.' });
    return;
  }
  if (room.state !== 'lobby' && room.state !== 'results') {
    sendJson(ws, { type: 'error', message: 'Round already in progress.' });
    return;
  }

  clearRoomTimers(room);

  const chosenId =
    room.settings.paintingId === 'random'
      ? Math.floor(Math.random() * PAINTING_COUNT)
      : room.settings.paintingId;

  room.activePaintingId = chosenId;
  room.roundDuration = room.settings.duration;
  room.roundTinyBrush = room.settings.tinyBrush;
  room.roundPointillism = room.settings.pointillism;

  for (const p of room.players.values()) {
    p.score = 0;
    p.snapshot = null;
    p.submitted = false;
  }

  const now = Date.now();
  room.state = 'countdown';
  room.startsAt = now + START_DELAY_MS;
  room.endsAt = room.startsAt + room.roundDuration * 1000;
  room.lastActivity = now;

  broadcast(room, {
    type: 'round_start',
    paintingId: room.activePaintingId,
    duration: room.roundDuration,
    tinyBrush: room.roundTinyBrush,
    pointillism: room.roundPointillism,
    startDelayMs: START_DELAY_MS,
    serverNow: now,
    startsAt: room.startsAt,
    endsAt: room.endsAt,
  });

  room.startTimer = setTimeout(() => {
    room.startTimer = null;
    if (!rooms.has(room.code) || room.state !== 'countdown') return;
    room.state = 'playing';
    room.lastActivity = Date.now();
    broadcastScores(room);
    room.scoreInterval = setInterval(() => {
      if (!rooms.has(room.code) || room.state !== 'playing') {
        clearInterval(room.scoreInterval);
        room.scoreInterval = null;
        return;
      }
      broadcastScores(room);
    }, 1000);
  }, START_DELAY_MS);

  room.endTimer = setTimeout(() => {
    room.endTimer = null;
    if (!rooms.has(room.code)) return;
    if (room.scoreInterval) {
      clearInterval(room.scoreInterval);
      room.scoreInterval = null;
    }
    room.state = 'collecting';
    room.lastActivity = Date.now();
    broadcast(room, { type: 'round_end', serverNow: Date.now() });

    const allSubmitted = Array.from(room.players.values()).every((p) => p.submitted);
    if (allSubmitted) {
      finalizeRound(room);
      return;
    }

    room.collectTimer = setTimeout(() => {
      room.collectTimer = null;
      if (rooms.has(room.code)) {
        finalizeRound(room);
      }
    }, COLLECT_TIMEOUT_MS);
  }, START_DELAY_MS + room.roundDuration * 1000);
}

function handleScore(ws, msg) {
  const ctx = getAuthorizedRoom(ws);
  if (!ctx) return;
  const { room, player } = ctx;
  if (room.state !== 'playing') return;

  player.score = clampScore(msg.score);
  room.lastActivity = Date.now();
}

function handleSubmit(ws, msg) {
  const ctx = getAuthorizedRoom(ws);
  if (!ctx) return;
  const { room, player } = ctx;

  const nearEnd = room.state === 'playing' && Date.now() >= room.endsAt - 3000;
  if (room.state !== 'collecting' && !nearEnd) {
    sendJson(ws, { type: 'error', message: 'Cannot submit right now.' });
    return;
  }

  let validatedSnapshot = null;
  if (msg.snapshot !== undefined && msg.snapshot !== null) {
    if (
      typeof msg.snapshot !== 'string' ||
      msg.snapshot.length > MAX_SNAPSHOT_LEN ||
      !SNAPSHOT_RE.test(msg.snapshot)
    ) {
      sendJson(ws, { type: 'error', message: 'Invalid or oversized canvas snapshot.' });
      return;
    }
    validatedSnapshot = msg.snapshot;
  }

  player.score = clampScore(msg.score);
  player.snapshot = validatedSnapshot;
  player.submitted = true;
  room.lastActivity = Date.now();

  if (room.state === 'collecting') {
    const allSubmitted = Array.from(room.players.values()).every((p) => p.submitted);
    if (allSubmitted) {
      finalizeRound(room);
    }
  }
}

function handleReturnLobby(ws) {
  const ctx = getAuthorizedRoom(ws);
  if (!ctx) return;
  const { room, player } = ctx;

  if (room.hostId !== player.id) {
    sendJson(ws, { type: 'error', message: 'Only the room host can return to the lobby.' });
    return;
  }
  if (room.state !== 'results') return;

  clearRoomTimers(room);
  room.state = 'lobby';
  room.lastActivity = Date.now();
  for (const p of room.players.values()) {
    p.score = 0;
    p.snapshot = null;
    p.submitted = false;
  }
  broadcast(room, serializeRoomState(room));
}

const server = http.createServer((req, res) => {
  let pathname = '/';
  try {
    pathname = new URL(req.url || '/', 'http://localhost').pathname;
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }

  if (req.method === 'GET' && pathname === '/health') {
    const body = JSON.stringify({
      ok: true,
      rooms: rooms.size,
      players: totalPlayersCount(),
      uptime: Math.floor((Date.now() - startedAt) / 1000),
    });
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    res.end(body);
    return;
  }

  if (req.method === 'GET' && pathname === '/favicon.ico') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Method Not Allowed');
    return;
  }

  const entry = STATIC_FILES.get(pathname);
  if (!entry) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }

  const fullPath = path.resolve(PUBLIC_DIR, entry.file);
  if (!fullPath.startsWith(PUBLIC_DIR + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.readFile(fullPath, (err, data) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Internal Server Error');
      return;
    }
    res.writeHead(200, {
      'Content-Type': entry.type,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    });
    if (req.method === 'HEAD') {
      res.end();
    } else {
      res.end(data);
    }
  });
});

const wss = new WebSocketServer({
  noServer: true,
  maxPayload: 96 * 1024,
});

server.on('upgrade', (req, socket, head) => {
  let pathname = '/';
  try {
    pathname = new URL(req.url || '/', 'http://localhost').pathname;
  } catch {
    socket.destroy();
    return;
  }

  if (pathname === '/' || pathname === '/ws' || pathname.endsWith('/ws')) {
    wss.handleUpgrade(req, socket, head, (ws) => {
      wss.emit('connection', ws, req);
    });
  } else {
    socket.write('HTTP/1.1 404 Not Found\r\n\r\n');
    socket.destroy();
  }
});

wss.on('connection', (ws) => {
  ws.isAlive = true;
  ws.roomCode = null;
  ws.playerId = null;

  ws.on('pong', () => {
    ws.isAlive = true;
  });

  ws.on('message', (data, isBinary) => {
    if (isBinary) return;
    let msg;
    try {
      msg = JSON.parse(data.toString('utf8'));
    } catch {
      sendJson(ws, { type: 'error', message: 'Malformed JSON message.' });
      return;
    }
    if (!msg || typeof msg.type !== 'string') return;

    switch (msg.type) {
      case 'create_room':
        handleCreateRoom(ws, msg);
        break;
      case 'join_room':
        handleJoinRoom(ws, msg);
        break;
      case 'update_settings':
        handleUpdateSettings(ws, msg);
        break;
      case 'start_game':
        handleStartGame(ws);
        break;
      case 'score':
        handleScore(ws, msg);
        break;
      case 'submit':
        handleSubmit(ws, msg);
        break;
      case 'return_lobby':
        handleReturnLobby(ws);
        break;
      case 'leave_room':
        leaveCurrentRoom(ws, true);
        break;
      default:
        break;
    }
  });

  ws.on('close', () => {
    leaveCurrentRoom(ws, false);
  });

  ws.on('error', () => {
    leaveCurrentRoom(ws, false);
  });
});

const heartbeatInterval = setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.isAlive === false) {
      leaveCurrentRoom(ws, false);
      ws.terminate();
      continue;
    }
    ws.isAlive = false;
    ws.ping();
  }
}, HEARTBEAT_MS);

const sweepInterval = setInterval(() => {
  const cutoff = Date.now() - STALE_ROOM_MS;
  for (const [code, room] of rooms.entries()) {
    if (room.players.size === 0 || room.lastActivity < cutoff) {
      clearRoomTimers(room);
      for (const p of room.players.values()) {
        p.ws.roomCode = null;
        p.ws.playerId = null;
        p.ws.terminate();
      }
      rooms.delete(code);
    }
  }
}, SWEEP_MS);

function shutdown() {
  clearInterval(heartbeatInterval);
  clearInterval(sweepInterval);
  for (const room of rooms.values()) {
    clearRoomTimers(room);
  }
  wss.close(() => {
    server.close(() => {
      process.exit(0);
    });
  });
  setTimeout(() => process.exit(0), 3000).unref();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

server.listen(PORT, HOST, () => {
  console.log(`Sloppy Forgeries server listening on http://${HOST}:${PORT}`);
});

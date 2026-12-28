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
  ['/paintings.js', { file: 'paintings.js', type: 'application/javascript; charset=utf-8' }],
  ['/game.js', { file: 'game.js', type: 'application/javascript; charset=utf-8' }],
]);

const MAX_ROOMS = 500;
const MAX_PLAYERS_PER_ROOM = 8;
const MAX_NAME_LEN = 18;
const MAX_CUSTOM_WORD_LEN = 28;
const MAX_SNAPSHOT_LEN = 75000;
const SNAPSHOT_RE = /^data:image\/(png|webp);base64,[A-Za-z0-9+/=]+$/;
const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // excludes I and O
const ALLOWED_DURATIONS = new Set([45, 60, 90, 180]);
const ALLOWED_GAME_MODES = new Set(['forgery', 'word']);
const WORD_CATEGORIES = new Set(['all', 'animals', 'food', 'objects', 'nature']);
const START_DELAY_MS = 3000;
const COLLECT_TIMEOUT_MS = 2500;
const VOTING_DURATION_MS = 25000;
const HEARTBEAT_MS = 25000;
const SWEEP_MS = 60000;
const STALE_ROOM_MS = 2 * 60 * 60 * 1000;
const PAINTING_COUNT = 16;

const WORDS = [
  // Animals
  { id: 'duck', en: 'Duck', ku: 'مراوی', emoji: '🦆', category: 'animals' },
  { id: 'cat', en: 'Cat', ku: 'پشیلە', emoji: '🐱', category: 'animals' },
  { id: 'dog', en: 'Dog', ku: 'سەگ', emoji: '🐶', category: 'animals' },
  { id: 'lion', en: 'Lion', ku: 'شێر', emoji: '🦁', category: 'animals' },
  { id: 'elephant', en: 'Elephant', ku: 'فیل', emoji: '🐘', category: 'animals' },
  { id: 'penguin', en: 'Penguin', ku: 'پەنگوین', emoji: '🐧', category: 'animals' },
  { id: 'octopus', en: 'Octopus', ku: 'هەشتپێ', emoji: '🐙', category: 'animals' },
  { id: 'owl', en: 'Owl', ku: 'کوندەپەپوو', emoji: '🦉', category: 'animals' },
  { id: 'dragon', en: 'Dragon', ku: 'ئەژدیها', emoji: '🐉', category: 'animals' },
  { id: 'butterfly', en: 'Butterfly', ku: 'پەپوولە', emoji: '🦋', category: 'animals' },
  { id: 'turtle', en: 'Turtle', ku: 'کیسەڵ', emoji: '🐢', category: 'animals' },
  { id: 'frog', en: 'Frog', ku: 'بۆق', emoji: '🐸', category: 'animals' },
  { id: 'shark', en: 'Shark', ku: 'قرش', emoji: '🦈', category: 'animals' },
  { id: 'flamingo', en: 'Flamingo', ku: 'فلامینگۆ', emoji: '🦩', category: 'animals' },
  { id: 'bee', en: 'Bee', ku: 'هەنگ', emoji: '🐝', category: 'animals' },
  { id: 'fox', en: 'Fox', ku: 'ڕێوی', emoji: '🦊', category: 'animals' },
  { id: 'rabbit', en: 'Rabbit', ku: 'کەروێشک', emoji: '🐰', category: 'animals' },
  { id: 'whale', en: 'Whale', ku: 'نەهەنگ', emoji: '🐋', category: 'animals' },
  // Food
  { id: 'pizza', en: 'Pizza', ku: 'پیتزا', emoji: '🍕', category: 'food' },
  { id: 'pomegranate', en: 'Pomegranate', ku: 'هەنار', emoji: '🔴', category: 'food' },
  { id: 'teapot', en: 'Teapot', ku: 'چایدان', emoji: '🫖', category: 'food' },
  { id: 'kebab', en: 'Kebab', ku: 'کەباب', emoji: '🍢', category: 'food' },
  { id: 'burger', en: 'Burger', ku: 'بەرگەر', emoji: '🍔', category: 'food' },
  { id: 'watermelon', en: 'Watermelon', ku: 'شووتی', emoji: '🍉', category: 'food' },
  { id: 'icecream', en: 'Ice Cream', ku: 'ئایسکرێم', emoji: '🍦', category: 'food' },
  { id: 'donut', en: 'Donut', ku: 'دۆنەت', emoji: '🍩', category: 'food' },
  { id: 'strawberry', en: 'Strawberry', ku: 'شلک', emoji: '🍓', category: 'food' },
  { id: 'banana', en: 'Banana', ku: 'مۆز', emoji: '🍌', category: 'food' },
  { id: 'cupcake', en: 'Cupcake', ku: 'کەپکەیک', emoji: '🧁', category: 'food' },
  { id: 'croissant', en: 'Croissant', ku: 'کرواسانت', emoji: '🥐', category: 'food' },
  { id: 'cheese', en: 'Cheese', ku: 'پەنیر', emoji: '🧀', category: 'food' },
  { id: 'grapes', en: 'Grapes', ku: 'ترێ', emoji: '🍇', category: 'food' },
  { id: 'popcorn', en: 'Popcorn', ku: 'گەنمەشامی', emoji: '🍿', category: 'food' },
  { id: 'honey', en: 'Honey Jar', ku: 'هەنگوین', emoji: '🍯', category: 'food' },
  // Objects
  { id: 'rocket', en: 'Rocket', ku: 'مووشەک', emoji: '🚀', category: 'objects' },
  { id: 'castle', en: 'Castle', ku: 'قەڵا', emoji: '🏰', category: 'objects' },
  { id: 'guitar', en: 'Guitar', ku: 'گیتار', emoji: '🎸', category: 'objects' },
  { id: 'crown', en: 'Crown', ku: 'تاج', emoji: '👑', category: 'objects' },
  { id: 'bicycle', en: 'Bicycle', ku: 'پاسکیل', emoji: '🚲', category: 'objects' },
  { id: 'umbrella', en: 'Umbrella', ku: 'چەتر', emoji: '☂️', category: 'objects' },
  { id: 'camera', en: 'Camera', ku: 'کامێرا', emoji: '📷', category: 'objects' },
  { id: 'watch', en: 'Watch', ku: 'کاتژمێر', emoji: '⌚', category: 'objects' },
  { id: 'sailboat', en: 'Sailboat', ku: 'بەلەم', emoji: '⛵', category: 'objects' },
  { id: 'lighthouse', en: 'Lighthouse', ku: 'منارەی دەریایی', emoji: '🗼', category: 'objects' },
  { id: 'balloon', en: 'Balloon', ku: 'میزەڵدان', emoji: '🎈', category: 'objects' },
  { id: 'telescope', en: 'Telescope', ku: 'تەلەسکۆپ', emoji: '🔭', category: 'objects' },
  { id: 'key', en: 'Key', ku: 'کلیل', emoji: '🔑', category: 'objects' },
  { id: 'lamp', en: 'Lamp', ku: 'چرا', emoji: '💡', category: 'objects' },
  { id: 'robot', en: 'Robot', ku: 'ڕۆبۆت', emoji: '🤖', category: 'objects' },
  { id: 'glasses', en: 'Sunglasses', ku: 'چاویلکە', emoji: '🕶️', category: 'objects' },
  // Nature
  { id: 'mountain', en: 'Mountain', ku: 'چیا', emoji: '⛰️', category: 'nature' },
  { id: 'volcano', en: 'Volcano', ku: 'گڕکان', emoji: '🌋', category: 'nature' },
  { id: 'rainbow', en: 'Rainbow', ku: 'پەلکەزێڕینە', emoji: '🌈', category: 'nature' },
  { id: 'cactus', en: 'Cactus', ku: 'کاکتوس', emoji: '🌵', category: 'nature' },
  { id: 'palmtree', en: 'Palm Tree', ku: 'دارخورما', emoji: '🌴', category: 'nature' },
  { id: 'sunflower', en: 'Sunflower', ku: 'گوڵەبەڕۆژە', emoji: '🌻', category: 'nature' },
  { id: 'tornado', en: 'Tornado', ku: 'گەردەلوول', emoji: '🌪️', category: 'nature' },
  { id: 'snowflake', en: 'Snowflake', ku: 'دەنکەبەفر', emoji: '❄️', category: 'nature' },
  { id: 'campfire', en: 'Campfire', ku: 'ئاگری کەمپ', emoji: '🔥', category: 'nature' },
  { id: 'moon', en: 'Crescent Moon', ku: 'مانگی هیلال', emoji: '🌙', category: 'nature' },
  { id: 'island', en: 'Island', ku: 'دوورگە', emoji: '🏝️', category: 'nature' },
  { id: 'mushroom', en: 'Mushroom', ku: 'قارچک', emoji: '🍄', category: 'nature' },
  { id: 'raincloud', en: 'Rain Cloud', ku: 'هەور و باران', emoji: '🌧️', category: 'nature' },
  { id: 'sunset', en: 'Sunset', ku: 'خۆرئاوابوون', emoji: '🌅', category: 'nature' },
];

const ALIAS_ADJ = ['Bright', 'Bold', 'Swift', 'Wobbly', 'Grand', 'Keen', 'Wild', 'Cool'];
const ALIAS_NOUN = ['Brush', 'Artist', 'Painter', 'Sketch', 'Master', 'Dabber', 'Star', 'Hero'];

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

function sanitizeText(raw, maxLen) {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001f\u007f<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function sanitizeName(raw) {
  return sanitizeText(raw, MAX_NAME_LEN) || randomAlias();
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

function pickWord(category, customWord, lastWordId) {
  const custom = sanitizeText(customWord, MAX_CUSTOM_WORD_LEN);
  if (custom) {
    return {
      id: `custom:${custom.toLowerCase()}`,
      en: custom,
      ku: custom,
      emoji: '✏️',
      category: 'custom',
    };
  }
  const pool =
    category && category !== 'all'
      ? WORDS.filter((w) => w.category === category)
      : WORDS;
  const candidates = pool.length > 1 ? pool.filter((w) => w.id !== lastWordId) : pool;
  const list = candidates.length > 0 ? candidates : WORDS;
  return list[Math.floor(Math.random() * list.length)];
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
  if (room.voteTimer) {
    clearTimeout(room.voteTimer);
    room.voteTimer = null;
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
    word: room.activeWord,
    startsAt: room.startsAt,
    endsAt: room.endsAt,
    votingEndsAt: room.votingEndsAt,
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

function broadcastVoteProgress(room) {
  let submittedCount = 0;
  for (const p of room.players.values()) {
    if (p.votesDone) submittedCount++;
  }
  broadcast(room, {
    type: 'vote_progress',
    submittedCount,
    totalCount: room.players.size,
  });
}

function finalizeWordResults(room) {
  if (room.state === 'results' || room.state === 'lobby') return;
  clearRoomTimers(room);
  room.state = 'results';
  room.lastActivity = Date.now();

  const stats = new Map();
  for (const p of room.players.values()) {
    stats.set(p.id, { totalStars: 0, voteCount: 0, fiveStarCount: 0 });
  }

  for (const voter of room.players.values()) {
    for (const [targetId, stars] of voter.votes.entries()) {
      if (targetId === voter.id) continue;
      const s = stats.get(targetId);
      if (!s) continue;
      s.totalStars += stars;
      s.voteCount += 1;
      if (stars === 5) s.fiveStarCount += 1;
    }
  }

  const singleSolo = room.players.size === 1;
  const rows = Array.from(room.players.values()).map((p) => {
    const s = stats.get(p.id) || { totalStars: 0, voteCount: 0, fiveStarCount: 0 };
    const points = singleSolo ? Math.round(p.score) : s.totalStars * 10;
    const avgStars = s.voteCount > 0 ? Math.round((s.totalStars / s.voteCount) * 10) / 10 : 0;
    return {
      id: p.id,
      name: p.name,
      points,
      avgStars,
      voteCount: s.voteCount,
      fiveStarCount: s.fiveStarCount,
      snapshot: p.snapshot,
    };
  });

  rows.sort(
    (a, b) =>
      b.points - a.points ||
      b.fiveStarCount - a.fiveStarCount ||
      b.avgStars - a.avgStars ||
      a.name.localeCompare(b.name)
  );

  let currentRank = 1;
  const rankings = rows.map((row, idx) => {
    if (idx > 0 && row.points < rows[idx - 1].points) {
      currentRank = idx + 1;
    }
    return {
      id: row.id,
      name: row.name,
      points: row.points,
      avgStars: row.avgStars,
      voteCount: row.voteCount,
      snapshot: row.snapshot,
      rank: currentRank,
    };
  });

  broadcast(room, {
    type: 'results',
    gameMode: 'word',
    word: room.activeWord,
    settings: {
      duration: room.roundDuration,
      tinyBrush: room.roundTinyBrush,
      pointillism: room.roundPointillism,
    },
    rankings,
  });

  broadcast(room, serializeRoomState(room));
}

function startVotingOrFinalize(room) {
  if (room.state !== 'collecting') return;
  clearRoomTimers(room);

  if (room.roundGameMode === 'word') {
    if (room.players.size <= 1) {
      finalizeWordResults(room);
      return;
    }
    room.state = 'voting';
    room.lastActivity = Date.now();
    room.votingEndsAt = Date.now() + VOTING_DURATION_MS;

    const entries = [];
    for (const p of room.players.values()) {
      p.votes = new Map();
      p.votesDone = false;
      entries.push({
        id: p.id,
        name: p.name,
        snapshot: p.snapshot,
      });
    }

    broadcast(room, {
      type: 'voting_start',
      word: room.activeWord,
      duration: Math.round(VOTING_DURATION_MS / 1000),
      endsAt: room.votingEndsAt,
      serverNow: Date.now(),
      entries,
    });
    broadcastVoteProgress(room);

    room.voteTimer = setTimeout(() => {
      room.voteTimer = null;
      if (rooms.has(room.code) && room.state === 'voting') {
        finalizeWordResults(room);
      }
    }, VOTING_DURATION_MS);
    return;
  }

  finalizeForgeryRound(room);
}

function finalizeForgeryRound(room) {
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
    gameMode: 'forgery',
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
    for (const p of room.players.values()) {
      if (p.votes) p.votes.delete(playerId);
    }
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
          startVotingOrFinalize(room);
        }
      } else if (room.state === 'voting') {
        const allVoted = Array.from(room.players.values()).every((p) => p.votesDone);
        if (room.players.size <= 1 || allVoted) {
          finalizeWordResults(room);
        } else {
          broadcastVoteProgress(room);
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
      gameMode: 'forgery',
      paintingId: 0,
      wordCategory: 'all',
      customWord: '',
      duration: 60,
      tinyBrush: false,
      pointillism: false,
    },
    roundGameMode: 'forgery',
    activePaintingId: 0,
    activeWord: null,
    lastWordId: null,
    roundDuration: 60,
    roundTinyBrush: false,
    roundPointillism: false,
    startsAt: 0,
    endsAt: 0,
    votingEndsAt: 0,
    players: new Map(),
    startTimer: null,
    scoreInterval: null,
    endTimer: null,
    collectTimer: null,
    voteTimer: null,
    lastActivity: Date.now(),
  };

  room.players.set(playerId, {
    id: playerId,
    name,
    ws,
    score: 0,
    snapshot: null,
    submitted: false,
    votes: new Map(),
    votesDone: false,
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
    votes: new Map(),
    votesDone: false,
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

function handleSetName(ws, msg) {
  const ctx = getAuthorizedRoom(ws);
  if (!ctx) return;
  const { room, player } = ctx;
  if (room.state !== 'lobby' && room.state !== 'results') return;

  player.name = sanitizeName(msg.name);
  room.lastActivity = Date.now();
  broadcast(room, serializeRoomState(room));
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

  if (ALLOWED_GAME_MODES.has(msg.gameMode)) {
    room.settings.gameMode = msg.gameMode;
  }

  if (msg.paintingId === 'random') {
    room.settings.paintingId = 'random';
  } else if (Number.isInteger(msg.paintingId) && msg.paintingId >= 0 && msg.paintingId < PAINTING_COUNT) {
    room.settings.paintingId = msg.paintingId;
  }

  if (WORD_CATEGORIES.has(msg.wordCategory)) {
    room.settings.wordCategory = msg.wordCategory;
  }
  if (typeof msg.customWord === 'string') {
    room.settings.customWord = sanitizeText(msg.customWord, MAX_CUSTOM_WORD_LEN);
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

  room.roundGameMode = room.settings.gameMode === 'word' ? 'word' : 'forgery';
  room.roundDuration = room.settings.duration;
  room.roundTinyBrush = room.settings.tinyBrush;
  room.roundPointillism = room.settings.pointillism;

  if (room.roundGameMode === 'word') {
    const word = pickWord(room.settings.wordCategory, room.settings.customWord, room.lastWordId);
    room.activeWord = word;
    room.lastWordId = word.id;
  } else {
    room.activeWord = null;
    room.activePaintingId =
      room.settings.paintingId === 'random'
        ? Math.floor(Math.random() * PAINTING_COUNT)
        : room.settings.paintingId;
  }

  for (const p of room.players.values()) {
    p.score = 0;
    p.snapshot = null;
    p.submitted = false;
    p.votes = new Map();
    p.votesDone = false;
  }

  const now = Date.now();
  room.state = 'countdown';
  room.startsAt = now + START_DELAY_MS;
  room.endsAt = room.startsAt + room.roundDuration * 1000;
  room.votingEndsAt = 0;
  room.lastActivity = now;

  broadcast(room, {
    type: 'round_start',
    gameMode: room.roundGameMode,
    paintingId: room.activePaintingId,
    word: room.activeWord,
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
    if (room.roundGameMode === 'forgery') {
      broadcastScores(room);
      room.scoreInterval = setInterval(() => {
        if (!rooms.has(room.code) || room.state !== 'playing') {
          clearInterval(room.scoreInterval);
          room.scoreInterval = null;
          return;
        }
        broadcastScores(room);
      }, 1000);
    }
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
      startVotingOrFinalize(room);
      return;
    }

    room.collectTimer = setTimeout(() => {
      room.collectTimer = null;
      if (rooms.has(room.code)) {
        startVotingOrFinalize(room);
      }
    }, COLLECT_TIMEOUT_MS);
  }, START_DELAY_MS + room.roundDuration * 1000);
}

function handleScore(ws, msg) {
  const ctx = getAuthorizedRoom(ws);
  if (!ctx) return;
  const { room, player } = ctx;
  if (room.state !== 'playing' || room.roundGameMode !== 'forgery') return;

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
      startVotingOrFinalize(room);
    }
  }
}

function recordVote(room, voter, targetId, rawStars) {
  if (typeof targetId !== 'string' || !room.players.has(targetId)) {
    return { ok: false, message: 'Invalid vote target.' };
  }
  if (targetId === voter.id) {
    return { ok: false, message: 'You cannot vote for your own drawing.' };
  }
  const stars = Number(rawStars);
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    return { ok: false, message: 'Vote must be 1 to 5 stars.' };
  }
  voter.votes.set(targetId, stars);
  return { ok: true };
}

function handleCastVote(ws, msg) {
  const ctx = getAuthorizedRoom(ws);
  if (!ctx) return;
  const { room, player } = ctx;
  if (room.state !== 'voting') {
    sendJson(ws, { type: 'error', message: 'Voting is not currently open.' });
    return;
  }

  const res = recordVote(room, player, msg.targetId, msg.stars);
  if (!res.ok) {
    sendJson(ws, { type: 'error', message: res.message });
    return;
  }
  room.lastActivity = Date.now();
}

function handleSubmitVotes(ws, msg) {
  const ctx = getAuthorizedRoom(ws);
  if (!ctx) return;
  const { room, player } = ctx;
  if (room.state !== 'voting') {
    sendJson(ws, { type: 'error', message: 'Voting is not currently open.' });
    return;
  }

  if (msg.votes && typeof msg.votes === 'object' && !Array.isArray(msg.votes)) {
    for (const [targetId, stars] of Object.entries(msg.votes)) {
      const res = recordVote(room, player, targetId, stars);
      if (!res.ok) {
        sendJson(ws, { type: 'error', message: res.message });
        return;
      }
    }
  }

  player.votesDone = true;
  room.lastActivity = Date.now();
  broadcastVoteProgress(room);

  const allVoted = Array.from(room.players.values()).every((p) => p.votesDone);
  if (allVoted) {
    finalizeWordResults(room);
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
    p.votes = new Map();
    p.votesDone = false;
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
      app: 'SharaArt',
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
      case 'set_name':
        handleSetName(ws, msg);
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
      case 'cast_vote':
        handleCastVote(ws, msg);
        break;
      case 'submit_votes':
        handleSubmitVotes(ws, msg);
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
  console.log(`SharaArt (شەڕە ئاڕت) server listening on http://${HOST}:${PORT}`);
});

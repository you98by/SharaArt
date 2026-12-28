'use strict';

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const net = require('net');
const dns = require('dns').promises;
const crypto = require('crypto');
const { WebSocketServer, WebSocket } = require('ws');

const PORT = parseInt(process.env.PORT || '3000', 10);
const HOST = process.env.HOST || '0.0.0.0';

const PUBLIC_DIR = path.join(__dirname, 'public');
const PAINTINGS_DIR = path.join(PUBLIC_DIR, 'paintings');
const STATIC_FILES = new Map([
  ['/', { file: 'index.html', type: 'text/html; charset=utf-8' }],
  ['/index.html', { file: 'index.html', type: 'text/html; charset=utf-8' }],
  ['/style.css', { file: 'style.css', type: 'text/css; charset=utf-8' }],
  ['/paintings.js', { file: 'paintings.js', type: 'application/javascript; charset=utf-8' }],
  ['/grader.js', { file: 'grader.js', type: 'application/javascript; charset=utf-8' }],
  ['/brushes.js', { file: 'brushes.js', type: 'application/javascript; charset=utf-8' }],
  ['/game.js', { file: 'game.js', type: 'application/javascript; charset=utf-8' }],
]);
const PAINTING_PNG_RE = /^\/paintings\/(\d{2})\.png$/;

const MAX_ROOMS = 500;
const MAX_PLAYERS_PARTY = 8;
const MAX_PLAYERS_DUEL = 2;
const MAX_NAME_LEN = 18;
const MAX_CUSTOM_WORD_LEN = 28;
const MAX_CUSTOM_LABEL_LEN = 36;
const MAX_SNAPSHOT_LEN = 75000;
const MAX_LIVE_FRAME_LEN = 28000;
const LIVE_FRAME_MIN_MS = 240;
const MAX_FETCH_BYTES = 4 * 1024 * 1024;
const FETCH_TIMEOUT_MS = 5000;
const SNAPSHOT_RE = /^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/;
const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const ALLOWED_DURATIONS = new Set([45, 60, 90, 180]);
const ALLOWED_GAME_MODES = new Set(['forgery', 'word', 'custom']);
const ALLOWED_STYLES = new Set(['oil', 'watercolor', 'acrylic', 'chalk', 'random']);
const CONCRETE_STYLES = ['oil', 'watercolor', 'acrylic', 'chalk'];
const WORD_CATEGORIES = new Set(['all', 'animals', 'food', 'objects', 'nature', 'fantasy', 'culture', 'funny']);
const START_DELAY_MS = 3000;
const COLLECT_TIMEOUT_MS = 2500;
const VOTING_DURATION_MS = 25000;
const HEARTBEAT_MS = 25000;
const SWEEP_MS = 60000;
const STALE_ROOM_MS = 2 * 60 * 60 * 1000;
const PAINTING_COUNT = 30;

const WORDS = [
  // Animals (26)
  { id: 'duck', en: 'Duck', ku: 'مراوی', emoji: '🦆', category: 'animals' },
  { id: 'cat', en: 'Cat', ku: 'پشیلە', emoji: '🐱', category: 'animals' },
  { id: 'dog', en: 'Dog', ku: 'سەگ', emoji: '🐶', category: 'animals' },
  { id: 'lion', en: 'Lion', ku: 'شێر', emoji: '🦁', category: 'animals' },
  { id: 'elephant', en: 'Elephant', ku: 'فیل', emoji: '🐘', category: 'animals' },
  { id: 'penguin', en: 'Penguin', ku: 'پەنگوین', emoji: '🐧', category: 'animals' },
  { id: 'octopus', en: 'Octopus', ku: 'هەشتپێ', emoji: '🐙', category: 'animals' },
  { id: 'owl', en: 'Owl', ku: 'کوندەپەپوو', emoji: '🦉', category: 'animals' },
  { id: 'butterfly', en: 'Butterfly', ku: 'پەپوولە', emoji: '🦋', category: 'animals' },
  { id: 'turtle', en: 'Turtle', ku: 'کیسەڵ', emoji: '🐢', category: 'animals' },
  { id: 'frog', en: 'Frog', ku: 'بۆق', emoji: '🐸', category: 'animals' },
  { id: 'shark', en: 'Shark', ku: 'قرش', emoji: '🦈', category: 'animals' },
  { id: 'flamingo', en: 'Flamingo', ku: 'فلامینگۆ', emoji: '🦩', category: 'animals' },
  { id: 'bee', en: 'Bee', ku: 'هەنگ', emoji: '🐝', category: 'animals' },
  { id: 'fox', en: 'Fox', ku: 'ڕێوی', emoji: '🦊', category: 'animals' },
  { id: 'rabbit', en: 'Rabbit', ku: 'کەروێشک', emoji: '🐰', category: 'animals' },
  { id: 'whale', en: 'Whale', ku: 'نەهەنگ', emoji: '🐋', category: 'animals' },
  { id: 'horse', en: 'Horse', ku: 'ئەسپ', emoji: '🐴', category: 'animals' },
  { id: 'giraffe', en: 'Giraffe', ku: 'زەرافە', emoji: '🦒', category: 'animals' },
  { id: 'dolphin', en: 'Dolphin', ku: 'دۆلفین', emoji: '🐬', category: 'animals' },
  { id: 'panda', en: 'Panda', ku: 'پاندا', emoji: '🐼', category: 'animals' },
  { id: 'koala', en: 'Koala', ku: 'کۆوالا', emoji: '🐨', category: 'animals' },
  { id: 'hedgehog', en: 'Hedgehog', ku: 'ژیشک', emoji: '🦔', category: 'animals' },
  { id: 'crab', en: 'Crab', ku: 'قرژاڵ', emoji: '🦀', category: 'animals' },
  { id: 'camel', en: 'Camel', ku: 'وشتر', emoji: '🐪', category: 'animals' },
  { id: 'kangaroo', en: 'Kangaroo', ku: 'کەنگەر', emoji: '🦘', category: 'animals' },
  // Food (24)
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
  { id: 'taco', en: 'Taco', ku: 'تاکۆ', emoji: '🌮', category: 'food' },
  { id: 'sushi', en: 'Sushi', ku: 'سوشی', emoji: '🍣', category: 'food' },
  { id: 'avocado', en: 'Avocado', ku: 'ئەڤۆکادۆ', emoji: '🥑', category: 'food' },
  { id: 'cherries', en: 'Cherries', ku: 'گێلاس', emoji: '🍒', category: 'food' },
  { id: 'friedegg', en: 'Fried Egg', ku: 'هێلکەی سوورکراوە', emoji: '🍳', category: 'food' },
  { id: 'pineapple', en: 'Pineapple', ku: 'ئەنەناس', emoji: '🍍', category: 'food' },
  { id: 'pretzel', en: 'Pretzel', ku: 'پرێتزڵ', emoji: '🥨', category: 'food' },
  { id: 'pancakes', en: 'Pancakes', ku: 'پانکەیک', emoji: '🥞', category: 'food' },
  // Objects (24)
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
  { id: 'skateboard', en: 'Skateboard', ku: 'سکەیتبۆرد', emoji: '🛹', category: 'objects' },
  { id: 'chest', en: 'Treasure Chest', ku: 'سندوقی گەنجینە', emoji: '🧰', category: 'objects' },
  { id: 'anchor', en: 'Anchor', ku: 'لەنگەر', emoji: '⚓', category: 'objects' },
  { id: 'hotair', en: 'Hot Air Balloon', ku: 'باڵۆنی گەرم', emoji: '🎈', category: 'objects' },
  { id: 'headphones', en: 'Headphones', ku: 'گوێچکەگر', emoji: '🎧', category: 'objects' },
  { id: 'drum', en: 'Drum', ku: 'دەهۆڵ', emoji: '🥁', category: 'objects' },
  { id: 'hourglass', en: 'Hourglass', ku: 'کاتژمێری خۆڵی', emoji: '⏳', category: 'objects' },
  { id: 'compass', en: 'Compass', ku: 'قیبلەنوما', emoji: '🧭', category: 'objects' },
  // Nature (22)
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
  { id: 'waterfall', en: 'Waterfall', ku: 'تاڤگە', emoji: '💧', category: 'nature' },
  { id: 'lightning', en: 'Lightning', ku: 'بروسکە', emoji: '⚡', category: 'nature' },
  { id: 'coral', en: 'Coral Reef', ku: 'مەرجانی دەریایی', emoji: '🪸', category: 'nature' },
  { id: 'pinetree', en: 'Pine Tree', ku: 'داری سنۆبەر', emoji: '🌲', category: 'nature' },
  { id: 'desert', en: 'Desert Dune', ku: 'تەپۆڵکەی بیابان', emoji: '🏜️', category: 'nature' },
  { id: 'starrysky', en: 'Starry Sky', ku: 'ئاسمانی پڕ ئەستێرە', emoji: '🌌', category: 'nature' },
  { id: 'rose', en: 'Red Rose', ku: 'گوڵی سوور', emoji: '🌹', category: 'nature' },
  { id: 'tulip', en: 'Tulip', ku: 'گوڵی لالە', emoji: '🌷', category: 'nature' },
  // Fantasy (20)
  { id: 'dragon', en: 'Dragon', ku: 'ئەژدیها', emoji: '🐉', category: 'fantasy' },
  { id: 'wizard', en: 'Wizard', ku: 'جادووگەر', emoji: '🧙', category: 'fantasy' },
  { id: 'pirate', en: 'Pirate', ku: 'دەریاچەگر', emoji: '🏴‍☠️', category: 'fantasy' },
  { id: 'astronaut', en: 'Astronaut', ku: 'فڕۆکەوانی بۆشایی', emoji: '👨‍🚀', category: 'fantasy' },
  { id: 'mermaid', en: 'Mermaid', ku: 'پەریی دەریا', emoji: '🧜', category: 'fantasy' },
  { id: 'ninja', en: 'Ninja', ku: 'نینجا', emoji: '🥷', category: 'fantasy' },
  { id: 'alien', en: 'Alien', ku: 'بوونەوەری بۆشایی', emoji: '👽', category: 'fantasy' },
  { id: 'ufo', en: 'UFO', ku: 'سەحنی فڕیو', emoji: '🛸', category: 'fantasy' },
  { id: 'unicorn', en: 'Unicorn', ku: 'یونیکۆرن', emoji: '🦄', category: 'fantasy' },
  { id: 'knight', en: 'Knight', ku: 'سوارچاک', emoji: '🛡️', category: 'fantasy' },
  { id: 'ghost', en: 'Ghost', ku: 'تارمایی', emoji: '👻', category: 'fantasy' },
  { id: 'vampire', en: 'Vampire', ku: 'خوێنمژ', emoji: '🧛', category: 'fantasy' },
  { id: 'superhero', en: 'Superhero', ku: 'سوپەرهیرۆ', emoji: '🦸', category: 'fantasy' },
  { id: 'genie', en: 'Genie Lamp', ku: 'چرای جنۆکە', emoji: '🧞', category: 'fantasy' },
  { id: 'phoenix', en: 'Phoenix', ku: 'سیمرغ', emoji: '🐦‍🔥', category: 'fantasy' },
  { id: 'map', en: 'Treasure Map', ku: 'نەخشەی گەنجینە', emoji: '🗺️', category: 'fantasy' },
  { id: 'potion', en: 'Magic Potion', ku: 'دەرمانی جادوویی', emoji: '🧪', category: 'fantasy' },
  { id: 'fairy', en: 'Fairy', ku: 'پەری', emoji: '🧚', category: 'fantasy' },
  { id: 'yeti', en: 'Yeti', ku: 'یێتی', emoji: '❄️', category: 'fantasy' },
  { id: 'werewolf', en: 'Werewolf', ku: 'گورگەپیاو', emoji: '🐺', category: 'fantasy' },
  // Culture (18)
  { id: 'citadel', en: 'Erbil Citadel', ku: 'قەڵای هەولێر', emoji: '🏰', category: 'culture' },
  { id: 'newroz', en: 'Newroz Fire', ku: 'ئاگری نەورۆز', emoji: '🔥', category: 'culture' },
  { id: 'dolma', en: 'Dolma', ku: 'دۆڵمە', emoji: '🍲', category: 'culture' },
  { id: 'baklava', en: 'Baklava', ku: 'پاقلاوە', emoji: '🍯', category: 'culture' },
  { id: 'samovar', en: 'Samovar', ku: 'سەماوەر', emoji: '🫖', category: 'culture' },
  { id: 'teaglass', en: 'Tea Glass', ku: 'پیاڵەی چا', emoji: '🍵', category: 'culture' },
  { id: 'daf', en: 'Daf Drum', ku: 'دەف', emoji: '🥁', category: 'culture' },
  { id: 'carpet', en: 'Kurdish Carpet', ku: 'فەرشی کوردی', emoji: '🧶', category: 'culture' },
  { id: 'stonebridge', en: 'Stone Bridge', ku: 'پردی بەردین', emoji: '🌉', category: 'culture' },
  { id: 'village', en: 'Mountain Village', ku: 'گوندی شاخاوی', emoji: '🏘️', category: 'culture' },
  { id: 'tandoor', en: 'Tandoor Bread', ku: 'نانی تەنوور', emoji: '🫓', category: 'culture' },
  { id: 'flag', en: 'Sun Flag', ku: 'ئاڵای کوردستان', emoji: '☀️', category: 'culture' },
  { id: 'figtree', en: 'Fig Tree', ku: 'داری هەنجیر', emoji: '🌳', category: 'culture' },
  { id: 'lantern', en: 'Lantern', ku: 'فانۆس', emoji: '🏮', category: 'culture' },
  { id: 'pyramid', en: 'Pyramid', ku: 'هەڕەم', emoji: '🔺', category: 'culture' },
  { id: 'eiffel', en: 'Eiffel Tower', ku: 'تاوەری ئیڤڵ', emoji: '🗼', category: 'culture' },
  { id: 'pagoda', en: 'Pagoda', ku: 'پەرستگای ژاپۆنی', emoji: '⛩️', category: 'culture' },
  { id: 'windmill', en: 'Windmill', ku: 'ئاشەبا', emoji: '🌬️', category: 'culture' },
  // Funny (20)
  { id: 'flyingpig', en: 'Flying Pig', ku: 'بەرازی باڵدار', emoji: '🐷', category: 'funny' },
  { id: 'dancingcactus', en: 'Dancing Cactus', ku: 'کاکتوسی سەماکار', emoji: '🌵', category: 'funny' },
  { id: 'angrycat', en: 'Angry Cat', ku: 'پشیلەی تووڕە', emoji: '😾', category: 'funny' },
  { id: 'sleepingdragon', en: 'Sleeping Dragon', ku: 'ئەژدیهای خەوتوو', emoji: '😴', category: 'funny' },
  { id: 'rubberduck', en: 'Rubber Duck', ku: 'مراوی لاستیکی', emoji: '🦆', category: 'funny' },
  { id: 'snailrace', en: 'Snail Racing', ku: 'پێشبڕکێی هێلکەشەیتانۆکە', emoji: '🐌', category: 'funny' },
  { id: 'cheesemoon', en: 'Cheese Moon', ku: 'مانگی پەنیر', emoji: '🧀', category: 'funny' },
  { id: 'catbox', en: 'Cat in a Box', ku: 'پشیلە لەناو سندوقدا', emoji: '📦', category: 'funny' },
  { id: 'pizzamonster', en: 'Pizza Monster', ku: 'دێوی پیتزا', emoji: '🍕', category: 'funny' },
  { id: 'dogskate', en: 'Dog on Skateboard', ku: 'سەگ لەسەر سکەیتبۆرد', emoji: '🐶', category: 'funny' },
  { id: 'fishsuit', en: 'Fish in a Suit', ku: 'ماسی بە قاتەوە', emoji: '🐟', category: 'funny' },
  { id: 'penguinchef', en: 'Penguin Chef', ku: 'پەنگوینی چێشتلێنەر', emoji: '👨‍🍳', category: 'funny' },
  { id: 'frogking', en: 'Frog King', ku: 'پاشای بۆق', emoji: '👑', category: 'funny' },
  { id: 'sadcloud', en: 'Sad Cloud', ku: 'هەوری دڵتەنگ', emoji: '🌧️', category: 'funny' },
  { id: 'dancingbanana', en: 'Dancing Banana', ku: 'مۆزی سەماکار', emoji: '🍌', category: 'funny' },
  { id: 'coolsun', en: 'Sun with Shades', ku: 'خۆری چاویلکەدار', emoji: '😎', category: 'funny' },
  { id: 'robotpizza', en: 'Robot Eating Pizza', ku: 'ڕۆبۆت پیتزا دەخوات', emoji: '🤖', category: 'funny' },
  { id: 'giantcrab', en: 'Giant Octopus Boat', ku: 'هەشتپێی زەبەلاح و بەلەم', emoji: '🐙', category: 'funny' },
  { id: 'sleepyowl', en: 'Sleepy Owl', ku: 'کوندەپەپووی خەواڵوو', emoji: '🦉', category: 'funny' },
  { id: 'turtlerocket', en: 'Rocket Turtle', ku: 'کیسەڵ بە مووشەکەوە', emoji: '🐢', category: 'funny' },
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
  return `${ALIAS_ADJ[Math.floor(Math.random() * ALIAS_ADJ.length)]}${ALIAS_NOUN[Math.floor(Math.random() * ALIAS_NOUN.length)]}`;
}

function sanitizeText(raw, maxLen) {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, maxLen);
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

function sanitizeMetrics(raw) {
  if (!raw || typeof raw !== 'object') return null;
  return {
    color: clampScore(raw.color),
    layout: clampScore(raw.layout),
    structure: clampScore(raw.structure),
    palette: clampScore(raw.palette),
  };
}

function pickWord(category, customWord, lastWordId) {
  const custom = sanitizeText(customWord, MAX_CUSTOM_WORD_LEN);
  if (custom) {
    return { id: `custom:${custom.toLowerCase()}`, en: custom, ku: custom, emoji: '✏️', category: 'custom' };
  }
  const pool = category && category !== 'all' ? WORDS.filter((w) => w.category === category) : WORDS;
  const candidates = pool.length > 1 ? pool.filter((w) => w.id !== lastWordId) : pool;
  const list = candidates.length > 0 ? candidates : WORDS;
  return list[Math.floor(Math.random() * list.length)];
}

// =========================================================================
// SSRF-Safe Internet Image Proxy
// =========================================================================
function isPrivateIp(ip) {
  const ver = net.isIP(ip);
  if (ver === 4) {
    const parts = ip.split('.').map(Number);
    if (parts[0] === 0 || parts[0] === 10 || parts[0] === 127) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127) return true;
    if (parts[0] >= 224) return true;
    return false;
  }
  if (ver === 6) {
    const low = ip.toLowerCase();
    if (low === '::' || low === '::1') return true;
    if (low.startsWith('fc') || low.startsWith('fd') || low.startsWith('fe80:')) return true;
    if (low.startsWith('::ffff:')) {
      return isPrivateIp(low.slice(7));
    }
    if (low.startsWith('ff')) return true;
    return false;
  }
  return true;
}

function hasValidImageMagic(buf) {
  if (!buf || buf.length < 12) return false;
  // PNG
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return true;
  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return true;
  // GIF
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46) return true;
  // WebP
  if (buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') return true;
  return false;
}

async function safeFetchImage(rawUrl, redirectsLeft = 2) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw Object.assign(new Error('Invalid URL.'), { status: 400 });
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw Object.assign(new Error('Only http/https image URLs are allowed.'), { status: 400 });
  }
  if (!parsed.hostname) {
    throw Object.assign(new Error('Missing hostname.'), { status: 400 });
  }
  if (net.isIP(parsed.hostname) && isPrivateIp(parsed.hostname)) {
    throw Object.assign(new Error('Blocked private IP address.'), { status: 403 });
  }

  let addrs;
  try {
    addrs = await dns.lookup(parsed.hostname, { all: true });
  } catch {
    throw Object.assign(new Error('Could not resolve host.'), { status: 400 });
  }
  if (!addrs.length || addrs.some((a) => isPrivateIp(a.address))) {
    throw Object.assign(new Error('Blocked private or internal network address.'), { status: 403 });
  }

  const chosenIp = addrs[0];
  const client = parsed.protocol === 'https:' ? https : http;

  return new Promise((resolve, reject) => {
    const req = client.request(
      {
        protocol: parsed.protocol,
        hostname: parsed.hostname,
        port: parsed.port || undefined,
        path: parsed.pathname + parsed.search,
        method: 'GET',
        timeout: FETCH_TIMEOUT_MS,
        headers: {
          'User-Agent': 'SharaArt/3.0 (Image Proxy)',
          Accept: 'image/png,image/jpeg,image/webp,image/gif,*/*;q=0.5',
        },
        lookup: (_host, opts, cb) => {
          if (opts && opts.all) cb(null, [chosenIp]);
          else cb(null, chosenIp.address, chosenIp.family);
        },
      },
      (upRes) => {
        const status = upRes.statusCode || 0;
        if (status >= 300 && status < 400 && upRes.headers.location) {
          upRes.resume();
          if (redirectsLeft <= 0) {
            reject(Object.assign(new Error('Too many redirects.'), { status: 400 }));
            return;
          }
          const nextUrl = new URL(upRes.headers.location, parsed).toString();
          safeFetchImage(nextUrl, redirectsLeft - 1).then(resolve, reject);
          return;
        }
        if (status !== 200) {
          upRes.resume();
          reject(Object.assign(new Error(`Upstream returned HTTP ${status}.`), { status: 502 }));
          return;
        }
        const ctype = String(upRes.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
        if (!ctype.startsWith('image/')) {
          upRes.resume();
          reject(Object.assign(new Error('URL did not return an image.'), { status: 400 }));
          return;
        }
        const chunks = [];
        let total = 0;
        upRes.on('data', (chunk) => {
          total += chunk.length;
          if (total > MAX_FETCH_BYTES) {
            req.destroy();
            reject(Object.assign(new Error('Image exceeds 4 MB limit.'), { status: 413 }));
            return;
          }
          chunks.push(chunk);
        });
        upRes.on('end', () => {
          const buf = Buffer.concat(chunks);
          if (!hasValidImageMagic(buf)) {
            reject(Object.assign(new Error('Unsupported or invalid image data.'), { status: 400 }));
            return;
          }
          resolve({ buffer: buf, contentType: ctype });
        });
        upRes.on('error', (err) => reject(Object.assign(err, { status: 502 })));
      }
    );
    req.on('timeout', () => {
      req.destroy();
      reject(Object.assign(new Error('Image download timed out.'), { status: 504 }));
    });
    req.on('error', (err) => reject(Object.assign(err, { status: 502 })));
    req.end();
  });
}

// =========================================================================
// WebSocket Helpers & Room Lifecycle
// =========================================================================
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
  for (const key of ['startTimer', 'endTimer', 'collectTimer', 'voteTimer']) {
    if (room[key]) {
      clearTimeout(room[key]);
      room[key] = null;
    }
  }
  if (room.scoreInterval) {
    clearInterval(room.scoreInterval);
    room.scoreInterval = null;
  }
}

function totalPlayersCount() {
  let count = 0;
  for (const room of rooms.values()) count += room.players.size;
  return count;
}

function roomMaxPlayers(room) {
  return room.settings.duelMode ? MAX_PLAYERS_DUEL : MAX_PLAYERS_PARTY;
}

function serializeRoomState(room) {
  const players = [];
  for (const p of room.players.values()) {
    players.push({ id: p.id, name: p.name, isHost: p.id === room.hostId, score: p.score });
  }
  return {
    type: 'room_state',
    code: room.code,
    state: room.state,
    hostId: room.hostId,
    maxPlayers: roomMaxPlayers(room),
    settings: { ...room.settings },
    customImage: room.customImage ? { label: room.customImage.label, dataUrl: room.customImage.dataUrl } : null,
    players,
    paintingId: room.activePaintingId,
    word: room.activeWord,
    brushStyle: room.activeBrushStyle,
    liveReveal: room.roundLiveReveal,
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
  broadcast(room, { type: 'vote_progress', submittedCount, totalCount: room.players.size });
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

  rows.sort((a, b) => b.points - a.points || b.fiveStarCount - a.fiveStarCount || b.avgStars - a.avgStars || a.name.localeCompare(b.name));

  let currentRank = 1;
  const rankings = rows.map((row, idx) => {
    if (idx > 0 && row.points < rows[idx - 1].points) currentRank = idx + 1;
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
    settings: { duration: room.roundDuration, tinyBrush: room.roundTinyBrush, pointillism: room.roundPointillism, liveReveal: room.roundLiveReveal },
    rankings,
  });
  broadcast(room, serializeRoomState(room));
}

function finalizeScoredRound(room) {
  if (room.state === 'results' || room.state === 'lobby') return;
  clearRoomTimers(room);
  room.state = 'results';
  room.lastActivity = Date.now();

  const sorted = Array.from(room.players.values()).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

  let currentRank = 1;
  const rankings = sorted.map((p, idx) => {
    if (idx > 0 && p.score < sorted[idx - 1].score) currentRank = idx + 1;
    return {
      id: p.id,
      name: p.name,
      score: p.score,
      metrics: p.metrics || null,
      snapshot: p.snapshot,
      rank: currentRank,
    };
  });

  const winnerMargin =
    rankings.length >= 2
      ? Math.round((rankings[0].score - rankings[1].score) * 10) / 10
      : 0;

  broadcast(room, {
    type: 'results',
    gameMode: room.roundGameMode,
    paintingId: room.activePaintingId,
    customImage: room.roundGameMode === 'custom' ? room.activeCustomImage : null,
    brushStyle: room.roundGameMode === 'custom' ? room.activeBrushStyle : null,
    winnerMargin,
    settings: {
      duration: room.roundDuration,
      tinyBrush: room.roundTinyBrush,
      pointillism: room.roundPointillism,
      liveReveal: room.roundLiveReveal,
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
      entries.push({ id: p.id, name: p.name, snapshot: p.snapshot });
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
      if (rooms.has(room.code) && room.state === 'voting') finalizeWordResults(room);
    }, VOTING_DURATION_MS);
    return;
  }

  finalizeScoredRound(room);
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
        room.hostId = room.players.values().next().value.id;
      }
      broadcast(room, serializeRoomState(room));

      if (room.state === 'collecting') {
        if (Array.from(room.players.values()).every((p) => p.submitted)) {
          startVotingOrFinalize(room);
        }
      } else if (room.state === 'voting') {
        const allVoted = Array.from(room.players.values()).every((p) => p.votesDone);
        if (room.players.size <= 1 || allVoted) finalizeWordResults(room);
        else broadcastVoteProgress(room);
      }
    }
  }

  if (notifySelf) sendJson(ws, { type: 'left_room' });
}

function getAuthorizedRoom(ws) {
  if (!ws.roomCode || !ws.playerId) return null;
  const room = rooms.get(ws.roomCode);
  if (!room) return null;
  const player = room.players.get(ws.playerId);
  if (!player) return null;
  return { room, player };
}

function handleCreateRoom(ws, msg) {
  leaveCurrentRoom(ws, false);
  if (rooms.size >= MAX_ROOMS) {
    sendJson(ws, { type: 'error', message: 'Server is at room capacity.' });
    return;
  }
  const code = randomCode();
  if (!code) {
    sendJson(ws, { type: 'error', message: 'Could not allocate room code.' });
    return;
  }

  const playerId = crypto.randomUUID();
  const room = {
    code,
    state: 'lobby',
    hostId: playerId,
    settings: {
      gameMode: 'forgery',
      duelMode: Boolean(msg.duelMode),
      liveReveal: msg.liveReveal !== false,
      paintingId: 0,
      wordCategory: 'all',
      customWord: '',
      brushStyle: 'oil',
      duration: 60,
      tinyBrush: false,
      pointillism: false,
    },
    customImage: null,
    roundGameMode: 'forgery',
    roundLiveReveal: true,
    activePaintingId: 0,
    activeWord: null,
    activeCustomImage: null,
    activeBrushStyle: 'oil',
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
    name: sanitizeName(msg.name),
    ws,
    score: 0,
    metrics: null,
    snapshot: null,
    submitted: false,
    votes: new Map(),
    votesDone: false,
    lastLiveFrameAt: 0,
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
  const maxPlayers = roomMaxPlayers(room);
  if (room.players.size >= maxPlayers) {
    sendJson(ws, {
      type: 'error',
      message: room.settings.duelMode
        ? `Room "${code}" is a 1v1 Duel (full: 2/2 players).`
        : `Room "${code}" is full (max ${maxPlayers} players).`,
    });
    return;
  }
  if (room.state !== 'lobby' && room.state !== 'results') {
    sendJson(ws, { type: 'error', message: `Room "${code}" is currently mid-round.` });
    return;
  }

  leaveCurrentRoom(ws, false);
  const playerId = crypto.randomUUID();

  room.players.set(playerId, {
    id: playerId,
    name: sanitizeName(msg.name),
    ws,
    score: 0,
    metrics: null,
    snapshot: null,
    submitted: false,
    votes: new Map(),
    votesDone: false,
    lastLiveFrameAt: 0,
  });
  room.lastActivity = Date.now();
  ws.roomCode = code;
  ws.playerId = playerId;

  sendJson(ws, { type: 'room_joined', code, playerId, isHost: false });
  broadcast(room, serializeRoomState(room));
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

function handleSetCustomImage(ws, msg) {
  const ctx = getAuthorizedRoom(ws);
  if (!ctx) return;
  const { room, player } = ctx;
  if (room.hostId !== player.id) {
    sendJson(ws, { type: 'error', message: 'Only the host can set the custom image.' });
    return;
  }
  if (room.state !== 'lobby' && room.state !== 'results') {
    sendJson(ws, { type: 'error', message: 'Cannot change image during a round.' });
    return;
  }
  if (typeof msg.dataUrl !== 'string' || msg.dataUrl.length > 70000 || !SNAPSHOT_RE.test(msg.dataUrl)) {
    sendJson(ws, { type: 'error', message: 'Invalid or oversized custom image.' });
    return;
  }
  const label = sanitizeText(msg.label, MAX_CUSTOM_LABEL_LEN) || 'Custom Image';
  room.customImage = { dataUrl: msg.dataUrl, label };
  room.lastActivity = Date.now();
  broadcast(room, { type: 'custom_image_updated', customImage: room.customImage });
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

  if (ALLOWED_GAME_MODES.has(msg.gameMode)) room.settings.gameMode = msg.gameMode;
  if (typeof msg.duelMode === 'boolean') room.settings.duelMode = msg.duelMode;
  if (typeof msg.liveReveal === 'boolean') room.settings.liveReveal = msg.liveReveal;
  if (ALLOWED_STYLES.has(msg.brushStyle)) room.settings.brushStyle = msg.brushStyle;

  if (msg.paintingId === 'random') {
    room.settings.paintingId = 'random';
  } else if (Number.isInteger(msg.paintingId) && msg.paintingId >= 0 && msg.paintingId < PAINTING_COUNT) {
    room.settings.paintingId = msg.paintingId;
  }
  if (WORD_CATEGORIES.has(msg.wordCategory)) room.settings.wordCategory = msg.wordCategory;
  if (typeof msg.customWord === 'string') room.settings.customWord = sanitizeText(msg.customWord, MAX_CUSTOM_WORD_LEN);
  if (ALLOWED_DURATIONS.has(msg.duration)) room.settings.duration = msg.duration;
  if (typeof msg.tinyBrush === 'boolean') room.settings.tinyBrush = msg.tinyBrush;
  if (typeof msg.pointillism === 'boolean') room.settings.pointillism = msg.pointillism;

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

  if (room.settings.gameMode === 'custom' && !room.customImage) {
    sendJson(ws, { type: 'error', message: 'Upload or load a reference image first.' });
    return;
  }

  clearRoomTimers(room);

  room.roundGameMode = room.settings.gameMode;
  room.roundDuration = room.settings.duration;
  room.roundTinyBrush = room.roundGameMode === 'custom' ? false : room.settings.tinyBrush;
  room.roundPointillism = room.roundGameMode === 'custom' ? false : room.settings.pointillism;
  room.roundLiveReveal = Boolean(room.settings.liveReveal);

  if (room.roundGameMode === 'word') {
    const word = pickWord(room.settings.wordCategory, room.settings.customWord, room.lastWordId);
    room.activeWord = word;
    room.lastWordId = word.id;
    room.activeCustomImage = null;
    room.activeBrushStyle = 'pixel';
  } else if (room.roundGameMode === 'custom') {
    room.activeWord = null;
    room.activeCustomImage = { ...room.customImage };
    room.activeBrushStyle =
      room.settings.brushStyle === 'random'
        ? CONCRETE_STYLES[Math.floor(Math.random() * CONCRETE_STYLES.length)]
        : room.settings.brushStyle;
  } else {
    room.activeWord = null;
    room.activeCustomImage = null;
    room.activeBrushStyle = 'pixel';
    room.activePaintingId =
      room.settings.paintingId === 'random'
        ? Math.floor(Math.random() * PAINTING_COUNT)
        : room.settings.paintingId;
  }

  for (const p of room.players.values()) {
    p.score = 0;
    p.metrics = null;
    p.snapshot = null;
    p.submitted = false;
    p.votes = new Map();
    p.votesDone = false;
    p.lastLiveFrameAt = 0;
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
    customImage: room.activeCustomImage,
    brushStyle: room.activeBrushStyle,
    liveReveal: room.roundLiveReveal,
    duelMode: Boolean(room.settings.duelMode),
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
    if (room.roundGameMode !== 'word') {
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

    if (Array.from(room.players.values()).every((p) => p.submitted)) {
      startVotingOrFinalize(room);
      return;
    }

    room.collectTimer = setTimeout(() => {
      room.collectTimer = null;
      if (rooms.has(room.code)) startVotingOrFinalize(room);
    }, COLLECT_TIMEOUT_MS);
  }, START_DELAY_MS + room.roundDuration * 1000);
}

function handleScore(ws, msg) {
  const ctx = getAuthorizedRoom(ws);
  if (!ctx) return;
  const { room, player } = ctx;
  if (room.state !== 'playing' || room.roundGameMode === 'word') return;
  player.score = clampScore(msg.score);
  room.lastActivity = Date.now();
}

function handleLiveFrame(ws, msg) {
  const ctx = getAuthorizedRoom(ws);
  if (!ctx) return;
  const { room, player } = ctx;
  if (room.state !== 'playing' || !room.roundLiveReveal) return;

  const now = Date.now();
  if (now - player.lastLiveFrameAt < LIVE_FRAME_MIN_MS) return;
  if (typeof msg.frame !== 'string' || msg.frame.length > MAX_LIVE_FRAME_LEN || !SNAPSHOT_RE.test(msg.frame)) {
    return;
  }

  player.lastLiveFrameAt = now;
  const relay = JSON.stringify({
    type: 'opponent_frame',
    playerId: player.id,
    name: player.name,
    score: player.score,
    frame: msg.frame,
  });

  for (const other of room.players.values()) {
    if (other.id !== player.id && other.ws.readyState === WebSocket.OPEN) {
      other.ws.send(relay);
    }
  }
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
    if (typeof msg.snapshot !== 'string' || msg.snapshot.length > MAX_SNAPSHOT_LEN || !SNAPSHOT_RE.test(msg.snapshot)) {
      sendJson(ws, { type: 'error', message: 'Invalid or oversized canvas snapshot.' });
      return;
    }
    validatedSnapshot = msg.snapshot;
  }

  player.score = clampScore(msg.score);
  player.metrics = sanitizeMetrics(msg.metrics);
  player.snapshot = validatedSnapshot;
  player.submitted = true;
  room.lastActivity = Date.now();

  if (room.state === 'collecting' && Array.from(room.players.values()).every((p) => p.submitted)) {
    startVotingOrFinalize(room);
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
  if (Array.from(room.players.values()).every((p) => p.votesDone)) {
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
    p.metrics = null;
    p.snapshot = null;
    p.submitted = false;
    p.votes = new Map();
    p.votesDone = false;
  }
  broadcast(room, serializeRoomState(room));
}

// =========================================================================
// HTTP Server
// =========================================================================
const server = http.createServer(async (req, res) => {
  let urlObj;
  try {
    urlObj = new URL(req.url || '/', 'http://localhost');
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }
  const pathname = urlObj.pathname;

  if (req.method === 'GET' && pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify({
      ok: true,
      app: 'SharaArt',
      paintings: PAINTING_COUNT,
      words: WORDS.length,
      rooms: rooms.size,
      players: totalPlayersCount(),
      uptime: Math.floor((Date.now() - startedAt) / 1000),
    }));
    return;
  }

  if (req.method === 'GET' && pathname === '/favicon.ico') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === 'GET' && (pathname === '/api/fetch-image' || pathname.endsWith('/api/fetch-image'))) {
    const rawTarget = urlObj.searchParams.get('url') || '';
    try {
      const { buffer, contentType } = await safeFetchImage(rawTarget);
      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      });
      res.end(buffer);
    } catch (err) {
      res.writeHead(err.status || 400, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: err.message || 'Could not fetch image.' }));
    }
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Method Not Allowed');
    return;
  }

  // Real quantized paintings (/paintings/00.png .. 29.png)
  const pMatch = PAINTING_PNG_RE.exec(pathname);
  if (pMatch) {
    const idNum = parseInt(pMatch[1], 10);
    if (idNum >= 0 && idNum < PAINTING_COUNT) {
      const imgPath = path.resolve(PAINTINGS_DIR, `${pMatch[1]}.png`);
      if (imgPath.startsWith(PAINTINGS_DIR + path.sep)) {
        fs.readFile(imgPath, (err, data) => {
          if (err) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('Not Found');
            return;
          }
          res.writeHead(200, {
            'Content-Type': 'image/png',
            'Cache-Control': 'public, max-age=86400',
            'X-Content-Type-Options': 'nosniff',
          });
          if (req.method === 'HEAD') res.end();
          else res.end(data);
        });
        return;
      }
    }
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
    if (req.method === 'HEAD') res.end();
    else res.end(data);
  });
});

const wss = new WebSocketServer({ noServer: true, maxPayload: 96 * 1024 });

server.on('upgrade', (req, socket, head) => {
  let pathname = '/';
  try {
    pathname = new URL(req.url || '/', 'http://localhost').pathname;
  } catch {
    socket.destroy();
    return;
  }
  if (pathname === '/' || pathname === '/ws' || pathname.endsWith('/ws')) {
    wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws, req));
  } else {
    socket.write('HTTP/1.1 404 Not Found\r\n\r\n');
    socket.destroy();
  }
});

wss.on('connection', (ws) => {
  ws.isAlive = true;
  ws.roomCode = null;
  ws.playerId = null;
  ws.on('pong', () => { ws.isAlive = true; });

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
      case 'create_room': handleCreateRoom(ws, msg); break;
      case 'join_room': handleJoinRoom(ws, msg); break;
      case 'set_name': handleSetName(ws, msg); break;
      case 'set_custom_image': handleSetCustomImage(ws, msg); break;
      case 'update_settings': handleUpdateSettings(ws, msg); break;
      case 'start_game': handleStartGame(ws); break;
      case 'score': handleScore(ws, msg); break;
      case 'live_frame': handleLiveFrame(ws, msg); break;
      case 'submit': handleSubmit(ws, msg); break;
      case 'cast_vote': handleCastVote(ws, msg); break;
      case 'submit_votes': handleSubmitVotes(ws, msg); break;
      case 'return_lobby': handleReturnLobby(ws); break;
      case 'leave_room': leaveCurrentRoom(ws, true); break;
      default: break;
    }
  });

  ws.on('close', () => leaveCurrentRoom(ws, false));
  ws.on('error', () => leaveCurrentRoom(ws, false));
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
  for (const room of rooms.values()) clearRoomTimers(room);
  wss.close(() => server.close(() => process.exit(0)));
  setTimeout(() => process.exit(0), 3000).unref();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

server.listen(PORT, HOST, () => {
  console.log(`SharaArt (شەڕە ئاڕت) v3 server listening on http://${HOST}:${PORT} (${PAINTING_COUNT} paintings, ${WORDS.length} words)`);
});

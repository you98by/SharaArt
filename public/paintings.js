(() => {
  'use strict';

  const SIZE = 160;

  const FREE_PALETTE = [
    '#1b1b20',
    '#faf8f2',
    '#d9322a',
    '#f28729',
    '#f5cb2f',
    '#3ea647',
    '#3ba7e0',
    '#2752b5',
    '#8a48c7',
    '#8a522a',
  ];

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

  // Deterministic PRNG so masterpieces always render identically
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hexToRgb(hex) {
    const v = parseInt(hex.slice(1), 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  // Painterly primitives
  function fillCircle(ctx, cx, cy, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function fillEllipse(ctx, cx, cy, rx, ry, rot, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2);
    ctx.fill();
  }

  function strokeArcBand(ctx, cx, cy, r, start, end, width, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, r, start, end);
    ctx.stroke();
  }

  function impastoDabs(ctx, rng, x0, y0, w, h, count, len, thick, colors, angleFn) {
    ctx.lineCap = 'round';
    ctx.lineWidth = thick;
    for (let i = 0; i < count; i++) {
      const x = x0 + rng() * w;
      const y = y0 + rng() * h;
      const ang = angleFn ? angleFn(x, y, rng) : (rng() - 0.5) * 0.25;
      const l = len * (0.65 + rng() * 0.7);
      ctx.strokeStyle = colors[Math.floor(rng() * colors.length)];
      ctx.beginPath();
      ctx.moveTo(x - Math.cos(ang) * l * 0.5, y - Math.sin(ang) * l * 0.5);
      ctx.lineTo(x + Math.cos(ang) * l * 0.5, y + Math.sin(ang) * l * 0.5);
      ctx.stroke();
    }
  }

  function dashedRing(ctx, cx, cy, r, segments, gapRatio, width, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    const step = (Math.PI * 2) / segments;
    for (let i = 0; i < segments; i++) {
      const a0 = i * step;
      const a1 = a0 + step * (1 - gapRatio);
      ctx.beginPath();
      ctx.arc(cx, cy, r, a0, a1);
      ctx.stroke();
    }
  }

  function drawSwirl(ctx, cx, cy, rStart, rEnd, turns, width, color, phase = 0) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const r = rStart + (rEnd - rStart) * t;
      const a = phase + t * turns * Math.PI * 2;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  function stippleArea(ctx, rng, x, y, w, h, count, size, colors) {
    for (let i = 0; i < count; i++) {
      ctx.fillStyle = colors[Math.floor(rng() * colors.length)];
      ctx.fillRect(
        Math.floor(x + rng() * w),
        Math.floor(y + rng() * h),
        size,
        size
      );
    }
  }

  // =========================================================================
  // 16 Realistic Painterly Procedural Masterpieces (160x160, 5-6 exact colors)
  // =========================================================================
  const PAINTINGS = [
    {
      id: 0,
      title: 'The Starry Night',
      titleKu: 'شەوی ئەستێرەدار',
      artist: 'Van Gogh',
      artistKu: 'ڤان گۆگ',
      difficulty: 2,
      palette: ['#0f1c3d', '#245299', '#6da1d9', '#f5cb42', '#0b1416', '#8d6e3f'],
      draw(ctx, rng) {
        const [navy, cobalt, ice, gold, dark, ochre] = this.palette;
        ctx.fillStyle = navy;
        ctx.fillRect(0, 0, SIZE, SIZE);

        // Directional impasto wind currents across night sky
        impastoDabs(ctx, rng, 0, 0, SIZE, 112, 220, 12, 2.6, [navy, cobalt, cobalt, ice], (x, y) => {
          const dx = x - 62;
          const dy = y - 54;
          const d = Math.hypot(dx, dy);
          if (d < 34) return Math.atan2(dy, dx) + Math.PI * 0.52;
          return Math.sin(x * 0.045) * 0.35 - 0.1;
        });

        // Iconic central twin sky eddies
        drawSwirl(ctx, 56, 56, 32, 8, 1.8, 5, cobalt, 2.6);
        drawSwirl(ctx, 56, 56, 26, 6, 1.65, 3, ice, 2.75);
        drawSwirl(ctx, 88, 62, 24, 5, 1.35, 4.5, cobalt, 0.2);
        drawSwirl(ctx, 88, 62, 18, 4, 1.2, 2.5, ice, 0.45);
        strokeArcBand(ctx, 22, 42, 26, -0.5, 0.65, 4, ice);
        strokeArcBand(ctx, 114, 92, 34, 3.1, 4.7, 4, cobalt);
        strokeArcBand(ctx, 112, 95, 24, 3.1, 4.6, 2.8, ice);

        // Radiant halos & golden stars
        const stars = [
          [24, 22, 4.5, 11],
          [54, 20, 4, 10],
          [82, 28, 3.5, 9],
          [104, 18, 3, 7],
          [70, 56, 3, 7],
          [44, 80, 3.2, 8],
          [108, 50, 2.8, 7],
          [18, 52, 2.5, 6],
        ];
        for (const [sx, sy, sr, hr] of stars) {
          dashedRing(ctx, sx, sy, hr, 7, 0.35, 2.2, ice);
          dashedRing(ctx, sx, sy, hr - 3, 6, 0.3, 1.8, cobalt);
          fillCircle(ctx, sx, sy, sr + 1.8, ice);
          fillCircle(ctx, sx, sy, sr, gold);
        }

        // Luminous glowing crescent moon in upper right
        dashedRing(ctx, 134, 28, 22, 9, 0.3, 2.4, ice);
        dashedRing(ctx, 134, 28, 17, 7, 0.28, 2.2, gold);
        fillCircle(ctx, 134, 28, 13, gold);
        fillCircle(ctx, 127, 26, 10, navy);
        fillCircle(ctx, 125, 26, 7, cobalt);

        // Distant Alpilles hills silhouette
        ctx.fillStyle = cobalt;
        ctx.beginPath();
        ctx.moveTo(0, 116);
        ctx.quadraticCurveTo(36, 94, 72, 106);
        ctx.quadraticCurveTo(116, 90, 160, 104);
        ctx.lineTo(160, 160);
        ctx.lineTo(0, 160);
        ctx.closePath();
        ctx.fill();
        impastoDabs(ctx, rng, 0, 96, SIZE, 28, 55, 10, 2, [cobalt, ice, navy], () => -0.15);

        // Darker rolling valley ridge
        ctx.fillStyle = navy;
        ctx.beginPath();
        ctx.moveTo(0, 124);
        ctx.quadraticCurveTo(50, 108, 96, 120);
        ctx.quadraticCurveTo(132, 108, 160, 118);
        ctx.lineTo(160, 160);
        ctx.lineTo(0, 160);
        ctx.closePath();
        ctx.fill();
        impastoDabs(ctx, rng, 0, 122, SIZE, 38, 70, 8, 2.2, [navy, dark, cobalt], () => 0.08);

        // Saint-Rémy village cottages
        const houses = [
          [56, 131, 14, 12],
          [72, 127, 13, 15],
          [86, 132, 14, 12],
          [110, 130, 16, 14],
          [128, 126, 16, 16],
          [145, 133, 13, 13],
        ];
        for (const [hx, hy, hw, hh] of houses) {
          ctx.fillStyle = ochre;
          ctx.fillRect(hx, hy, hw, hh);
          ctx.fillStyle = navy;
          ctx.fillRect(hx + Math.floor(hw * 0.55), hy, Math.ceil(hw * 0.45), hh);
          ctx.fillStyle = dark;
          ctx.beginPath();
          ctx.moveTo(hx - 2, hy + 1);
          ctx.lineTo(hx + hw / 2, hy - 5);
          ctx.lineTo(hx + hw + 2, hy + 1);
          ctx.closePath();
          ctx.fill();
        }

        // Tall village church steeple piercing sky swirls
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.moveTo(98, 148);
        ctx.lineTo(98, 116);
        ctx.lineTo(102, 84);
        ctx.lineTo(106, 116);
        ctx.lineTo(106, 148);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = ice;
        ctx.fillRect(101, 90, 2, 14);

        // Glowing golden cottage windows
        ctx.fillStyle = gold;
        for (const [wx, wy] of [
          [60, 135], [64, 135], [75, 131], [78, 136],
          [89, 136], [101, 124], [114, 134], [119, 134],
          [132, 130], [137, 135], [149, 137],
        ]) {
          ctx.fillRect(wx, wy, 3, 4);
        }

        // Flame-like foreground cypress tree with vertical brushstrokes
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.moveTo(14, 160);
        ctx.quadraticCurveTo(8, 126, 20, 90);
        ctx.quadraticCurveTo(16, 62, 26, 36);
        ctx.quadraticCurveTo(22, 18, 30, 6);
        ctx.quadraticCurveTo(38, 22, 34, 42);
        ctx.quadraticCurveTo(44, 68, 39, 98);
        ctx.quadraticCurveTo(49, 128, 42, 160);
        ctx.closePath();
        ctx.fill();
        // Secondary cypress flame tongue
        ctx.beginPath();
        ctx.moveTo(32, 160);
        ctx.quadraticCurveTo(38, 118, 44, 92);
        ctx.quadraticCurveTo(50, 118, 46, 160);
        ctx.closePath();
        ctx.fill();
        // Subtle ochre/navy vertical ridges in cypress
        impastoDabs(ctx, rng, 18, 26, 24, 128, 38, 11, 2, [ochre, dark, dark, navy], () => Math.PI * 0.48);
      },
    },
    {
      id: 1,
      title: 'The Scream',
      titleKu: 'هاوار',
      artist: 'Edvard Munch',
      artistKu: 'ئێدڤارد مونک',
      difficulty: 2,
      palette: ['#d94520', '#f4ad38', '#1a2d4c', '#a36434', '#ebd2b0', '#181822'],
      draw(ctx, rng) {
        const [vermilion, gold, fjord, wood, pale, dark] = this.palette;
        // Intense undulating Oslo sunset sky
        const skyBands = [
          [0, 14, vermilion, 0.2],
          [11, 14, gold, 1.1],
          [22, 12, vermilion, 2.0],
          [32, 12, gold, 0.4],
          [42, 12, vermilion, 1.6],
          [52, 12, gold, 2.6],
          [62, 12, vermilion, 0.9],
        ];
        for (const [y0, h, color, phase] of skyBands) {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.moveTo(0, y0);
          for (let x = 0; x <= SIZE; x += 8) {
            ctx.lineTo(x, y0 + Math.sin(x * 0.045 + phase) * 5.5);
          }
          ctx.lineTo(SIZE, y0 + h + 8);
          ctx.lineTo(0, y0 + h + 8);
          ctx.closePath();
          ctx.fill();
        }
        impastoDabs(ctx, rng, 0, 0, SIZE, 68, 70, 15, 2.2, [pale, gold, vermilion], (x) => Math.cos(x * 0.045) * 0.22);

        // Sweeping dark fjord curve & hillside
        ctx.fillStyle = fjord;
        ctx.beginPath();
        ctx.moveTo(0, 74);
        ctx.quadraticCurveTo(48, 56, 108, 72);
        ctx.quadraticCurveTo(138, 60, 160, 68);
        ctx.lineTo(160, 160);
        ctx.lineTo(0, 160);
        ctx.closePath();
        ctx.fill();

        // Swirling fjord sunset reflections & distant tiny boats
        ctx.strokeStyle = gold;
        ctx.lineWidth = 3;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo(78 + i * 6, 76 + i * 7);
          ctx.quadraticCurveTo(110, 72 + i * 8, 148, 80 + i * 7);
          ctx.stroke();
        }
        ctx.strokeStyle = vermilion;
        ctx.lineWidth = 2.5;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(92, 82 + i * 9);
          ctx.quadraticCurveTo(124, 78 + i * 9, 156, 86 + i * 9);
          ctx.stroke();
        }
        // Two little sailboats on fjord
        fillEllipse(ctx, 118, 70, 5, 2, 0, dark);
        ctx.fillStyle = pale;
        ctx.fillRect(117, 64, 2, 6);
        fillEllipse(ctx, 136, 72, 4, 1.8, 0, dark);

        // Receding diagonal wooden bridge deck
        ctx.fillStyle = wood;
        ctx.beginPath();
        ctx.moveTo(0, 42);
        ctx.lineTo(160, 116);
        ctx.lineTo(160, 160);
        ctx.lineTo(0, 160);
        ctx.closePath();
        ctx.fill();

        // Warm ochre plank highlights & dark perspective seams
        for (let i = 0; i < 9; i++) {
          const yL = 48 + i * 15;
          const yR = 122 + i * 14;
          ctx.strokeStyle = i % 2 === 0 ? dark : vermilion;
          ctx.lineWidth = i % 2 === 0 ? 2.4 : 1.5;
          ctx.beginPath();
          ctx.moveTo(0, yL);
          ctx.lineTo(160, yR);
          ctx.stroke();
        }

        // Diagonal wooden railing posts and bars
        ctx.strokeStyle = dark;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, 26);
        ctx.lineTo(160, 102);
        ctx.moveTo(0, 38);
        ctx.lineTo(160, 114);
        ctx.stroke();
        ctx.strokeStyle = wood;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, 24);
        ctx.lineTo(160, 100);
        ctx.stroke();
        for (let p = 10; p < 160; p += 26) {
          const yTop = 26 + p * 0.475;
          ctx.strokeStyle = dark;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(p, yTop);
          ctx.lineTo(p, yTop + 18);
          ctx.stroke();
        }

        // Two distant top-hat pedestrians
        for (const [fx, fy] of [[18, 30], [31, 36]]) {
          ctx.fillStyle = dark;
          ctx.fillRect(fx - 3, fy, 6, 4);
          fillCircle(ctx, fx, fy + 6, 3.2, pale);
          ctx.fillStyle = dark;
          ctx.fillRect(fx - 3, fy + 9, 6, 22);
        }

        // Iconic undulating screaming figure in foreground
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.moveTo(52, 160);
        ctx.bezierCurveTo(48, 134, 62, 118, 66, 100);
        ctx.lineTo(96, 102);
        ctx.bezierCurveTo(100, 122, 118, 136, 110, 160);
        ctx.closePath();
        ctx.fill();
        // Subtle blue-black coat highlight folds
        ctx.strokeStyle = fjord;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(74, 110);
        ctx.quadraticCurveTo(64, 134, 68, 158);
        ctx.moveTo(88, 112);
        ctx.quadraticCurveTo(98, 136, 94, 158);
        ctx.stroke();

        // Forearms angled up gripping head
        ctx.strokeStyle = dark;
        ctx.lineWidth = 9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(58, 134);
        ctx.lineTo(54, 116);
        ctx.lineTo(62, 92);
        ctx.moveTo(102, 134);
        ctx.lineTo(106, 116);
        ctx.lineTo(98, 92);
        ctx.stroke();

        // Pale hands cupping gaunt cheeks
        fillEllipse(ctx, 62, 86, 4.5, 11, 0.12, pale);
        fillEllipse(ctx, 98, 86, 4.5, 11, -0.12, pale);

        // Modeled skull-like oval head
        fillEllipse(ctx, 80, 78, 16.5, 22.5, 0, wood);
        fillEllipse(ctx, 79, 77, 14, 20.5, 0, pale);
        // Gaunt hollow cheek shadows
        ctx.fillStyle = wood;
        ctx.beginPath();
        ctx.moveTo(65, 80);
        ctx.quadraticCurveTo(72, 90, 72, 98);
        ctx.lineTo(66, 94);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(95, 80);
        ctx.quadraticCurveTo(88, 90, 88, 98);
        ctx.lineTo(94, 94);
        ctx.closePath();
        ctx.fill();

        // Wide haunting eyes & nasal hollows
        fillEllipse(ctx, 73, 73, 3.6, 4.5, 0, dark);
        fillEllipse(ctx, 87, 73, 3.6, 4.5, 0, dark);
        fillCircle(ctx, 73, 72, 1.2, pale);
        fillCircle(ctx, 87, 72, 1.2, pale);
        fillCircle(ctx, 78, 82, 1.4, dark);
        fillCircle(ctx, 82, 82, 1.4, dark);
        // Open oval screaming mouth
        fillEllipse(ctx, 80, 92, 4.2, 7.2, 0, dark);
        fillEllipse(ctx, 80, 94, 2.2, 3.2, 0, vermilion);
      },
    },
    {
      id: 2,
      title: 'Mona Lisa',
      titleKu: 'مۆنا لیزا',
      artist: 'Da Vinci',
      artistKu: 'داڤینچی',
      difficulty: 3,
      palette: ['#728c83', '#8b7049', '#3a2518', '#e2b285', '#a9744d', '#1c1d1a'],
      draw(ctx, rng) {
        const [mist, olive, hair, skin, shade, gown] = this.palette;
        // Sfumato atmospheric sky & distant blue-green Alpine peaks
        ctx.fillStyle = mist;
        ctx.fillRect(0, 0, SIZE, 84);
        impastoDabs(ctx, rng, 0, 0, SIZE, 58, 45, 14, 3, [mist, olive], () => 0);

        // Far craggy peaks
        ctx.fillStyle = olive;
        ctx.beginPath();
        ctx.moveTo(0, 62);
        ctx.lineTo(18, 42);
        ctx.lineTo(34, 52);
        ctx.lineTo(48, 38);
        ctx.lineTo(66, 54);
        ctx.lineTo(104, 52);
        ctx.lineTo(126, 36);
        ctx.lineTo(142, 46);
        ctx.lineTo(160, 38);
        ctx.lineTo(160, 112);
        ctx.lineTo(0, 112);
        ctx.closePath();
        ctx.fill();

        // Winding river & distant little bridge (right background)
        ctx.strokeStyle = mist;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(122, 66);
        ctx.quadraticCurveTo(138, 72, 124, 82);
        ctx.quadraticCurveTo(116, 88, 146, 94);
        ctx.stroke();

        // Low earthen plains & balcony ledge
        ctx.fillStyle = hair;
        ctx.fillRect(0, 92, SIZE, 68);
        ctx.fillStyle = olive;
        ctx.fillRect(0, 98, SIZE, 6);
        ctx.fillStyle = gown;
        ctx.fillRect(0, 102, SIZE, 58);

        // Balustrade arm of chair bottom left
        ctx.fillStyle = shade;
        ctx.fillRect(0, 134, 48, 6);
        ctx.fillStyle = hair;
        ctx.fillRect(0, 140, 160, 20);

        // Translucent dark silk veil & back hair cascade
        fillEllipse(ctx, 80, 64, 34, 42, 0, gown);
        ctx.fillStyle = hair;
        ctx.beginPath();
        ctx.moveTo(46, 56);
        ctx.quadraticCurveTo(40, 98, 44, 118);
        ctx.lineTo(116, 118);
        ctx.quadraticCurveTo(120, 98, 114, 56);
        ctx.closePath();
        ctx.fill();

        // Three-quarter Renaissance torso & dark pleated robe
        ctx.fillStyle = gown;
        ctx.beginPath();
        ctx.moveTo(18, 160);
        ctx.quadraticCurveTo(22, 104, 58, 96);
        ctx.lineTo(104, 96);
        ctx.quadraticCurveTo(136, 106, 142, 160);
        ctx.closePath();
        ctx.fill();

        // Warm ochre-olive silk sleeves catching Renaissance light
        fillEllipse(ctx, 36, 136, 15, 28, 0.25, olive);
        fillEllipse(ctx, 40, 138, 10, 22, 0.22, hair);
        fillEllipse(ctx, 120, 134, 14, 28, -0.22, olive);
        fillEllipse(ctx, 116, 136, 9, 22, -0.2, hair);

        // Gold-embroidered bodice neckline & softly lit chest/neck
        ctx.fillStyle = shade;
        ctx.beginPath();
        ctx.moveTo(54, 98);
        ctx.quadraticCurveTo(80, 116, 104, 98);
        ctx.lineTo(102, 118);
        ctx.lineTo(56, 118);
        ctx.closePath();
        ctx.fill();
        fillEllipse(ctx, 79, 103, 20, 13, 0, skin);
        ctx.fillStyle = shade;
        ctx.fillRect(68, 82, 22, 18);
        ctx.fillStyle = skin;
        ctx.fillRect(70, 80, 16, 18);

        // Soft wavy chestnut hair parting around oval head
        fillEllipse(ctx, 80, 56, 28, 33, 0, hair);
        fillEllipse(ctx, 56, 72, 9, 22, 0.12, gown);
        fillEllipse(ctx, 104, 72, 9, 22, -0.12, gown);

        // Modeled luminous 3/4 face
        fillEllipse(ctx, 78, 59, 19, 25, -0.05, shade);
        fillEllipse(ctx, 75, 57, 16, 22, -0.05, skin);
        // Subtle forehead sheen
        fillEllipse(ctx, 74, 43, 10, 6, -0.1, skin);
        // Hairline veil arch
        ctx.fillStyle = gown;
        ctx.beginPath();
        ctx.arc(80, 46, 26, Math.PI * 1.02, Math.PI * 1.98);
        ctx.fill();
        ctx.fillStyle = hair;
        ctx.beginPath();
        ctx.arc(79, 46, 23, Math.PI * 1.08, Math.PI * 1.92);
        ctx.fill();

        // Dark expressive eyes looking directly at viewer
        fillEllipse(ctx, 69, 55, 4, 2.2, 0, shade);
        fillEllipse(ctx, 86, 55, 4, 2.2, 0, shade);
        fillCircle(ctx, 68.5, 55, 2, gown);
        fillCircle(ctx, 85.5, 55, 2, gown);
        fillCircle(ctx, 67.8, 54.3, 0.9, skin);
        fillCircle(ctx, 84.8, 54.3, 0.9, skin);

        // Soft nose bridge & gentle chiaroscuro cheek shadow
        ctx.fillStyle = shade;
        ctx.beginPath();
        ctx.moveTo(76, 54);
        ctx.lineTo(80, 66);
        ctx.lineTo(72, 66);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = skin;
        ctx.fillRect(74, 55, 3, 10);

        // The famous subtle enigmatic smile
        ctx.strokeStyle = hair;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(68, 72);
        ctx.quadraticCurveTo(76, 75, 86, 71);
        ctx.stroke();
        fillEllipse(ctx, 76, 74.5, 5, 1.5, 0, shade);

        // Crossed serene hands resting at bottom center
        fillEllipse(ctx, 76, 138, 22, 9, 0.08, shade);
        fillEllipse(ctx, 84, 136, 17, 7, -0.06, skin);
        fillEllipse(ctx, 66, 141, 14, 6.5, 0.14, skin);
        // Finger line suggestions
        ctx.strokeStyle = shade;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(76, 136);
        ctx.lineTo(94, 138);
        ctx.moveTo(60, 142);
        ctx.lineTo(76, 143);
        ctx.stroke();
      },
    },
    {
      id: 3,
      title: 'Girl with a Pearl Earring',
      titleKu: 'کچەکەی گوارە مرواری',
      artist: 'Johannes Vermeer',
      artistKu: 'ڤیرمێر',
      difficulty: 2,
      palette: ['#0f1014', '#1d54a1', '#c99b2c', '#ecc6a4', '#9e6248', '#f5f2eb'],
      draw(ctx) {
        const [black, blue, gold, lightSkin, shadeSkin, pearl] = this.palette;
        // Dramatic dark chiaroscuro backdrop
        ctx.fillStyle = black;
        ctx.fillRect(0, 0, SIZE, SIZE);

        // Draped yellow turban tail trailing softly down back
        ctx.fillStyle = gold;
        ctx.beginPath();
        ctx.moveTo(92, 42);
        ctx.bezierCurveTo(132, 54, 138, 92, 128, 126);
        ctx.lineTo(106, 132);
        ctx.bezierCurveTo(110, 96, 100, 72, 86, 56);
        ctx.closePath();
        ctx.fill();
        // Ultramarine shadow fold inside yellow drape
        ctx.fillStyle = blue;
        ctx.beginPath();
        ctx.moveTo(102, 52);
        ctx.bezierCurveTo(122, 68, 124, 96, 118, 124);
        ctx.lineTo(108, 122);
        ctx.bezierCurveTo(112, 92, 106, 72, 94, 58);
        ctx.closePath();
        ctx.fill();

        // Warm ochre-mustard coat shoulders with deep chiaroscuro fold
        ctx.fillStyle = gold;
        ctx.beginPath();
        ctx.moveTo(22, 160);
        ctx.quadraticCurveTo(36, 108, 72, 102);
        ctx.lineTo(108, 110);
        ctx.quadraticCurveTo(134, 122, 140, 160);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = shadeSkin;
        ctx.beginPath();
        ctx.moveTo(80, 114);
        ctx.quadraticCurveTo(96, 134, 100, 160);
        ctx.lineTo(140, 160);
        ctx.lineTo(120, 118);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = black;
        ctx.beginPath();
        ctx.moveTo(106, 124);
        ctx.lineTo(124, 160);
        ctx.lineTo(142, 160);
        ctx.lineTo(128, 124);
        ctx.closePath();
        ctx.fill();

        // Crisp luminous white shirt collar peak
        ctx.fillStyle = pearl;
        ctx.beginPath();
        ctx.moveTo(64, 106);
        ctx.lineTo(96, 112);
        ctx.lineTo(78, 142);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = shadeSkin;
        ctx.beginPath();
        ctx.moveTo(78, 118);
        ctx.lineTo(94, 112);
        ctx.lineTo(78, 142);
        ctx.closePath();
        ctx.fill();

        // Neck with diagonal shadow falloff
        ctx.fillStyle = shadeSkin;
        ctx.fillRect(60, 82, 34, 30);
        fillEllipse(ctx, 68, 99, 10, 16, -0.1, lightSkin);

        // Sculpted ultramarine turban wrapped around crown
        fillEllipse(ctx, 84, 52, 38, 34, -0.16, blue);
        // Brighter turban fold & gold headband ribbon
        strokeArcBand(ctx, 80, 56, 33, -Math.PI * 0.88, -Math.PI * 0.08, 11, gold);
        strokeArcBand(ctx, 76, 56, 26, -Math.PI * 0.92, -Math.PI * 0.16, 9, blue);
        // Top sunlit cyan-white highlight edge along turban
        strokeArcBand(ctx, 78, 48, 28, -Math.PI * 0.82, -Math.PI * 0.42, 3.5, pearl);

        // Luminous 3/4 face turned over shoulder
        fillEllipse(ctx, 66, 68, 21, 27, -0.1, lightSkin);
        // Warm shadow side along right cheek & jaw
        fillEllipse(ctx, 82, 74, 11, 20, 0.15, shadeSkin);
        fillEllipse(ctx, 60, 66, 14, 21, -0.04, lightSkin);

        // Delicate eyebrows & luminous Vermeer eyes
        ctx.strokeStyle = shadeSkin;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(49, 57);
        ctx.quadraticCurveTo(56, 54, 62, 57);
        ctx.moveTo(68, 57);
        ctx.quadraticCurveTo(75, 54, 80, 58);
        ctx.stroke();

        fillEllipse(ctx, 55, 62, 4.2, 2.8, 0, shadeSkin);
        fillEllipse(ctx, 72, 62, 4.2, 2.8, 0, shadeSkin);
        fillCircle(ctx, 54, 62, 2.5, black);
        fillCircle(ctx, 71, 62, 2.5, black);
        // White catchlights in eyes
        fillCircle(ctx, 53, 61, 1.1, pearl);
        fillCircle(ctx, 70, 61, 1.1, pearl);

        // Nose bridge light & side shadow
        ctx.fillStyle = shadeSkin;
        ctx.beginPath();
        ctx.moveTo(60, 63);
        ctx.lineTo(64, 75);
        ctx.lineTo(56, 75);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = lightSkin;
        ctx.fillRect(56, 64, 3, 10);

        // Soft parted lips with wet highlight dot
        fillEllipse(ctx, 62, 81, 6.2, 2.8, 0, shadeSkin);
        ctx.fillStyle = black;
        ctx.fillRect(57, 81, 10, 1.5);
        fillCircle(ctx, 61, 82.6, 1.2, pearl);

        // Iconic gleaming teardrop pearl earring in shadow
        fillCircle(ctx, 90, 88, 9, black);
        fillEllipse(ctx, 89, 88, 7.2, 8.2, 0.1, shadeSkin);
        fillEllipse(ctx, 88, 87, 5.8, 6.8, 0.1, pearl);
        fillCircle(ctx, 86, 84, 2.1, pearl);
        // Tiny collar reflection inside bottom of pearl
        strokeArcBand(ctx, 89, 88, 5, 0.7, 2.2, 1.6, shadeSkin);
      },
    },
    {
      id: 4,
      title: 'The Great Wave',
      titleKu: 'شەپۆلی گەورەی کاناگاوا',
      artist: 'Katsushika Hokusai',
      artistKu: 'هۆکوسای',
      difficulty: 3,
      palette: ['#ede0c2', '#132f5c', '#2e6da4', '#f7f5ee', '#6e7e8c'],
      draw(ctx, rng) {
        const [sky, deepBlue, midBlue, foam, slate] = this.palette;
        // Woodblock parchment sky with warm horizon band
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, SIZE, SIZE);
        ctx.fillStyle = foam;
        ctx.fillRect(0, 88, SIZE, 28);
        ctx.fillStyle = slate;
        ctx.fillRect(0, 0, SIZE, 14);
        impastoDabs(ctx, rng, 0, 14, SIZE, 28, 30, 18, 2, [sky, foam], () => 0);

        // Calm distant snow-capped Mount Fuji framed by the wave
        ctx.fillStyle = slate;
        ctx.beginPath();
        ctx.moveTo(74, 126);
        ctx.quadraticCurveTo(106, 112, 116, 88);
        ctx.lineTo(123, 88);
        ctx.quadraticCurveTo(134, 112, 160, 126);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = deepBlue;
        ctx.beginPath();
        ctx.moveTo(92, 126);
        ctx.quadraticCurveTo(114, 110, 119.5, 92);
        ctx.quadraticCurveTo(126, 112, 148, 126);
        ctx.closePath();
        ctx.fill();
        // Snow cap ridges
        ctx.fillStyle = foam;
        ctx.beginPath();
        ctx.moveTo(107, 105);
        ctx.lineTo(116, 88);
        ctx.lineTo(123, 88);
        ctx.lineTo(132, 105);
        ctx.lineTo(125, 100);
        ctx.lineTo(120, 107);
        ctx.lineTo(114, 101);
        ctx.closePath();
        ctx.fill();

        // Towering sweeping crest body (Prussian blue)
        ctx.fillStyle = deepBlue;
        ctx.beginPath();
        ctx.moveTo(0, 160);
        ctx.lineTo(0, 42);
        ctx.bezierCurveTo(22, 10, 74, 14, 106, 30);
        ctx.bezierCurveTo(122, 38, 126, 52, 120, 62);
        ctx.bezierCurveTo(102, 42, 74, 48, 60, 70);
        ctx.bezierCurveTo(46, 94, 64, 128, 160, 118);
        ctx.lineTo(160, 160);
        ctx.closePath();
        ctx.fill();

        // Classic woodblock inner wave striations
        strokeArcBand(ctx, 76, 88, 56, Math.PI * 0.88, Math.PI * 1.66, 9, midBlue);
        strokeArcBand(ctx, 78, 94, 44, Math.PI * 0.86, Math.PI * 1.56, 6.5, midBlue);
        strokeArcBand(ctx, 82, 98, 34, Math.PI * 0.88, Math.PI * 1.48, 3.5, foam);
        strokeArcBand(ctx, 64, 102, 46, Math.PI * 0.92, Math.PI * 1.4, 3, foam);

        // Long slender wooden rowing boats tucked into swell
        for (const [bx, by, rot] of [[96, 134, -0.18], [40, 136, -0.35], [122, 126, -0.1]]) {
          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(rot);
          ctx.fillStyle = sky;
          ctx.beginPath();
          ctx.moveTo(-22, 0);
          ctx.quadraticCurveTo(0, 4, 24, -2);
          ctx.lineTo(20, 6);
          ctx.quadraticCurveTo(-2, 10, -24, 5);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = slate;
          ctx.fillRect(-10, -3, 18, 3);
          ctx.restore();
        }

        // Frothy jagged claw-like white seafoam crest
        const foamBlobs = [
          [16, 48, 10], [34, 38, 11], [54, 30, 12], [74, 26, 13],
          [94, 28, 12], [110, 38, 10], [120, 50, 8.5], [128, 60, 6],
        ];
        for (const [fx, fy, fr] of foamBlobs) {
          fillCircle(ctx, fx, fy, fr, foam);
        }
        // Reaching spray talons & droplets
        for (const [dx, dy, dr] of [
          [116, 24, 4], [128, 32, 3.6], [136, 44, 3.4], [142, 56, 2.8],
          [104, 16, 3.2], [86, 13, 3.2], [68, 13, 2.8], [130, 20, 2],
          [146, 36, 2.1], [150, 50, 1.8], [100, 52, 2.8], [88, 48, 2.5],
        ]) {
          fillCircle(ctx, dx, dy, dr, foam);
        }

        // Foreground curling secondary wave & white crest
        ctx.fillStyle = deepBlue;
        ctx.beginPath();
        ctx.moveTo(0, 160);
        ctx.lineTo(0, 112);
        ctx.quadraticCurveTo(34, 88, 66, 126);
        ctx.quadraticCurveTo(106, 150, 160, 136);
        ctx.lineTo(160, 160);
        ctx.closePath();
        ctx.fill();
        strokeArcBand(ctx, 32, 138, 34, Math.PI * 1.1, Math.PI * 1.75, 5, midBlue);
        for (const [cx, cy, cr] of [[12, 118, 7], [28, 110, 8], [44, 114, 6.5], [56, 124, 5]]) {
          fillCircle(ctx, cx, cy, cr, foam);
        }
      },
    },
    {
      id: 5,
      title: 'Composition in Primary',
      titleKu: 'پێکهاتەی ڕەنگە سەرەکییەکان',
      artist: 'Piet Mondrian',
      artistKu: 'مۆندریان',
      difficulty: 1,
      palette: ['#f4f0e6', '#d62822', '#1949a1', '#f0c419', '#141416'],
      draw(ctx, rng) {
        const [white, red, blue, yellow, black] = this.palette;
        ctx.fillStyle = white;
        ctx.fillRect(0, 0, SIZE, SIZE);

        // Large upper-right crimson square
        ctx.fillStyle = red;
        ctx.fillRect(42, 0, 118, 114);

        // Lower-left cobalt blue rectangle
        ctx.fillStyle = blue;
        ctx.fillRect(0, 114, 42, 46);

        // Lower-right yellow accent rectangle
        ctx.fillStyle = yellow;
        ctx.fillRect(142, 138, 18, 22);

        // Subtle oil canvas weave texture
        stippleArea(ctx, rng, 0, 0, SIZE, SIZE, 80, 1, [white]);
        ctx.fillStyle = red;
        ctx.fillRect(44, 2, 114, 108);

        // Bold museum-proportioned black Neo-Plasticist bars
        ctx.fillStyle = black;
        ctx.fillRect(38, 0, 7, 160);
        ctx.fillRect(0, 110, 160, 7);
        ctx.fillRect(0, 44, 42, 10);
        ctx.fillRect(138, 110, 7, 50);
        ctx.fillRect(138, 133, 22, 6);
      },
    },
    {
      id: 6,
      title: 'Sunflowers',
      titleKu: 'گوڵەبەڕۆژەکان',
      artist: 'Van Gogh',
      artistKu: 'ڤان گۆگ',
      difficulty: 2,
      palette: ['#eadb9f', '#c99633', '#f2bd16', '#b84c14', '#4a6b31', '#382214'],
      draw(ctx, rng) {
        const [wall, ochre, yellow, orange, green, dark] = this.palette;
        // Impasto pale cream wall & golden table plane
        ctx.fillStyle = wall;
        ctx.fillRect(0, 0, SIZE, 114);
        ctx.fillStyle = ochre;
        ctx.fillRect(0, 114, SIZE, 46);
        impastoDabs(ctx, rng, 0, 0, SIZE, 112, 95, 10, 2.2, [wall, yellow], () => Math.PI * 0.45 + (rng() - 0.5) * 0.3);
        impastoDabs(ctx, rng, 0, 115, SIZE, 44, 45, 12, 2.4, [ochre, wall], () => 0.04);
        ctx.fillStyle = orange;
        ctx.fillRect(0, 113, SIZE, 2.5);

        // Curved Arles stems & olive foliage
        ctx.strokeStyle = green;
        ctx.lineWidth = 4;
        for (const [tx, ty] of [
          [56, 26], [84, 20], [108, 30], [34, 52], [126, 48],
          [50, 72], [112, 74], [78, 52], [38, 86], [122, 84],
        ]) {
          ctx.beginPath();
          ctx.moveTo(80, 96);
          ctx.quadraticCurveTo((80 + tx) * 0.5, 84, tx, ty);
          ctx.stroke();
        }
        for (const [lx, ly, rot] of [[52, 88, -0.5], [108, 88, 0.5], [70, 62, 1.1], [94, 62, -1.1]]) {
          fillEllipse(ctx, lx, ly, 11, 4.5, rot, green);
        }

        // Glazed two-tone earthenware vase with signature rim & waist stripe
        fillEllipse(ctx, 80, 124, 25, 29, 0, ochre);
        ctx.fillStyle = wall;
        ctx.beginPath();
        ctx.ellipse(80, 126, 25, 27, 0, 0, Math.PI);
        ctx.fill();
        ctx.fillStyle = orange;
        ctx.fillRect(55, 123, 50, 3);
        ctx.fillStyle = ochre;
        ctx.fillRect(66, 92, 28, 13);
        ctx.fillStyle = dark;
        ctx.fillRect(66, 91, 28, 2.5);
        // Subtle "Vincent" signature squiggle
        ctx.strokeStyle = orange;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(64, 132);
        ctx.lineTo(84, 132);
        ctx.stroke();

        // Expressive layered sunflower helper
        const flower = (cx, cy, r, cR, p1, p2, seedCol) => {
          const petals = 12;
          for (let i = 0; i < petals; i++) {
            const ang = (i / petals) * Math.PI * 2 + (cx % 5) * 0.1;
            const px = cx + Math.cos(ang) * r * 0.72;
            const py = cy + Math.sin(ang) * r * 0.72;
            fillEllipse(ctx, px, py, r * 0.48, r * 0.2, ang, i % 2 === 0 ? p1 : p2);
          }
          fillCircle(ctx, cx, cy, cR + 2.2, orange);
          fillCircle(ctx, cx, cy, cR, seedCol);
          stippleArea(ctx, rng, cx - cR * 0.6, cy - cR * 0.6, cR * 1.2, cR * 1.2, 8, 1, [ochre, dark]);
        };

        flower(84, 22, 16, 6, yellow, ochre, dark);
        flower(54, 28, 16, 6, ochre, orange, dark);
        flower(110, 32, 15, 6, yellow, orange, orange);
        flower(34, 54, 15, 5.5, yellow, ochre, dark);
        flower(126, 52, 15, 5.5, ochre, orange, dark);
        flower(64, 52, 16, 6.5, yellow, yellow, orange);
        flower(98, 56, 17, 6.5, yellow, ochre, dark);
        flower(48, 78, 14, 5.5, ochre, orange, dark);
        flower(114, 78, 14, 5.5, yellow, orange, dark);
        flower(80, 74, 16, 6.2, yellow, yellow, dark);
        // Shaggy drooping green seed heads
        fillCircle(ctx, 32, 88, 7, green);
        fillCircle(ctx, 126, 86, 6.5, green);
        fillCircle(ctx, 126, 86, 3.8, yellow);
      },
    },
    {
      id: 7,
      title: 'The Son of Man',
      titleKu: 'کوڕی مرۆڤ',
      artist: 'René Magritte',
      artistKu: 'ماگریت',
      difficulty: 1,
      palette: ['#84b1d9', '#f0f4f8', '#486278', '#1d2026', '#bf2626', '#56a830'],
      draw(ctx) {
        const [sky, cloud, sea, suit, red, apple] = this.palette;
        // Overcast Belgian coastal sky
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, SIZE, 106);

        // Soft sculpted cloud banks
        for (const [cx, cy, rx, ry] of [
          [26, 26, 24, 12], [50, 32, 18, 9], [116, 22, 26, 12],
          [142, 30, 22, 10], [22, 68, 22, 9], [136, 64, 24, 10],
          [82, 18, 20, 7],
        ]) {
          fillEllipse(ctx, cx, cy, rx, ry, 0, cloud);
          fillEllipse(ctx, cx, cy + 5, rx * 0.85, ry * 0.45, 0, sky);
        }

        // Calm slate sea horizon & low coastal parapet wall
        ctx.fillStyle = sea;
        ctx.fillRect(0, 106, SIZE, 20);
        ctx.fillStyle = cloud;
        ctx.fillRect(0, 126, SIZE, 34);
        ctx.fillStyle = sea;
        ctx.fillRect(0, 126, SIZE, 4);
        ctx.fillStyle = sea;
        ctx.fillRect(0, 146, SIZE, 1.5);

        // Broad tailored charcoal overcoat & shoulders
        ctx.fillStyle = suit;
        ctx.beginPath();
        ctx.moveTo(20, 160);
        ctx.quadraticCurveTo(24, 98, 60, 92);
        ctx.lineTo(100, 92);
        ctx.quadraticCurveTo(136, 98, 140, 160);
        ctx.closePath();
        ctx.fill();

        // Crisp white dress shirt & bright crimson tie
        ctx.fillStyle = cloud;
        ctx.beginPath();
        ctx.moveTo(62, 92);
        ctx.lineTo(98, 92);
        ctx.lineTo(80, 152);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = red;
        ctx.beginPath();
        ctx.moveTo(74, 96);
        ctx.lineTo(86, 96);
        ctx.lineTo(83, 106);
        ctx.lineTo(87, 142);
        ctx.lineTo(80, 154);
        ctx.lineTo(73, 142);
        ctx.lineTo(77, 106);
        ctx.closePath();
        ctx.fill();
        // Structured lapels & coat buttons
        ctx.strokeStyle = sea;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(62, 92);
        ctx.lineTo(77, 154);
        ctx.moveTo(98, 92);
        ctx.lineTo(83, 154);
        ctx.stroke();
        fillCircle(ctx, 64, 142, 2.5, sea);
        fillCircle(ctx, 96, 142, 2.5, sea);

        // Hint of ears & shadowed face peeking behind apple
        fillEllipse(ctx, 56, 68, 4.5, 8, -0.1, cloud);
        fillEllipse(ctx, 104, 68, 4.5, 8, 0.1, cloud);
        fillEllipse(ctx, 80, 68, 22, 26, 0, cloud);
        fillEllipse(ctx, 80, 74, 18, 20, 0, sea);

        // Iconic bowler hat with dome sheen & curved brim
        fillEllipse(ctx, 80, 38, 23, 24, 0, suit);
        fillEllipse(ctx, 80, 48, 36, 7.2, 0, suit);
        strokeArcBand(ctx, 77, 37, 16, Math.PI * 1.15, Math.PI * 1.62, 3, sea);
        ctx.fillStyle = sea;
        ctx.fillRect(58, 44, 44, 2);

        // Vivid green apple floating cleanly over face with stem & curved leaf
        fillEllipse(ctx, 73, 70, 15, 18.5, -0.08, apple);
        fillEllipse(ctx, 87, 70, 15, 18.5, 0.08, apple);
        // Glossy specular apple highlight
        fillEllipse(ctx, 70, 62, 4.2, 7.5, 0.28, cloud);
        fillCircle(ctx, 71, 74, 2, cloud);
        // Dark brown stem & bright arched leaf
        ctx.strokeStyle = suit;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(80, 55);
        ctx.quadraticCurveTo(80, 42, 85, 36);
        ctx.stroke();
        fillEllipse(ctx, 90, 45, 7.5, 3.8, -0.42, apple);
        ctx.strokeStyle = suit;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(84, 47);
        ctx.lineTo(95, 43);
        ctx.stroke();
      },
    },
    {
      id: 8,
      title: 'The Persistence of Memory',
      titleKu: 'بەردەوامیی یادەوەری',
      artist: 'Salvador Dalí',
      artistKu: 'دالی',
      difficulty: 3,
      palette: ['#ebc976', '#244675', '#ba7e38', '#3d2618', '#dde2e8', '#8f391f'],
      draw(ctx, rng) {
        const [gold, dusk, sand, umber, silver, rust] = this.palette;
        // Catalan dusk sky fading down to luminous golden horizon
        ctx.fillStyle = dusk;
        ctx.fillRect(0, 0, SIZE, 34);
        ctx.fillStyle = silver;
        ctx.fillRect(0, 30, SIZE, 8);
        ctx.fillStyle = gold;
        ctx.fillRect(0, 36, SIZE, 32);

        // Distant calm blue sea bay & sunlit orange cliffs on right
        ctx.fillStyle = dusk;
        ctx.fillRect(58, 54, 102, 16);
        ctx.fillStyle = gold;
        ctx.beginPath();
        ctx.moveTo(100, 58);
        ctx.lineTo(122, 42);
        ctx.lineTo(150, 36);
        ctx.lineTo(160, 40);
        ctx.lineTo(160, 62);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = sand;
        ctx.beginPath();
        ctx.moveTo(116, 62);
        ctx.lineTo(132, 48);
        ctx.lineTo(160, 46);
        ctx.lineTo(160, 62);
        ctx.closePath();
        ctx.fill();

        // Desert sand plain & sharp foreground shadows
        ctx.fillStyle = sand;
        ctx.fillRect(0, 68, SIZE, 92);
        ctx.fillStyle = gold;
        ctx.fillRect(0, 68, 72, 22);
        ctx.fillStyle = umber;
        ctx.beginPath();
        ctx.moveTo(0, 126);
        ctx.lineTo(74, 120);
        ctx.lineTo(102, 160);
        ctx.lineTo(0, 160);
        ctx.closePath();
        ctx.fill();

        // Geometric wooden pedestal block on left
        ctx.fillStyle = umber;
        ctx.fillRect(0, 88, 62, 72);
        ctx.fillStyle = rust;
        ctx.fillRect(0, 88, 62, 9);
        ctx.fillStyle = sand;
        ctx.fillRect(0, 88, 62, 2);

        // Gnarled bare olive tree rising from block
        ctx.fillStyle = umber;
        ctx.beginPath();
        ctx.moveTo(12, 92);
        ctx.lineTo(16, 22);
        ctx.lineTo(25, 22);
        ctx.lineTo(22, 92);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = umber;
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.moveTo(18, 46);
        ctx.quadraticCurveTo(44, 48, 72, 42);
        ctx.stroke();

        // Closed copper pocket watch covered in tiny ants
        fillEllipse(ctx, 20, 114, 12, 8.5, 0.2, rust);
        fillCircle(ctx, 20, 114, 3.5, gold);
        stippleArea(ctx, rng, 10, 108, 20, 12, 10, 1, [umber]);

        // Clock 1: melted over plinth corner
        ctx.fillStyle = silver;
        ctx.beginPath();
        ctx.ellipse(54, 92, 18, 9, 0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(60, 112, 11.5, 19, 0.08, 0, Math.PI * 2);
        ctx.fill();
        strokeArcBand(ctx, 60, 112, 10.5, 0, Math.PI * 2, 2, dusk);
        ctx.strokeStyle = umber;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(60, 110);
        ctx.lineTo(66, 119);
        ctx.moveTo(60, 110);
        ctx.lineTo(54, 105);
        ctx.stroke();
        // Watch winder knob
        fillCircle(ctx, 40, 88, 3, gold);

        // Clock 2: hanging limp over olive branch
        ctx.fillStyle = silver;
        ctx.beginPath();
        ctx.ellipse(56, 52, 11, 16, 0.15, 0, Math.PI * 2);
        ctx.fill();
        strokeArcBand(ctx, 56, 52, 9.5, 0, Math.PI * 2, 1.8, dusk);
        ctx.strokeStyle = umber;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(56, 52);
        ctx.lineTo(60, 60);
        ctx.moveTo(56, 52);
        ctx.lineTo(51, 48);
        ctx.stroke();

        // Central surreal sleeping profile creature & draped watch 3
        fillEllipse(ctx, 104, 124, 28, 12, -0.05, rust);
        fillEllipse(ctx, 98, 122, 20, 9, 0.1, umber);
        ctx.strokeStyle = silver;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(86, 124);
        ctx.quadraticCurveTo(96, 128, 104, 122);
        ctx.stroke();
        ctx.fillStyle = silver;
        ctx.beginPath();
        ctx.ellipse(104, 112, 23, 11, -0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(117, 123, 10, 9, 0.35, 0, Math.PI * 2);
        ctx.fill();
        strokeArcBand(ctx, 104, 112, 10.5, 0, Math.PI * 2, 1.8, dusk);
        ctx.strokeStyle = umber;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(104, 112);
        ctx.lineTo(114, 113);
        ctx.moveTo(104, 112);
        ctx.lineTo(99, 105);
        ctx.stroke();
      },
    },
    {
      id: 9,
      title: "Campbell's Soup Can",
      titleKu: 'قوتووی شۆربا',
      artist: 'Andy Warhol',
      artistKu: 'وارھۆڵ',
      difficulty: 1,
      palette: ['#f5f2eb', '#ce2424', '#9aa3ad', '#d9a72e', '#1a1a1f'],
      draw(ctx) {
        const [white, red, silver, gold, black] = this.palette;
        ctx.fillStyle = white;
        ctx.fillRect(0, 0, SIZE, SIZE);

        // Soft studio oval shadow under can
        fillEllipse(ctx, 80, 146, 42, 7.5, 0, silver);

        // Cylindrical soup can body
        ctx.fillStyle = red;
        ctx.fillRect(42, 26, 76, 56);
        ctx.fillStyle = white;
        ctx.fillRect(42, 82, 76, 54);

        // Bold pop-art contours
        ctx.fillStyle = black;
        ctx.fillRect(40, 26, 3, 110);
        ctx.fillRect(117, 26, 3, 110);

        // Metallic bottom rim
        fillEllipse(ctx, 80, 136, 39, 10, 0, black);
        fillEllipse(ctx, 80, 136, 37, 8, 0, silver);
        ctx.fillStyle = white;
        ctx.fillRect(42, 129, 76, 6);

        // Gold fleur-de-lis trim bands
        ctx.fillStyle = gold;
        ctx.fillRect(42, 80, 76, 5);
        ctx.fillRect(42, 124, 76, 4.5);
        for (let fx = 48; fx <= 112; fx += 10) {
          fillCircle(ctx, fx, 122, 2, gold);
        }
        ctx.fillStyle = black;
        ctx.fillRect(42, 128, 76, 2.5);

        // Metallic concentric top lid
        fillEllipse(ctx, 80, 26, 39, 11.5, 0, black);
        fillEllipse(ctx, 80, 26, 37, 9.5, 0, silver);
        fillEllipse(ctx, 80, 26, 30, 6, 0, white);
        fillEllipse(ctx, 80, 26, 24, 3.8, 0, silver);

        // Upper label curved banner & script stripe
        ctx.fillStyle = white;
        ctx.beginPath();
        ctx.moveTo(50, 46);
        ctx.quadraticCurveTo(80, 40, 110, 46);
        ctx.lineTo(108, 56);
        ctx.quadraticCurveTo(80, 50, 52, 56);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = black;
        ctx.fillRect(56, 48, 48, 2.5);
        ctx.fillStyle = white;
        ctx.fillRect(62, 60, 36, 4);

        // Center iconic gold seal medallion
        fillCircle(ctx, 80, 82, 13.5, black);
        fillCircle(ctx, 80, 82, 11.5, gold);
        fillCircle(ctx, 80, 82, 7.2, red);
        fillCircle(ctx, 80, 82, 3.4, gold);

        // Lower label typography blocks ("TOMATO / SOUP")
        ctx.fillStyle = red;
        ctx.fillRect(52, 99, 56, 9);
        ctx.fillStyle = black;
        ctx.fillRect(60, 111, 40, 8);
        ctx.fillStyle = white;
        for (let gx = 59; gx <= 99; gx += 9) {
          ctx.fillRect(gx, 99, 2, 9);
          ctx.fillRect(gx + 3, 111, 2, 8);
        }
      },
    },
    // =========================================================================
    // 6 BRAND-NEW ICONIC MASTERPIECES (10 - 15)
    // =========================================================================
    {
      id: 10,
      title: 'The Kiss',
      titleKu: 'ماچەکە',
      artist: 'Gustav Klimt',
      artistKu: 'کلیمت',
      difficulty: 3,
      palette: ['#d9a929', '#f5da70', '#3f6e34', '#c93a32', '#1d1815', '#ebd3b5'],
      draw(ctx, rng) {
        const [gold, brightGold, meadow, crimson, dark, skin] = this.palette;
        // Shimmering Byzantine golden leaf background
        ctx.fillStyle = gold;
        ctx.fillRect(0, 0, SIZE, SIZE);
        stippleArea(ctx, rng, 0, 0, SIZE, 145, 220, 2, [brightGold, gold]);

        // Flower-studded emerald precipice at bottom
        ctx.fillStyle = meadow;
        ctx.beginPath();
        ctx.moveTo(0, 132);
        ctx.quadraticCurveTo(60, 120, 132, 138);
        ctx.lineTo(160, 152);
        ctx.lineTo(160, 160);
        ctx.lineTo(0, 160);
        ctx.closePath();
        ctx.fill();
        for (let i = 0; i < 38; i++) {
          fillCircle(
            ctx,
            rng() * 145,
            132 + rng() * 26,
            1.8 + rng() * 1.4,
            [crimson, brightGold, skin][Math.floor(rng() * 3)]
          );
        }

        // Tall geometric robe of the man (left/top)
        ctx.fillStyle = brightGold;
        ctx.beginPath();
        ctx.moveTo(22, 142);
        ctx.quadraticCurveTo(20, 56, 54, 34);
        ctx.quadraticCurveTo(84, 24, 96, 52);
        ctx.lineTo(86, 146);
        ctx.closePath();
        ctx.fill();

        // Iconic black, gold & cream mosaic rectangles
        for (let i = 0; i < 55; i++) {
          const rx = 26 + rng() * 58;
          const ry = 44 + rng() * 94;
          const rw = 4 + rng() * 5;
          const rh = 7 + rng() * 9;
          ctx.fillStyle = [dark, brightGold, dark, skin, gold][Math.floor(rng() * 5)];
          ctx.fillRect(rx, ry, rw, rh);
        }

        // Kneeling woman's patterned spiral robe (right)
        ctx.fillStyle = gold;
        ctx.beginPath();
        ctx.moveTo(74, 146);
        ctx.quadraticCurveTo(70, 82, 86, 58);
        ctx.quadraticCurveTo(106, 58, 118, 86);
        ctx.lineTo(132, 148);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = dark;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Colorful crimson, meadow & gold spiral whorls on her gown
        for (const [cx, cy, c1] of [
          [94, 78, crimson], [108, 92, meadow], [92, 102, brightGold],
          [112, 114, crimson], [98, 126, meadow], [116, 134, brightGold],
        ]) {
          fillCircle(ctx, cx, cy, 5.5, c1);
          drawSwirl(ctx, cx, cy, 5, 1.5, 1.3, 1.4, dark);
        }

        // Embracing heads & crowns of ivy/flowers
        fillCircle(ctx, 68, 34, 12, dark); // man's hair
        fillEllipse(ctx, 74, 38, 10, 12, 0.3, skin); // man's jaw kissing cheek
        fillEllipse(ctx, 88, 48, 11, 13, -0.35, skin); // woman's tilted face
        // Soft closed eye & blush
        ctx.strokeStyle = dark;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(88, 47);
        ctx.lineTo(93, 49);
        ctx.stroke();
        fillCircle(ctx, 85, 51, 2.2, crimson);
        // Woman's chestnut hair crowned with gold blossoms
        fillEllipse(ctx, 97, 45, 9, 12, -0.3, dark);
        for (const [fx, fy] of [[92, 34], [99, 38], [62, 26], [70, 23]]) {
          fillCircle(ctx, fx, fy, 2.6, brightGold);
        }
        // Woman's tender hand resting on his neck
        fillEllipse(ctx, 80, 56, 8, 4, -0.2, skin);
      },
    },
    {
      id: 11,
      title: 'American Gothic',
      titleKu: 'گۆتیکی ئەمریکی',
      artist: 'Grant Wood',
      artistKu: 'گرانت وود',
      difficulty: 2,
      palette: ['#7fa4c9', '#f2eee4', '#384f36', '#212228', '#d9a47e', '#8c5332'],
      draw(ctx) {
        const [sky, house, tree, dark, skin, brown] = this.palette;
        // Clear blue Iowa sky
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, SIZE, 96);

        // Rounded green trees behind house
        fillCircle(ctx, 22, 62, 22, tree);
        fillCircle(ctx, 140, 56, 26, tree);
        fillCircle(ctx, 122, 74, 18, tree);

        // Classic white Carpenter Gothic farmhouse with steep gable
        ctx.fillStyle = house;
        ctx.beginPath();
        ctx.moveTo(26, 118);
        ctx.lineTo(26, 62);
        ctx.lineTo(80, 14);
        ctx.lineTo(134, 62);
        ctx.lineTo(134, 118);
        ctx.closePath();
        ctx.fill();
        // Steep roof trim & subtle siding lines
        ctx.strokeStyle = dark;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(20, 66);
        ctx.lineTo(80, 12);
        ctx.lineTo(140, 66);
        ctx.stroke();
        ctx.strokeStyle = sky;
        ctx.lineWidth = 1;
        for (let sx = 34; sx < 128; sx += 10) {
          ctx.beginPath();
          ctx.moveTo(sx, 62);
          ctx.lineTo(sx, 112);
          ctx.stroke();
        }
        // Iconic pointed Gothic arched upper window
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.moveTo(71, 64);
        ctx.lineTo(71, 44);
        ctx.quadraticCurveTo(80, 28, 89, 44);
        ctx.lineTo(89, 64);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = house;
        ctx.fillRect(79, 34, 2, 30);
        ctx.fillRect(71, 52, 18, 2);

        // Reddish-brown porch shadow strip behind shoulders
        ctx.fillStyle = brown;
        ctx.fillRect(0, 108, SIZE, 52);

        // Stern woman on left (dark dress & patterned apron)
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.moveTo(14, 160);
        ctx.quadraticCurveTo(18, 106, 52, 104);
        ctx.quadraticCurveTo(78, 106, 80, 160);
        ctx.closePath();
        ctx.fill();
        // White collar & oval cameo brooch
        fillEllipse(ctx, 52, 112, 10, 5, 0, house);
        fillCircle(ctx, 52, 114, 3, brown);
        // Pulled-back parted hair & stern face
        fillEllipse(ctx, 50, 76, 17, 20, 0, brown);
        fillEllipse(ctx, 52, 82, 13, 17, 0, skin);
        ctx.fillStyle = brown;
        ctx.beginPath();
        ctx.arc(52, 74, 15, Math.PI, Math.PI * 2);
        ctx.fill();
        fillCircle(ctx, 47, 81, 1.8, dark);
        fillCircle(ctx, 57, 81, 1.8, dark);
        ctx.fillStyle = brown;
        ctx.fillRect(48, 90, 9, 1.6);

        // Stern farmer on right (denim overalls, black coat)
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.moveTo(74, 160);
        ctx.quadraticCurveTo(76, 98, 108, 96);
        ctx.quadraticCurveTo(142, 98, 148, 160);
        ctx.closePath();
        ctx.fill();
        // White collarless shirt & blue overall bib
        ctx.fillStyle = house;
        ctx.fillRect(94, 102, 28, 32);
        ctx.fillStyle = sky;
        ctx.fillRect(92, 118, 32, 42);
        ctx.fillStyle = dark;
        ctx.fillRect(96, 118, 3, 42);
        ctx.fillRect(117, 118, 3, 42);

        // Farmer's balding oval face & round wire-rim spectacles
        fillEllipse(ctx, 108, 76, 15, 20, 0, skin);
        ctx.fillStyle = brown;
        ctx.fillRect(94, 62, 6, 10);
        ctx.fillRect(116, 62, 6, 10);
        ctx.strokeStyle = dark;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(102, 74, 4.5, 0, Math.PI * 2);
        ctx.moveTo(106.5, 74);
        ctx.lineTo(109.5, 74);
        ctx.moveTo(118.5, 74);
        ctx.arc(114, 74, 4.5, 0, Math.PI * 2);
        ctx.stroke();
        fillCircle(ctx, 102, 74, 1.5, dark);
        fillCircle(ctx, 114, 74, 1.5, dark);
        ctx.fillStyle = brown;
        ctx.fillRect(102, 86, 12, 1.8);

        // Iconic gleaming 3-pronged pitchfork standing vertically in front
        ctx.strokeStyle = dark;
        ctx.lineWidth = 4.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(86, 160);
        ctx.lineTo(86, 98);
        ctx.moveTo(74, 124);
        ctx.quadraticCurveTo(86, 138, 98, 124);
        ctx.moveTo(74, 124);
        ctx.lineTo(74, 98);
        ctx.moveTo(98, 124);
        ctx.lineTo(98, 98);
        ctx.stroke();
        ctx.strokeStyle = house;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(86, 134);
        ctx.lineTo(86, 98);
        ctx.moveTo(74, 124);
        ctx.quadraticCurveTo(86, 138, 98, 124);
        ctx.moveTo(74, 124);
        ctx.lineTo(74, 98);
        ctx.moveTo(98, 124);
        ctx.lineTo(98, 98);
        ctx.stroke();
      },
    },
    {
      id: 12,
      title: 'Impression, Sunrise',
      titleKu: 'تێڕوانین، خۆرهەڵاتن',
      artist: 'Claude Monet',
      artistKu: 'مۆنێ',
      difficulty: 2,
      palette: ['#768c9b', '#a8b7ba', '#eb632e', '#f2a463', '#495a66', '#212b36'],
      draw(ctx, rng) {
        const [slate, mist, sunOrange, peach, harbor, dark] = this.palette;
        // Misty Le Havre harbor sky
        ctx.fillStyle = slate;
        ctx.fillRect(0, 0, SIZE, 80);
        ctx.fillStyle = mist;
        ctx.fillRect(0, 26, SIZE, 54);
        impastoDabs(ctx, rng, 0, 0, SIZE, 74, 110, 14, 2.8, [slate, mist, peach], () => 0);

        // Soft glowing peach horizon haze behind fiery sun
        fillEllipse(ctx, 110, 56, 36, 18, 0, peach);

        // Distant foggy industrial cranes, masts & smokestacks
        ctx.fillStyle = harbor;
        ctx.fillRect(0, 62, 160, 14);
        for (const [mx, mh, mw] of [
          [16, 28, 3], [28, 36, 2], [44, 24, 4], [58, 30, 2],
          [74, 22, 3], [134, 26, 3], [148, 32, 2],
        ]) {
          ctx.fillRect(mx, 64 - mh, mw, mh);
        }
        // Subtle billowing smoke plume
        fillEllipse(ctx, 22, 32, 14, 5, -0.2, slate);
        fillEllipse(ctx, 64, 34, 16, 4, -0.1, mist);

        // Rippling foggy sea reflection plane
        ctx.fillStyle = slate;
        ctx.fillRect(0, 74, SIZE, 86);
        impastoDabs(ctx, rng, 0, 74, SIZE, 86, 160, 14, 2.5, [slate, mist, harbor], () => 0);

        // Blazing fiery coral-orange sun disc
        fillCircle(ctx, 110, 50, 11.5, sunOrange);

        // Iconic broken orange reflection dashes shimmering across water
        for (let y = 78; y < 156; y += 5) {
          const w = 10 + (y - 78) * 0.16 + rng() * 14;
          const x = 110 - w * 0.5 + (rng() - 0.5) * 6;
          ctx.fillStyle = y % 10 === 0 ? sunOrange : peach;
          ctx.fillRect(x, y, w, 2.8);
        }

        // Foreground silhouette rowboat with standing oarsman
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.moveTo(46, 116);
        ctx.quadraticCurveTo(68, 126, 94, 116);
        ctx.lineTo(86, 124);
        ctx.quadraticCurveTo(68, 130, 52, 124);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(66, 100, 6, 18);
        fillCircle(ctx, 69, 97, 3.2, dark);
        ctx.strokeStyle = dark;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(72, 106);
        ctx.lineTo(84, 124);
        ctx.stroke();

        // Distant faint second rowboat
        ctx.fillStyle = harbor;
        ctx.beginPath();
        ctx.moveTo(22, 96);
        ctx.quadraticCurveTo(36, 101, 50, 96);
        ctx.lineTo(44, 101);
        ctx.lineTo(26, 101);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(34, 88, 3.5, 9);
      },
    },
    {
      id: 13,
      title: 'Nighthawks',
      titleKu: 'باڵندەکانی شەو',
      artist: 'Edward Hopper',
      artistKu: 'ئێدوارد هۆپەر',
      difficulty: 2,
      palette: ['#132026', '#2c4c47', '#e8d97c', '#9c4e24', '#c9382e', '#d9d5c5'],
      draw(ctx) {
        const [night, teal, glow, mahogany, redDress, pale] = this.palette;
        // Dark nocturnal street & deep shadow buildings
        ctx.fillStyle = night;
        ctx.fillRect(0, 0, SIZE, SIZE);

        // Background dim brick storefronts across street
        ctx.fillStyle = mahogany;
        ctx.fillRect(0, 26, 160, 44);
        ctx.fillStyle = teal;
        ctx.fillRect(0, 32, 160, 6);
        for (let wx = 8; wx < 156; wx += 18) {
          ctx.fillStyle = night;
          ctx.fillRect(wx, 44, 11, 20);
        }

        // Angled sidewalk apron catching spilled neon glow
        ctx.fillStyle = teal;
        ctx.beginPath();
        ctx.moveTo(0, 126);
        ctx.lineTo(160, 118);
        ctx.lineTo(160, 160);
        ctx.lineTo(0, 160);
        ctx.closePath();
        ctx.fill();
        // Spilled yellow light wedge onto sidewalk
        ctx.fillStyle = glow;
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.moveTo(30, 126);
        ctx.lineTo(144, 118);
        ctx.lineTo(136, 148);
        ctx.lineTo(12, 154);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;

        // Glowing corner diner facade ("PHILLIES")
        ctx.fillStyle = night;
        ctx.fillRect(28, 34, 122, 16);
        ctx.fillStyle = glow;
        ctx.fillRect(34, 38, 92, 6);
        ctx.fillStyle = redDress;
        ctx.fillRect(108, 38, 16, 6);

        // Huge fluorescent yellow-green corner plate glass window
        ctx.fillStyle = glow;
        ctx.fillRect(30, 52, 116, 66);

        // Warm mahogany back wall & silver coffee urns
        ctx.fillStyle = mahogany;
        ctx.fillRect(30, 64, 116, 20);
        ctx.fillStyle = pale;
        ctx.fillRect(54, 62, 10, 18);
        ctx.fillRect(68, 62, 10, 18);

        // Triangular mahogany counter wrapping corner
        ctx.fillStyle = mahogany;
        ctx.beginPath();
        ctx.moveTo(34, 108);
        ctx.lineTo(66, 86);
        ctx.lineTo(136, 86);
        ctx.lineTo(144, 108);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = pale;
        ctx.fillRect(64, 86, 72, 3);

        // Server in crisp white cap & apron behind counter
        ctx.fillStyle = pale;
        ctx.fillRect(88, 72, 11, 16);
        fillCircle(ctx, 93.5, 67, 4, pale);

        // Couple sitting together (fedora man + woman in vivid red dress)
        ctx.fillStyle = night;
        ctx.fillRect(106, 76, 11, 24);
        fillCircle(ctx, 111.5, 71, 4, pale);
        ctx.fillStyle = night;
        ctx.fillRect(105, 66, 13, 3); // fedora brim

        ctx.fillStyle = redDress;
        ctx.fillRect(120, 76, 12, 24);
        fillCircle(ctx, 126, 71, 4, pale);
        ctx.fillStyle = mahogany;
        ctx.fillRect(122, 66, 8, 5);

        // Solitary patron in dark suit & fedora seated on left
        ctx.fillStyle = night;
        ctx.fillRect(48, 78, 12, 26);
        fillCircle(ctx, 54, 73, 4, pale);
        ctx.fillStyle = night;
        ctx.fillRect(48, 68, 12, 3);

        // Iconic green-teal lower base & vertical window mullion posts
        ctx.fillStyle = teal;
        ctx.fillRect(28, 112, 122, 12);
        ctx.fillStyle = night;
        ctx.fillRect(28, 50, 4, 74);
        ctx.fillRect(78, 50, 3, 62);
        ctx.fillRect(144, 50, 6, 74);
      },
    },
    {
      id: 14,
      title: 'Water Lilies & Bridge',
      titleKu: 'گوڵەنیلوفەر و پردەکە',
      artist: 'Claude Monet',
      artistKu: 'مۆنێ',
      difficulty: 2,
      palette: ['#244b4d', '#49807a', '#8db89d', '#2f5e34', '#f2a2b3', '#f5f2e6'],
      draw(ctx, rng) {
        const [deepPond, tealWater, sageBridge, willow, pink, cream] = this.palette;
        // Dense sunlit Giverny willow backdrop
        ctx.fillStyle = willow;
        ctx.fillRect(0, 0, SIZE, 74);
        impastoDabs(ctx, rng, 0, 0, SIZE, 74, 150, 12, 2.8, [willow, sageBridge, deepPond], () => Math.PI * 0.5 + (rng() - 0.5) * 0.18);

        // Calm shimmering water lily pond
        ctx.fillStyle = deepPond;
        ctx.fillRect(0, 68, SIZE, 92);
        impastoDabs(ctx, rng, 0, 68, SIZE, 92, 180, 14, 2.6, [tealWater, deepPond, sageBridge, cream], () => (rng() - 0.5) * 0.08);

        // Hanging weeping willow curtains on sides
        for (let wx = 4; wx < 34; wx += 5) {
          ctx.strokeStyle = wx % 2 === 0 ? sageBridge : willow;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(wx, 0);
          ctx.lineTo(wx + 2, 60 + rng() * 34);
          ctx.stroke();
        }
        for (let wx = 128; wx < 158; wx += 5) {
          ctx.strokeStyle = wx % 2 === 0 ? willow : sageBridge;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(wx, 0);
          ctx.lineTo(wx - 2, 54 + rng() * 34);
          ctx.stroke();
        }

        // Iconic arched pale-sage Japanese footbridge spanning pond
        ctx.strokeStyle = deepPond;
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.moveTo(-6, 78);
        ctx.quadraticCurveTo(80, 32, 166, 78);
        ctx.stroke();

        ctx.strokeStyle = sageBridge;
        ctx.lineWidth = 6.5;
        ctx.beginPath();
        ctx.moveTo(-6, 78);
        ctx.quadraticCurveTo(80, 32, 166, 78);
        ctx.moveTo(-6, 56);
        ctx.quadraticCurveTo(80, 12, 166, 56);
        ctx.stroke();

        // Vertical bridge railings
        ctx.strokeStyle = sageBridge;
        ctx.lineWidth = 2.8;
        for (let bx = 8; bx < 156; bx += 14) {
          const t = bx / 160;
          const yBot = (1 - t) * (1 - t) * 78 + 2 * (1 - t) * t * 32 + t * t * 78;
          ctx.beginPath();
          ctx.moveTo(bx, yBot);
          ctx.lineTo(bx, yBot - 22);
          ctx.stroke();
        }
        // Top highlight on handrail
        ctx.strokeStyle = cream;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-6, 54);
        ctx.quadraticCurveTo(80, 10, 166, 54);
        ctx.stroke();

        // Floating lily pad clusters & pink/cream blossoms across lower pond
        for (let i = 0; i < 48; i++) {
          const lx = 6 + rng() * 148;
          const ly = 90 + rng() * 64;
          const rw = 5 + rng() * 9;
          const rh = 2.2 + rng() * 2.8;
          fillEllipse(ctx, lx, ly, rw, rh, 0, rng() > 0.35 ? willow : sageBridge);
          if (rng() > 0.62) {
            fillEllipse(ctx, lx, ly - 1.5, 3.2, 2.2, 0, rng() > 0.45 ? pink : cream);
          }
        }
      },
    },
    {
      id: 15,
      title: 'The Birth of Venus',
      titleKu: 'لەدایکبوونی ڤینوس',
      artist: 'Sandro Botticelli',
      artistKu: 'بۆتیچێلی',
      difficulty: 3,
      palette: ['#b5dce0', '#589e9e', '#edd0b0', '#d16d30', '#e38ca1', '#9c7847'],
      draw(ctx, rng) {
        const [sky, sea, skin, hair, rose, shellGold] = this.palette;
        // Pale classical Mediterranean sky & sunlit turquoise sea
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, SIZE, 74);
        ctx.fillStyle = sea;
        ctx.fillRect(0, 74, SIZE, 86);

        // Subtle classical V-shaped sea wave ripples
        ctx.strokeStyle = sky;
        ctx.lineWidth = 1.8;
        for (let y = 84; y < 156; y += 9) {
          for (let x = 8 + (y % 18); x < 152; x += 24) {
            ctx.beginPath();
            ctx.moveTo(x - 5, y);
            ctx.lineTo(x, y + 3);
            ctx.lineTo(x + 5, y);
            ctx.stroke();
          }
        }

        // Far shore headland on right
        ctx.fillStyle = shellGold;
        ctx.beginPath();
        ctx.moveTo(118, 76);
        ctx.quadraticCurveTo(136, 56, 160, 52);
        ctx.lineTo(160, 96);
        ctx.lineTo(126, 86);
        ctx.closePath();
        ctx.fill();

        // Billowing rose floral cloak carried by Hora on right
        ctx.fillStyle = rose;
        ctx.beginPath();
        ctx.moveTo(96, 68);
        ctx.quadraticCurveTo(128, 38, 152, 54);
        ctx.quadraticCurveTo(142, 92, 108, 126);
        ctx.quadraticCurveTo(100, 98, 96, 68);
        ctx.closePath();
        ctx.fill();

        // Fluted golden scallop shell floating on waves
        ctx.fillStyle = shellGold;
        ctx.beginPath();
        ctx.ellipse(78, 128, 44, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = skin;
        ctx.beginPath();
        ctx.ellipse(78, 124, 38, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = shellGold;
        ctx.lineWidth = 2.2;
        for (let a = -0.9; a <= 0.9; a += 0.3) {
          ctx.beginPath();
          ctx.moveTo(78, 144);
          ctx.lineTo(78 + Math.sin(a) * 44, 128 - Math.cos(a) * 16);
          ctx.stroke();
        }
        // Foam curls lapping shell edge
        for (const [fx, fy] of [[36, 132], [50, 140], [72, 144], [96, 142], [116, 134]]) {
          fillCircle(ctx, fx, fy, 4, sky);
        }

        // Graceful classical silhouette of Venus standing on shell
        ctx.fillStyle = hair;
        ctx.beginPath();
        ctx.moveTo(64, 34);
        ctx.quadraticCurveTo(36, 52, 34, 96);
        ctx.quadraticCurveTo(48, 86, 62, 66);
        ctx.closePath();
        ctx.fill();

        // Luminous figure draped tastefully in flowing auburn locks
        fillEllipse(ctx, 76, 36, 9, 11.5, -0.1, skin); // head
        ctx.fillStyle = hair;
        ctx.beginPath();
        ctx.arc(76, 33, 10, Math.PI * 0.95, Math.PI * 2.05);
        ctx.fill();
        fillEllipse(ctx, 75, 66, 11, 22, -0.05, skin); // torso
        ctx.fillStyle = skin;
        ctx.fillRect(67, 82, 7.5, 42); // left leg
        ctx.fillRect(77, 84, 7.5, 40); // right leg

        // Sweeping golden-copper hair ribbons billowing over shoulder & waist
        ctx.strokeStyle = hair;
        ctx.lineWidth = 4.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(70, 38);
        ctx.bezierCurveTo(48, 56, 50, 82, 78, 88);
        ctx.moveTo(68, 42);
        ctx.bezierCurveTo(40, 48, 30, 72, 26, 90);
        ctx.stroke();

        // Floating wind-blown pink rose petals & Zephyrus breeze on left
        for (const [px, py] of [[18, 22], [28, 36], [14, 52], [38, 26], [24, 68], [46, 48], [16, 80]]) {
          fillCircle(ctx, px, py, 2.8, rose);
          fillCircle(ctx, px + 1, py - 1, 1.1, sky);
        }
        // Subtle wind lines from upper left
        ctx.strokeStyle = sky;
        ctx.lineWidth = 1.6;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(0, 26 + i * 16);
          ctx.quadraticCurveTo(22, 20 + i * 16, 44, 30 + i * 16);
          ctx.stroke();
        }
        stippleArea(ctx, rng, 0, 0, SIZE, 74, 30, 1, [sky, skin]);
      },
    },
  ];

  // Quantize every pixel of each masterpiece strictly to its exact palette
  function buildPaintingCache() {
    const off = document.createElement('canvas');
    off.width = SIZE;
    off.height = SIZE;
    const ctx = off.getContext('2d', { willReadFrequently: true });

    for (const p of PAINTINGS) {
      const rng = mulberry32(1337 + p.id * 9973);
      ctx.clearRect(0, 0, SIZE, SIZE);
      p.draw(ctx, rng);
      const imgData = ctx.getImageData(0, 0, SIZE, SIZE);
      const data = imgData.data;
      const rgbPalette = p.palette.map(hexToRgb);

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        let bestIdx = 0;
        let bestDist = Infinity;
        for (let j = 0; j < rgbPalette.length; j++) {
          const dr = r - rgbPalette[j][0];
          const dg = g - rgbPalette[j][1];
          const db = b - rgbPalette[j][2];
          const d2 = dr * dr + dg * dg + db * db;
          if (d2 < bestDist) {
            bestDist = d2;
            bestIdx = j;
          }
        }
        const chosen = rgbPalette[bestIdx];
        data[i] = chosen[0];
        data[i + 1] = chosen[1];
        data[i + 2] = chosen[2];
        data[i + 3] = 255;
      }

      ctx.putImageData(imgData, 0, 0);
      p.imageData = imgData;
      p.rgbPalette = rgbPalette;
      p.dataUrl = off.toDataURL('image/png');
    }
  }

  window.SHARA_DATA = {
    SIZE,
    PAINTINGS,
    WORDS,
    FREE_PALETTE,
    buildPaintingCache,
  };
})();

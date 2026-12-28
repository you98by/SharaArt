(() => {
  'use strict';

  const SIZE = 160;
  const TOTAL_PIXELS = SIZE * SIZE;
  const DIST_THRESHOLD = 260;
  const SCORE_THROTTLE_MS = 200;
  const GRID_ACTIVE_MS = 4000;
  const GRID_COOLDOWN_MS = 10000;
  const RAW_BG_HEX = '#e6e2d8';
  const MAX_SNAPSHOT_LEN = 74000;

  const STORAGE_BEST_KEY = 'sloppyForgeries_bestScores_v1';
  const STORAGE_PREFS_KEY = 'sloppyForgeries_prefs_v1';

  const BRUSHES = [
    { name: 'Medium', key: 'Q', radius: 4 },
    { name: 'Big', key: 'W', radius: 10 },
    { name: 'Too Big', key: 'E', radius: 24 },
  ];
  const TINY_BRUSH = { name: 'Tiny', key: 'T', radius: 2 };

  // Precompute circular pixel brush offset masks once
  function makeBrushMask(radius) {
    const offsets = [];
    const r2 = radius * radius + radius * 0.25;
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (dx * dx + dy * dy <= r2) {
          offsets.push(dx, dy);
        }
      }
    }
    return new Int16Array(offsets);
  }

  const BRUSH_MASKS = BRUSHES.map((b) => makeBrushMask(b.radius));
  const TINY_MASK = makeBrushMask(TINY_BRUSH.radius);

  function hexToRgb(hex) {
    const v = parseInt(hex.slice(1), 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  // =========================================================================
  // Procedural Masterpieces (160x160, 5-6 exact palette colors each)
  // =========================================================================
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

  const PAINTINGS = [
    {
      id: 0,
      title: 'The Starry Swirl',
      artist: 'After Van Gogh',
      palette: ['#132347', '#2c5ea8', '#8eb8e5', '#f4c842', '#0d171c', '#b97d3b'],
      draw(ctx) {
        const [navy, cobalt, ice, gold, dark, ochre] = this.palette;
        ctx.fillStyle = navy;
        ctx.fillRect(0, 0, SIZE, SIZE);

        // Cobalt atmospheric streaks
        for (let y = 10; y < 108; y += 14) {
          ctx.fillStyle = cobalt;
          ctx.fillRect(0, y, SIZE, 6);
        }

        // Big swirling sky eddy
        strokeArcBand(ctx, 56, 56, 26, Math.PI * 0.8, Math.PI * 1.95, 7, cobalt);
        strokeArcBand(ctx, 56, 56, 17, Math.PI * 0.65, Math.PI * 1.75, 5, ice);
        strokeArcBand(ctx, 92, 62, 22, -Math.PI * 0.1, Math.PI * 0.9, 6, cobalt);
        strokeArcBand(ctx, 92, 62, 13, 0, Math.PI * 0.85, 4, ice);
        strokeArcBand(ctx, 20, 38, 20, -Math.PI * 0.4, Math.PI * 0.5, 5, ice);
        strokeArcBand(ctx, 114, 90, 26, Math.PI, Math.PI * 1.85, 5, cobalt);

        // Glowing stars with dashed halos
        const stars = [
          [22, 22, 5, 11],
          [56, 20, 4, 9],
          [82, 34, 4, 10],
          [46, 78, 3, 8],
          [104, 18, 3, 7],
          [70, 56, 3, 8],
        ];
        for (const [sx, sy, sr, hr] of stars) {
          strokeArcBand(ctx, sx, sy, hr, 0.2, 2.2, 2.5, ice);
          strokeArcBand(ctx, sx, sy, hr, 3.3, 5.4, 2.5, ice);
          fillCircle(ctx, sx, sy, sr + 2, ice);
          fillCircle(ctx, sx, sy, sr, gold);
        }

        // Crescent moon upper right
        strokeArcBand(ctx, 132, 30, 21, 0, Math.PI * 1.7, 3, ice);
        fillCircle(ctx, 132, 30, 14, gold);
        fillCircle(ctx, 125, 27, 11, navy);
        fillCircle(ctx, 122, 28, 7, cobalt);

        // Rolling hills
        ctx.fillStyle = cobalt;
        ctx.beginPath();
        ctx.moveTo(0, 118);
        ctx.quadraticCurveTo(45, 92, 92, 112);
        ctx.quadraticCurveTo(130, 96, 160, 108);
        ctx.lineTo(160, 160);
        ctx.lineTo(0, 160);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = navy;
        ctx.beginPath();
        ctx.moveTo(0, 126);
        ctx.quadraticCurveTo(55, 106, 108, 122);
        ctx.quadraticCurveTo(138, 112, 160, 120);
        ctx.lineTo(160, 160);
        ctx.lineTo(0, 160);
        ctx.closePath();
        ctx.fill();

        // Village & steeple bottom right
        ctx.fillStyle = ochre;
        ctx.fillRect(62, 132, 16, 14);
        ctx.fillRect(82, 128, 14, 18);
        ctx.fillRect(108, 134, 18, 14);
        ctx.fillRect(130, 130, 18, 18);
        ctx.fillStyle = dark;
        ctx.fillRect(60, 130, 20, 4);
        ctx.fillRect(80, 126, 18, 4);
        ctx.fillRect(106, 132, 22, 4);
        ctx.fillRect(128, 128, 22, 4);
        // Church steeple
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.moveTo(96, 146);
        ctx.lineTo(96, 118);
        ctx.lineTo(100, 96);
        ctx.lineTo(104, 118);
        ctx.lineTo(104, 146);
        ctx.closePath();
        ctx.fill();

        // Warm lit windows
        ctx.fillStyle = gold;
        for (const [wx, wy] of [[66, 136], [72, 136], [87, 133], [113, 138], [120, 138], [135, 135], [141, 135]]) {
          ctx.fillRect(wx, wy, 4, 4);
        }

        // Tall flame-shaped foreground cypress tree
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.moveTo(18, 160);
        ctx.quadraticCurveTo(10, 110, 22, 68);
        ctx.quadraticCurveTo(19, 36, 32, 14);
        ctx.quadraticCurveTo(40, 38, 36, 62);
        ctx.quadraticCurveTo(49, 98, 41, 160);
        ctx.closePath();
        ctx.fill();
        strokeArcBand(ctx, 29, 78, 30, 1.8, 2.7, 3, ochre);
      },
    },
    {
      id: 1,
      title: 'The Shouting Bridge',
      artist: 'After Munch',
      palette: ['#df4e26', '#f3ae3b', '#1c2d4a', '#a86d38', '#e7cfa8', '#1b1b24'],
      draw(ctx) {
        const [red, yellow, blue, brown, cream, dark] = this.palette;
        // Wavy sunset sky
        const bands = [
          [0, 18, red],
          [14, 18, yellow],
          [28, 16, red],
          [40, 14, yellow],
          [50, 16, red],
          [60, 14, yellow],
        ];
        for (const [y0, h, c] of bands) {
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.moveTo(0, y0);
          for (let x = 0; x <= SIZE; x += 20) {
            ctx.lineTo(x, y0 + Math.sin(x / 18 + y0 * 0.1) * 6);
          }
          ctx.lineTo(SIZE, y0 + h + 8);
          ctx.lineTo(0, y0 + h + 8);
          ctx.closePath();
          ctx.fill();
        }

        // Swirling dark fjord
        ctx.fillStyle = blue;
        ctx.beginPath();
        ctx.moveTo(0, 68);
        ctx.quadraticCurveTo(60, 56, 120, 70);
        ctx.lineTo(160, 64);
        ctx.lineTo(160, 160);
        ctx.lineTo(0, 160);
        ctx.closePath();
        ctx.fill();

        // Warm sunset reflection streaks in water
        ctx.fillStyle = yellow;
        ctx.fillRect(92, 74, 34, 4);
        ctx.fillStyle = red;
        ctx.fillRect(80, 82, 46, 5);
        ctx.fillStyle = yellow;
        ctx.fillRect(102, 92, 28, 4);

        // Diagonal wooden bridge deck
        ctx.fillStyle = brown;
        ctx.beginPath();
        ctx.moveTo(0, 42);
        ctx.lineTo(160, 118);
        ctx.lineTo(160, 160);
        ctx.lineTo(0, 160);
        ctx.closePath();
        ctx.fill();

        // Plank shadows
        ctx.strokeStyle = dark;
        ctx.lineWidth = 3;
        for (let i = 0; i < 6; i++) {
          ctx.beginPath();
          ctx.moveTo(0, 54 + i * 18);
          ctx.lineTo(160, 128 + i * 16);
          ctx.stroke();
        }

        // Bridge railings
        ctx.strokeStyle = dark;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(0, 30);
        ctx.lineTo(160, 110);
        ctx.stroke();
        ctx.strokeStyle = cream;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 28);
        ctx.lineTo(160, 108);
        ctx.stroke();

        // Two distant shadowy walkers
        for (const [fx, fy] of [[18, 36], [30, 42]]) {
          fillCircle(ctx, fx, fy, 4, dark);
          ctx.fillStyle = dark;
          ctx.fillRect(fx - 3, fy + 4, 6, 18);
        }

        // Iconic undulating screaming figure
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.moveTo(48, 160);
        ctx.quadraticCurveTo(56, 124, 64, 104);
        ctx.lineTo(96, 104);
        ctx.quadraticCurveTo(106, 124, 114, 160);
        ctx.closePath();
        ctx.fill();

        // Cupped arms & hands
        ctx.strokeStyle = cream;
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(61, 122);
        ctx.lineTo(62, 88);
        ctx.moveTo(99, 122);
        ctx.lineTo(98, 88);
        ctx.stroke();

        ctx.strokeStyle = dark;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(57, 132);
        ctx.lineTo(59, 112);
        ctx.moveTo(103, 132);
        ctx.lineTo(101, 112);
        ctx.stroke();

        // Skull-like oval head
        fillEllipse(ctx, 80, 82, 18, 23, 0, cream);
        fillEllipse(ctx, 73, 76, 4, 5, 0, dark);
        fillEllipse(ctx, 87, 76, 4, 5, 0, dark);
        // Screaming O mouth
        fillEllipse(ctx, 80, 93, 5, 8, 0, dark);
        // Cheek hollow lines
        ctx.strokeStyle = brown;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(69, 84);
        ctx.lineTo(71, 95);
        ctx.moveTo(91, 84);
        ctx.lineTo(89, 95);
        ctx.stroke();
      },
    },
    {
      id: 2,
      title: 'The Enigmatic Smile',
      artist: 'After Da Vinci',
      palette: ['#7d998d', '#8a6c47', '#2f1f14', '#dfa97d', '#a87148', '#1e2421'],
      draw(ctx) {
        const [sage, earth, hair, skin, shade, robe] = this.palette;
        // Misty sky
        ctx.fillStyle = sage;
        ctx.fillRect(0, 0, SIZE, 88);

        // Distant mountains
        ctx.fillStyle = earth;
        ctx.beginPath();
        ctx.moveTo(0, 62);
        ctx.lineTo(24, 42);
        ctx.lineTo(48, 56);
        ctx.lineTo(116, 52);
        ctx.lineTo(138, 36);
        ctx.lineTo(160, 56);
        ctx.lineTo(160, 108);
        ctx.lineTo(0, 108);
        ctx.closePath();
        ctx.fill();

        // Lower hazy hills
        ctx.fillStyle = hair;
        ctx.fillRect(0, 96, SIZE, 64);
        ctx.fillStyle = earth;
        ctx.beginPath();
        ctx.moveTo(0, 88);
        ctx.quadraticCurveTo(35, 76, 160, 90);
        ctx.lineTo(160, 110);
        ctx.lineTo(0, 110);
        ctx.closePath();
        ctx.fill();

        // Back veil & hair mass
        fillEllipse(ctx, 80, 64, 34, 40, 0, robe);
        ctx.fillStyle = robe;
        ctx.fillRect(46, 62, 68, 58);

        // Dark Renaissance robe & shoulders
        ctx.fillStyle = robe;
        ctx.beginPath();
        ctx.moveTo(20, 160);
        ctx.quadraticCurveTo(28, 104, 58, 98);
        ctx.lineTo(102, 98);
        ctx.quadraticCurveTo(132, 104, 140, 160);
        ctx.closePath();
        ctx.fill();

        // Sleeves highlight
        fillEllipse(ctx, 42, 134, 16, 26, 0.25, earth);
        fillEllipse(ctx, 118, 134, 16, 26, -0.25, earth);

        // Neck & decollete
        fillEllipse(ctx, 80, 104, 24, 16, 0, shade);
        fillEllipse(ctx, 80, 100, 18, 12, 0, skin);
        ctx.fillStyle = skin;
        ctx.fillRect(70, 78, 20, 22);

        // Hair framing face
        fillEllipse(ctx, 80, 56, 28, 32, 0, hair);

        // Luminous face
        fillEllipse(ctx, 80, 60, 20, 26, 0, skin);
        // Side jaw shadow
        fillEllipse(ctx, 92, 66, 9, 18, 0.2, shade);
        fillEllipse(ctx, 79, 59, 16, 22, 0, skin);

        // Parted top veil
        ctx.fillStyle = robe;
        ctx.beginPath();
        ctx.arc(80, 44, 24, Math.PI, Math.PI * 2);
        ctx.fill();

        // Eyes & subtle shadow
        fillEllipse(ctx, 72, 56, 4, 2.5, 0, shade);
        fillEllipse(ctx, 88, 56, 4, 2.5, 0, shade);
        fillCircle(ctx, 72, 56, 2, robe);
        fillCircle(ctx, 88, 56, 2, robe);

        // Nose bridge shade
        ctx.fillStyle = shade;
        ctx.fillRect(78, 56, 4, 12);
        ctx.fillRect(76, 66, 8, 3);

        // Iconic enigmatic subtle smile
        ctx.strokeStyle = hair;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(80, 68, 8, 0.25 * Math.PI, 0.78 * Math.PI);
        ctx.stroke();

        // Folded hands resting at bottom
        fillEllipse(ctx, 76, 140, 20, 9, 0.1, shade);
        fillEllipse(ctx, 82, 137, 19, 8, -0.1, skin);
        fillEllipse(ctx, 68, 142, 14, 7, 0.15, skin);
      },
    },
    {
      id: 3,
      title: 'Pearl & Turban',
      artist: 'After Vermeer',
      palette: ['#111216', '#1e56a0', '#cfa030', '#ecc5a4', '#a86e50', '#f4f1ea'],
      draw(ctx) {
        const [black, blue, gold, lightSkin, shadeSkin, pearl] = this.palette;
        ctx.fillStyle = black;
        ctx.fillRect(0, 0, SIZE, SIZE);

        // Trailing yellow turban tail down the back
        ctx.fillStyle = gold;
        ctx.beginPath();
        ctx.moveTo(96, 44);
        ctx.quadraticCurveTo(132, 62, 136, 120);
        ctx.lineTo(116, 128);
        ctx.quadraticCurveTo(108, 88, 92, 62);
        ctx.closePath();
        ctx.fill();

        // Blue shadow crease inside tail
        ctx.fillStyle = blue;
        ctx.beginPath();
        ctx.moveTo(102, 56);
        ctx.quadraticCurveTo(122, 82, 122, 118);
        ctx.lineTo(114, 116);
        ctx.quadraticCurveTo(110, 82, 96, 62);
        ctx.closePath();
        ctx.fill();

        // Coat shoulders (mustard ochre)
        ctx.fillStyle = gold;
        ctx.beginPath();
        ctx.moveTo(26, 160);
        ctx.quadraticCurveTo(40, 110, 74, 106);
        ctx.lineTo(106, 114);
        ctx.quadraticCurveTo(128, 126, 136, 160);
        ctx.closePath();
        ctx.fill();

        // Coat shadow fold
        ctx.fillStyle = shadeSkin;
        ctx.beginPath();
        ctx.moveTo(78, 112);
        ctx.lineTo(102, 160);
        ctx.lineTo(136, 160);
        ctx.lineTo(116, 118);
        ctx.closePath();
        ctx.fill();

        // Crisp white collar peek
        ctx.fillStyle = pearl;
        ctx.beginPath();
        ctx.moveTo(64, 108);
        ctx.lineTo(94, 112);
        ctx.lineTo(80, 138);
        ctx.closePath();
        ctx.fill();

        // Neck shadow
        ctx.fillStyle = shadeSkin;
        ctx.fillRect(62, 82, 34, 30);
        fillEllipse(ctx, 69, 98, 10, 16, -0.1, lightSkin);

        // Head base & royal blue turban
        fillEllipse(ctx, 82, 54, 38, 34, -0.15, blue);
        // Yellow turban wrap band
        strokeArcBand(ctx, 80, 56, 33, -Math.PI * 0.85, -Math.PI * 0.1, 10, gold);
        strokeArcBand(ctx, 78, 56, 26, -Math.PI * 0.9, -Math.PI * 0.25, 8, blue);

        // Luminous face turned over shoulder
        fillEllipse(ctx, 66, 68, 22, 27, -0.1, lightSkin);
        // Soft jaw & cheek shadow on right side
        fillEllipse(ctx, 82, 74, 12, 20, 0.15, shadeSkin);
        fillEllipse(ctx, 61, 66, 15, 22, -0.05, lightSkin);

        // Expressive eyes
        fillEllipse(ctx, 56, 62, 4, 3, 0, shadeSkin);
        fillEllipse(ctx, 72, 62, 4, 3, 0, shadeSkin);
        fillCircle(ctx, 55, 62, 2.5, black);
        fillCircle(ctx, 71, 62, 2.5, black);
        fillCircle(ctx, 54, 61, 1, pearl);
        fillCircle(ctx, 70, 61, 1, pearl);

        // Nose & parted lips
        ctx.fillStyle = shadeSkin;
        ctx.fillRect(58, 65, 4, 11);
        fillEllipse(ctx, 63, 81, 6, 3, 0, shadeSkin);
        ctx.fillStyle = pearl;
        ctx.fillRect(60, 81, 4, 2);

        // Iconic glowing teardrop pearl earring
        fillCircle(ctx, 90, 86, 8, shadeSkin);
        fillCircle(ctx, 89, 86, 7, pearl);
        fillCircle(ctx, 87, 83, 2.5, pearl);
      },
    },
    {
      id: 4,
      title: 'The Great Pixel Wave',
      artist: 'After Hokusai',
      palette: ['#ede0c4', '#163664', '#3572a5', '#f7f6f0', '#5a6c7d'],
      draw(ctx) {
        const [sky, deepBlue, midBlue, foam, slate] = this.palette;
        // Warm aged parchment sky
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, SIZE, SIZE);

        // Soft sky band near horizon
        ctx.fillStyle = foam;
        ctx.fillRect(0, 96, SIZE, 22);

        // Mount Fuji centered right
        ctx.fillStyle = slate;
        ctx.beginPath();
        ctx.moveTo(76, 128);
        ctx.quadraticCurveTo(106, 112, 115, 92);
        ctx.lineTo(123, 92);
        ctx.quadraticCurveTo(134, 112, 160, 128);
        ctx.closePath();
        ctx.fill();

        // Snow cap on Mount Fuji
        ctx.fillStyle = foam;
        ctx.beginPath();
        ctx.moveTo(107, 106);
        ctx.lineTo(115, 92);
        ctx.lineTo(123, 92);
        ctx.lineTo(131, 106);
        ctx.lineTo(124, 102);
        ctx.lineTo(119, 107);
        ctx.lineTo(113, 102);
        ctx.closePath();
        ctx.fill();

        // Main sweeping wave body (deep blue)
        ctx.fillStyle = deepBlue;
        ctx.beginPath();
        ctx.moveTo(0, 160);
        ctx.lineTo(0, 48);
        ctx.quadraticCurveTo(22, 14, 72, 20);
        ctx.quadraticCurveTo(114, 24, 122, 54);
        ctx.quadraticCurveTo(96, 40, 74, 52);
        ctx.quadraticCurveTo(50, 68, 56, 98);
        ctx.quadraticCurveTo(64, 134, 160, 122);
        ctx.lineTo(160, 160);
        ctx.closePath();
        ctx.fill();

        // Mid-blue inner wave ribbons
        strokeArcBand(ctx, 74, 88, 54, Math.PI * 0.9, Math.PI * 1.65, 11, midBlue);
        strokeArcBand(ctx, 78, 96, 38, Math.PI * 0.85, Math.PI * 1.5, 8, midBlue);

        // Claw-like foam crest
        fillCircle(ctx, 76, 28, 13, foam);
        fillCircle(ctx, 94, 30, 12, foam);
        fillCircle(ctx, 110, 40, 11, foam);
        fillCircle(ctx, 124, 54, 9, foam);
        fillCircle(ctx, 132, 66, 6, foam);
        fillCircle(ctx, 60, 32, 10, foam);
        fillCircle(ctx, 40, 36, 9, foam);
        fillCircle(ctx, 20, 48, 10, foam);
        // Foam spray claws reaching right
        for (const [fx, fy, fr] of [
          [116, 26, 4], [128, 36, 4], [136, 48, 3.5], [142, 62, 3],
          [104, 18, 3], [86, 14, 3], [68, 14, 3],
        ]) {
          fillCircle(ctx, fx, fy, fr, foam);
        }

        // Smaller foreground curling wave crest
        ctx.fillStyle = deepBlue;
        ctx.beginPath();
        ctx.moveTo(0, 160);
        ctx.lineTo(0, 116);
        ctx.quadraticCurveTo(32, 92, 64, 126);
        ctx.quadraticCurveTo(100, 152, 160, 138);
        ctx.lineTo(160, 160);
        ctx.closePath();
        ctx.fill();

        fillCircle(ctx, 30, 114, 8, foam);
        fillCircle(ctx, 44, 118, 7, foam);
        fillCircle(ctx, 12, 122, 7, foam);

        // Dynamic light blue lower swells
        ctx.fillStyle = midBlue;
        ctx.beginPath();
        ctx.moveTo(0, 160);
        ctx.quadraticCurveTo(50, 132, 108, 150);
        ctx.quadraticCurveTo(138, 158, 160, 148);
        ctx.lineTo(160, 160);
        ctx.closePath();
        ctx.fill();

        // Wooden boat tucked under wave
        ctx.fillStyle = sky;
        ctx.beginPath();
        ctx.moveTo(86, 138);
        ctx.quadraticCurveTo(116, 128, 146, 132);
        ctx.lineTo(142, 140);
        ctx.quadraticCurveTo(114, 138, 88, 144);
        ctx.closePath();
        ctx.fill();
      },
    },
    {
      id: 5,
      title: 'Composition in Primary',
      artist: 'After Mondrian',
      palette: ['#f3efe4', '#d42a22', '#1a4ba3', '#f0c419', '#161618'],
      draw(ctx) {
        const [white, red, blue, yellow, black] = this.palette;
        ctx.fillStyle = white;
        ctx.fillRect(0, 0, SIZE, SIZE);

        // Large upper-right crimson rectangle
        ctx.fillStyle = red;
        ctx.fillRect(42, 0, 118, 116);

        // Lower-left royal blue square
        ctx.fillStyle = blue;
        ctx.fillRect(0, 116, 42, 44);

        // Lower-right golden yellow accent
        ctx.fillStyle = yellow;
        ctx.fillRect(142, 138, 18, 22);

        // Crisp black Neo-Plasticist grid lines
        ctx.fillStyle = black;
        ctx.fillRect(38, 0, 7, 160); // main vertical
        ctx.fillRect(0, 112, 160, 7); // main horizontal
        ctx.fillRect(0, 46, 42, 9); // upper left thick divider
        ctx.fillRect(138, 112, 7, 48); // lower right vertical
        ctx.fillRect(138, 134, 22, 6); // yellow cap divider
      },
    },
    {
      id: 6,
      title: 'Midnight Sunflowers',
      artist: 'After Van Gogh',
      palette: ['#e8d89e', '#c49538', '#f2b918', '#b85319', '#4e6b32', '#382315'],
      draw(ctx) {
        const [wall, ochre, yellow, orange, green, dark] = this.palette;
        // Pale buttercream wall & table
        ctx.fillStyle = wall;
        ctx.fillRect(0, 0, SIZE, 116);
        ctx.fillStyle = ochre;
        ctx.fillRect(0, 116, SIZE, 44);
        ctx.fillStyle = dark;
        ctx.fillRect(0, 115, SIZE, 2);

        // Stems & leaves fanning upward
        ctx.strokeStyle = green;
        ctx.lineWidth = 4;
        for (const [tx, ty] of [[42, 54], [64, 30], [92, 24], [118, 48], [50, 76], [108, 74]]) {
          ctx.beginPath();
          ctx.moveTo(80, 100);
          ctx.quadraticCurveTo((80 + tx) * 0.5, 86, tx, ty);
          ctx.stroke();
        }
        fillEllipse(ctx, 56, 86, 12, 5, -0.5, green);
        fillEllipse(ctx, 106, 86, 12, 5, 0.5, green);
        fillEllipse(ctx, 76, 56, 10, 4, 1.2, green);

        // Two-tone glazed vase
        fillEllipse(ctx, 80, 122, 26, 28, 0, ochre);
        ctx.fillStyle = wall;
        ctx.beginPath();
        ctx.ellipse(80, 124, 26, 28, 0, 0, Math.PI);
        ctx.fill();
        ctx.fillStyle = dark;
        ctx.fillRect(54, 121, 52, 3);
        ctx.fillStyle = ochre;
        ctx.fillRect(66, 90, 28, 14);
        ctx.fillStyle = dark;
        ctx.fillRect(66, 90, 28, 3);

        // Radial sunflower helper
        const drawFlower = (cx, cy, r, centerR, petalColor, altColor) => {
          const petals = 10;
          for (let i = 0; i < petals; i++) {
            const ang = (i / petals) * Math.PI * 2;
            const px = cx + Math.cos(ang) * (r * 0.72);
            const py = cy + Math.sin(ang) * (r * 0.72);
            fillEllipse(ctx, px, py, r * 0.45, r * 0.24, ang, i % 2 === 0 ? petalColor : altColor);
          }
          fillCircle(ctx, cx, cy, centerR + 2, orange);
          fillCircle(ctx, cx, cy, centerR, dark);
        };

        // Bouquet of bold overlapping sunflowers
        drawFlower(64, 30, 18, 7, yellow, ochre);
        drawFlower(98, 28, 17, 7, ochre, orange);
        drawFlower(38, 56, 17, 6, yellow, orange);
        drawFlower(122, 52, 16, 6, yellow, ochre);
        drawFlower(82, 58, 20, 8, yellow, yellow);
        drawFlower(52, 80, 15, 6, ochre, orange);
        drawFlower(108, 78, 16, 7, yellow, orange);
        // Little drooping round bud
        fillCircle(ctx, 84, 86, 8, green);
        fillCircle(ctx, 84, 86, 5, yellow);
      },
    },
    {
      id: 7,
      title: 'Floating Bowler',
      artist: 'After Magritte',
      palette: ['#8cb3d6', '#edf2f7', '#4b6478', '#21242b', '#bf2a2a', '#5ea832'],
      draw(ctx) {
        const [sky, cloud, sea, suit, red, apple] = this.palette;
        // Cloudy blue sky
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, SIZE, 108);

        // Fluffy white cloud banks
        for (const [cx, cy, r] of [
          [18, 30, 16], [36, 26, 18], [52, 34, 13],
          [112, 24, 16], [130, 28, 18], [148, 34, 14],
          [24, 72, 14], [136, 66, 15],
        ]) {
          fillCircle(ctx, cx, cy, r, cloud);
        }

        // Calm sea horizon
        ctx.fillStyle = sea;
        ctx.fillRect(0, 108, SIZE, 20);
        // Low stone parapet wall
        ctx.fillStyle = cloud;
        ctx.fillRect(0, 128, SIZE, 32);
        ctx.fillStyle = sea;
        ctx.fillRect(0, 128, SIZE, 4);

        // Man in dark overcoat & broad shoulders
        ctx.fillStyle = suit;
        ctx.beginPath();
        ctx.moveTo(22, 160);
        ctx.quadraticCurveTo(26, 98, 60, 92);
        ctx.lineTo(100, 92);
        ctx.quadraticCurveTo(134, 98, 138, 160);
        ctx.closePath();
        ctx.fill();

        // Crisp white collar & V-shirt
        ctx.fillStyle = cloud;
        ctx.beginPath();
        ctx.moveTo(62, 92);
        ctx.lineTo(98, 92);
        ctx.lineTo(80, 150);
        ctx.closePath();
        ctx.fill();

        // Crimson tie
        ctx.fillStyle = red;
        ctx.beginPath();
        ctx.moveTo(74, 96);
        ctx.lineTo(86, 96);
        ctx.lineTo(83, 106);
        ctx.lineTo(87, 140);
        ctx.lineTo(80, 152);
        ctx.lineTo(73, 140);
        ctx.lineTo(77, 106);
        ctx.closePath();
        ctx.fill();

        // Suit lapels
        ctx.strokeStyle = sea;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(62, 92);
        ctx.lineTo(78, 152);
        ctx.moveTo(98, 92);
        ctx.lineTo(82, 152);
        ctx.stroke();

        // Ears/face outline behind apple
        fillEllipse(ctx, 80, 68, 22, 26, 0, cloud);
        fillEllipse(ctx, 80, 68, 20, 24, 0, sea);

        // Classic bowler hat
        fillEllipse(ctx, 80, 38, 24, 24, 0, suit);
        fillEllipse(ctx, 80, 48, 36, 7, 0, suit);
        // Subtle hat highlight
        strokeArcBand(ctx, 78, 38, 17, Math.PI * 1.15, Math.PI * 1.65, 3, sea);

        // Vivid green floating apple obscuring face
        fillEllipse(ctx, 74, 70, 16, 19, -0.1, apple);
        fillEllipse(ctx, 86, 70, 16, 19, 0.1, apple);
        // Apple shine
        fillEllipse(ctx, 71, 63, 4, 7, 0.3, cloud);
        // Apple stem & leaf
        ctx.strokeStyle = suit;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(80, 54);
        ctx.quadraticCurveTo(80, 42, 85, 38);
        ctx.stroke();
        fillEllipse(ctx, 90, 45, 7, 4, -0.45, apple);
      },
    },
    {
      id: 8,
      title: 'Melting Clocks Desert',
      artist: 'After Dalí',
      palette: ['#e8c677', '#2b4b75', '#b87b35', '#422b1b', '#d7dce2', '#8c3b20'],
      draw(ctx) {
        const [gold, duskBlue, sand, umber, silver, rust] = this.palette;
        // Sunset horizon fading to dusk blue
        ctx.fillStyle = duskBlue;
        ctx.fillRect(0, 0, SIZE, 38);
        ctx.fillStyle = gold;
        ctx.fillRect(0, 32, SIZE, 40);

        // Distant glowing sea bay on right
        ctx.fillStyle = duskBlue;
        ctx.fillRect(62, 54, 98, 16);

        // Distant golden cliffs
        ctx.fillStyle = sand;
        ctx.beginPath();
        ctx.moveTo(106, 56);
        ctx.lineTo(122, 42);
        ctx.lineTo(148, 38);
        ctx.lineTo(160, 42);
        ctx.lineTo(160, 58);
        ctx.closePath();
        ctx.fill();

        // Vast desert plain
        ctx.fillStyle = sand;
        ctx.fillRect(0, 68, SIZE, 92);
        ctx.fillStyle = gold;
        ctx.fillRect(0, 68, 70, 26);

        // Ground shadow under pedestal
        ctx.fillStyle = umber;
        ctx.beginPath();
        ctx.moveTo(0, 128);
        ctx.lineTo(74, 122);
        ctx.lineTo(96, 160);
        ctx.lineTo(0, 160);
        ctx.closePath();
        ctx.fill();

        // Dark left foreground pedestal block
        ctx.fillStyle = umber;
        ctx.fillRect(0, 88, 62, 72);
        ctx.fillStyle = rust;
        ctx.fillRect(0, 88, 62, 8);

        // Gnarled bare tree trunk & branch on pedestal
        ctx.fillStyle = umber;
        ctx.fillRect(14, 24, 10, 68);
        ctx.strokeStyle = umber;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(20, 48);
        ctx.lineTo(72, 44);
        ctx.stroke();

        // Closed rust pocket watch sitting on left pedestal corner
        fillEllipse(ctx, 20, 114, 13, 9, 0.2, rust);
        fillCircle(ctx, 22, 114, 4, umber);

        // Clock 1: draped over edge of pedestal
        ctx.fillStyle = silver;
        ctx.beginPath();
        ctx.ellipse(54, 91, 18, 10, 0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(60, 110, 12, 18, 0.1, 0, Math.PI * 2);
        ctx.fill();
        // Rim & hands
        strokeArcBand(ctx, 60, 110, 11, 0, Math.PI * 2, 2, duskBlue);
        ctx.strokeStyle = umber;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(60, 108);
        ctx.lineTo(66, 116);
        ctx.moveTo(60, 108);
        ctx.lineTo(54, 104);
        ctx.stroke();

        // Clock 2: hanging limp over bare branch
        ctx.fillStyle = silver;
        ctx.beginPath();
        ctx.ellipse(56, 52, 12, 16, 0.2, 0, Math.PI * 2);
        ctx.fill();
        strokeArcBand(ctx, 56, 52, 10, 0, Math.PI * 2, 2, duskBlue);
        ctx.strokeStyle = umber;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(56, 52);
        ctx.lineTo(60, 60);
        ctx.stroke();

        // Clock 3: melted across central desert mound
        ctx.fillStyle = umber;
        fillEllipse(ctx, 104, 120, 26, 12, 0, rust);
        ctx.fillStyle = silver;
        ctx.beginPath();
        ctx.ellipse(104, 112, 24, 12, -0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(116, 122, 11, 10, 0.3, 0, Math.PI * 2);
        ctx.fill();
        strokeArcBand(ctx, 104, 112, 11, 0, Math.PI * 2, 2, duskBlue);
        ctx.strokeStyle = umber;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(104, 112);
        ctx.lineTo(114, 114);
        ctx.moveTo(104, 112);
        ctx.lineTo(100, 105);
        ctx.stroke();
      },
    },
    {
      id: 9,
      title: 'Pop Soup Can',
      artist: 'After Warhol',
      palette: ['#f4f1ea', '#cf2626', '#9da5ad', '#d9a82e', '#1c1c20'],
      draw(ctx) {
        const [white, red, silver, gold, black] = this.palette;
        ctx.fillStyle = white;
        ctx.fillRect(0, 0, SIZE, SIZE);

        // Soft bottom drop shadow
        fillEllipse(ctx, 80, 144, 42, 8, 0, silver);

        // Can cylinder body
        ctx.fillStyle = red;
        ctx.fillRect(42, 28, 76, 54);
        ctx.fillStyle = white;
        ctx.fillRect(42, 82, 76, 54);

        // Bold side outlines
        ctx.fillStyle = black;
        ctx.fillRect(40, 28, 3, 108);
        ctx.fillRect(117, 28, 3, 108);

        // Metallic bottom rim
        fillEllipse(ctx, 80, 136, 39, 10, 0, black);
        fillEllipse(ctx, 80, 136, 37, 8, 0, silver);
        ctx.fillStyle = white;
        ctx.fillRect(42, 130, 76, 5);

        // Red/white label dividing stripe & gold trim
        ctx.fillStyle = gold;
        ctx.fillRect(42, 80, 76, 5);
        ctx.fillStyle = black;
        ctx.fillRect(42, 128, 76, 3);
        ctx.fillStyle = gold;
        ctx.fillRect(42, 124, 76, 4);

        // Metallic top lid
        fillEllipse(ctx, 80, 28, 39, 12, 0, black);
        fillEllipse(ctx, 80, 28, 37, 10, 0, silver);
        fillEllipse(ctx, 80, 28, 30, 6, 0, white);
        fillEllipse(ctx, 80, 28, 25, 4, 0, silver);

        // Upper label stylized white banner stripes
        ctx.fillStyle = white;
        ctx.fillRect(54, 46, 52, 8);
        ctx.fillRect(60, 58, 40, 5);
        ctx.fillStyle = black;
        ctx.fillRect(58, 48, 44, 2);

        // Centered iconic gold medallion seal
        fillCircle(ctx, 80, 82, 13, black);
        fillCircle(ctx, 80, 82, 11, gold);
        fillCircle(ctx, 80, 82, 7, red);
        fillCircle(ctx, 80, 82, 3, gold);

        // Lower label stylized typography bars ("TOMATO SOUP")
        ctx.fillStyle = red;
        ctx.fillRect(54, 100, 52, 8);
        ctx.fillStyle = black;
        ctx.fillRect(60, 112, 40, 7);
        // Letter gaps for retro pixel typography feel
        ctx.fillStyle = white;
        for (let gx = 60; gx <= 98; gx += 9) {
          ctx.fillRect(gx, 100, 2, 8);
          ctx.fillRect(gx + 3, 112, 2, 7);
        }
      },
    },
  ];

  // Quantize every pixel of each procedural masterpiece strictly to its exact palette
  function buildPaintingCache() {
    const off = document.createElement('canvas');
    off.width = SIZE;
    off.height = SIZE;
    const ctx = off.getContext('2d', { willReadFrequently: true });

    for (const p of PAINTINGS) {
      ctx.clearRect(0, 0, SIZE, SIZE);
      p.draw(ctx);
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
          const pr = rgbPalette[j][0];
          const pg = rgbPalette[j][1];
          const pb = rgbPalette[j][2];
          const dr = r - pr;
          const dg = g - pg;
          const db = b - pb;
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

  // =========================================================================
  // Procedural Web Audio API SoundFX (zero assets)
  // =========================================================================
  const SoundFX = {
    ctx: null,
    muted: false,
    ensure() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },
    tone(freq, dur, type = 'triangle', gainPeak = 0.08, delay = 0) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    },
    colorClick(idx) {
      this.tone(420 + idx * 55, 0.055, 'triangle', 0.06);
    },
    brushClick(idx) {
      this.tone(240 + idx * 70, 0.06, 'square', 0.035);
    },
    gridChime() {
      this.tone(587.33, 0.14, 'sine', 0.06, 0);
      this.tone(880, 0.18, 'sine', 0.05, 0.06);
    },
    blocked() {
      this.tone(155, 0.12, 'sawtooth', 0.05, 0);
      this.tone(125, 0.14, 'sawtooth', 0.04, 0.07);
    },
    countdown(n) {
      if (n > 0) {
        this.tone(440, 0.12, 'triangle', 0.09);
      } else {
        this.tone(660, 0.12, 'triangle', 0.1, 0);
        this.tone(880, 0.24, 'triangle', 0.1, 0.07);
      }
    },
    tick(urgent) {
      this.tone(urgent ? 980 : 740, 0.05, 'square', urgent ? 0.045 : 0.03);
    },
    timeUpChord() {
      this.tone(220, 0.85, 'triangle', 0.08, 0);
      this.tone(261.63, 0.85, 'triangle', 0.07, 0.03);
      this.tone(329.63, 0.85, 'sawtooth', 0.03, 0.05);
      this.tone(415.3, 0.95, 'triangle', 0.05, 0.08);
    },
    newBest() {
      this.tone(523.25, 0.16, 'triangle', 0.08, 0);
      this.tone(659.25, 0.16, 'triangle', 0.08, 0.1);
      this.tone(783.99, 0.22, 'triangle', 0.08, 0.2);
      this.tone(1046.5, 0.38, 'triangle', 0.09, 0.3);
    },
  };

  // =========================================================================
  // Local Storage Helpers
  // =========================================================================
  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // Ignore storage quota or privacy-mode errors
    }
  }

  const bestScores = loadJson(STORAGE_BEST_KEY, {});
  const prefs = loadJson(STORAGE_PREFS_KEY, { name: '', muted: false });
  SoundFX.muted = Boolean(prefs.muted);

  function saveBestScore(paintingId, score) {
    const key = String(paintingId);
    const prev = typeof bestScores[key] === 'number' ? bestScores[key] : -1;
    if (score > prev) {
      bestScores[key] = score;
      saveJson(STORAGE_BEST_KEY, bestScores);
      return { isNew: true, best: score };
    }
    return { isNew: false, best: prev };
  }

  // =========================================================================
  // Grade Helper
  // =========================================================================
  function getGrade(score) {
    if (score >= 88) return { label: 'GRAND FORGER', color: '#2b8a3e' };
    if (score >= 75) return { label: 'MUSEUM FOOLER', color: '#2f9e44' };
    if (score >= 60) return { label: 'PASSABLE FAKE', color: '#b08900' };
    if (score >= 42) return { label: 'SQUINT & PRAY', color: '#d96b16' };
    if (score >= 24) return { label: 'MODERN ART?', color: '#c92a2a' };
    return { label: "CRITIC'S SHOCK", color: '#8f1d1d' };
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  // =========================================================================
  // DOM References
  // =========================================================================
  const $ = (id) => document.getElementById(id);

  const views = {
    home: $('view-home'),
    lobby: $('view-lobby'),
    game: $('view-game'),
    results: $('view-results'),
  };

  const dom = {
    toast: $('toast'),
    wsStatus: $('ws-status'),
    btnSound: $('btn-sound'),
    soloGallery: $('solo-gallery'),
    soloTimers: $('solo-timers'),
    soloModTiny: $('solo-mod-tiny'),
    soloModPoint: $('solo-mod-point'),
    btnSoloStart: $('btn-solo-start'),
    inputName: $('input-name'),
    btnCreateRoom: $('btn-create-room'),
    joinForm: $('join-form'),
    inputRoomCode: $('input-room-code'),
    btnLobbyLeave: $('btn-lobby-leave'),
    lobbyCode: $('lobby-code'),
    btnCopyCode: $('btn-copy-code'),
    btnCopyLink: $('btn-copy-link'),
    lobbyCount: $('lobby-count'),
    lobbyPlayers: $('lobby-players'),
    lobbyRoleHint: $('lobby-role-hint'),
    lobbySetupBadge: $('lobby-setup-badge'),
    lobbyGallery: $('lobby-gallery'),
    lobbyTimers: $('lobby-timers'),
    lobbyModTiny: $('lobby-mod-tiny'),
    lobbyModPoint: $('lobby-mod-point'),
    btnLobbyStart: $('btn-lobby-start'),
    gameTitle: $('game-title'),
    gameArtist: $('game-artist'),
    gameModifiers: $('game-modifiers'),
    accuracyGrade: $('accuracy-grade'),
    accuracyValue: $('accuracy-value'),
    accuracyFill: $('accuracy-fill'),
    timerHud: document.querySelector('.timer-hud'),
    timerDisplay: $('timer-display'),
    btnQuitGame: $('btn-quit-game'),
    liveStandings: $('live-standings'),
    targetCanvas: $('target-canvas'),
    targetGrid: $('target-grid'),
    targetTitle: $('target-title'),
    targetArtist: $('target-artist'),
    paintStack: $('paint-stack'),
    paintCanvas: $('paint-canvas'),
    paintGrid: $('paint-grid'),
    cursorOverlay: $('cursor-overlay'),
    canvasHint: $('canvas-hint'),
    countdownOverlay: $('countdown-overlay'),
    countdownText: $('countdown-text'),
    paletteRange: $('palette-range'),
    paletteSwatches: $('palette-swatches'),
    brushControls: $('brush-controls'),
    tinyLockBadge: $('tiny-lock-badge'),
    btnGrid: $('btn-grid'),
    gridBtnLabel: $('grid-btn-label'),
    gridBarFill: $('grid-bar-fill'),
    rulesStamp: $('rules-stamp'),
    resultsHeading: $('results-heading'),
    resultsMeta: $('results-meta'),
    resultsSolo: $('results-solo'),
    resultsMulti: $('results-multi'),
    resultOrigImg: $('result-orig-img'),
    resultOrigCaption: $('result-orig-caption'),
    resultPlayerImg: $('result-player-img'),
    resultPlayerCaption: $('result-player-caption'),
    resultScoreBig: $('result-score-big'),
    resultGradeStamp: $('result-grade-stamp'),
    resultBestBadge: $('result-best-badge'),
    btnSoloReplay: $('btn-solo-replay'),
    btnSoloNext: $('btn-solo-next'),
    btnSoloDownload: $('btn-solo-download'),
    btnSoloHome: $('btn-solo-home'),
    multiOrigImg: $('multi-orig-img'),
    multiOrigCaption: $('multi-orig-caption'),
    resultsGallery: $('results-gallery'),
    btnMultiLobby: $('btn-multi-lobby'),
    multiWaitNote: $('multi-wait-note'),
    btnMultiLeave: $('btn-multi-leave'),
  };

  const targetCtx = dom.targetCanvas.getContext('2d', { willReadFrequently: false });
  const targetGridCtx = dom.targetGrid.getContext('2d');
  const paintCtx = dom.paintCanvas.getContext('2d', { willReadFrequently: false });
  const paintGridCtx = dom.paintGrid.getContext('2d');
  const cursorCtx = dom.cursorOverlay.getContext('2d');

  // Reusable export canvas for compositing raw primed canvas + paint layer
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = SIZE;
  exportCanvas.height = SIZE;
  const exportCtx = exportCanvas.getContext('2d');

  // =========================================================================
  // Application State
  // =========================================================================
  let toastTimer = null;
  function showToast(message, isError = false) {
    dom.toast.textContent = message;
    dom.toast.classList.toggle('error', isError);
    dom.toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom.toast.classList.remove('show');
    }, 2200);
  }

  function showView(name) {
    for (const [k, el] of Object.entries(views)) {
      el.classList.toggle('active', k === name);
    }
    document.body.classList.toggle('in-game', name === 'game');
  }

  function syncSoundButtons() {
    const label = SoundFX.muted ? 'Sound: OFF' : 'Sound: ON';
    dom.btnSound.textContent = label;
    document.querySelectorAll('.btn-sound-sync').forEach((btn) => {
      btn.textContent = btn.id === 'btn-sound-game' ? (SoundFX.muted ? 'MUTE' : 'SFX') : label;
    });
  }

  function toggleSound() {
    SoundFX.muted = !SoundFX.muted;
    prefs.muted = SoundFX.muted;
    saveJson(STORAGE_PREFS_KEY, prefs);
    syncSoundButtons();
    if (!SoundFX.muted) SoundFX.colorClick(2);
  }

  const state = {
    mode: 'solo', // 'solo' | 'multi'
    phase: 'idle', // 'idle' | 'countdown' | 'playing' | 'submitting'
    soloConfig: {
      paintingId: 0,
      duration: 60,
      tinyBrush: false,
      pointillism: false,
    },
    activePainting: null,
    activeDuration: 60,
    activeTinyBrush: false,
    activePointillism: false,
    colorIndex: 0,
    brushIndex: 0,
    playerImageData: null,
    dirty: false,
    drawing: false,
    lastPt: null,
    hoverPt: null,
    currentScore: 0,
    lastScoreCalcAt: 0,
    lastRenderedScore: -1,
    lastTickSecond: -1,
    roundEndsAt: 0,
    roundStartsAt: 0,
    serverOffsetMs: 0,
    gridActiveUntil: 0,
    gridCooldownUntil: 0,
    gridVisible: false,
    lastExportDataUrl: null,
    // Timers / rAF
    rafId: 0,
    tickInterval: null,
    scorePushInterval: null,
    // Multiplayer state
    ws: null,
    wsConnected: false,
    pendingAction: null,
    roomCode: null,
    playerId: null,
    isHost: false,
    roomSettings: { paintingId: 0, duration: 60, tinyBrush: false, pointillism: false },
    roomPlayers: [],
  };

  // =========================================================================
  // Gallery Rendering (Home & Lobby)
  // =========================================================================
  function renderSoloGallery() {
    dom.soloGallery.innerHTML = '';
    for (const p of PAINTINGS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'painting-card' + (state.soloConfig.paintingId === p.id ? ' selected' : '');
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', state.soloConfig.paintingId === p.id ? 'true' : 'false');

      const best = bestScores[String(p.id)];
      const bestText = typeof best === 'number' ? `Best: ${best.toFixed(1)}%` : 'No record yet';

      btn.innerHTML = `
        <div class="thumb-wrap"><img class="pixel-img" src="${p.dataUrl}" alt="${p.title}"></div>
        <div class="card-meta">
          <span class="card-title">${p.title}</span>
          <span class="card-best${typeof best === 'number' ? ' has-score' : ''}">${bestText}</span>
        </div>
      `;
      btn.addEventListener('click', () => {
        state.soloConfig.paintingId = p.id;
        SoundFX.colorClick(p.id % 6);
        renderSoloGallery();
      });
      dom.soloGallery.appendChild(btn);
    }
  }

  function renderLobbyGallery() {
    dom.lobbyGallery.innerHTML = '';

    // Random option tile
    const randBtn = document.createElement('button');
    randBtn.type = 'button';
    const isRand = state.roomSettings.paintingId === 'random';
    randBtn.className = 'painting-card' + (isRand ? ' selected' : '');
    randBtn.disabled = !state.isHost;
    randBtn.innerHTML = `
      <div class="thumb-wrap"><div class="thumb-random">?</div></div>
      <div class="card-meta">
        <span class="card-title">Random</span>
        <span class="card-best">Host surprise</span>
      </div>
    `;
    randBtn.addEventListener('click', () => {
      if (!state.isHost) return;
      sendWs({ type: 'update_settings', paintingId: 'random' });
    });
    dom.lobbyGallery.appendChild(randBtn);

    for (const p of PAINTINGS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      const selected = state.roomSettings.paintingId === p.id;
      btn.className = 'painting-card' + (selected ? ' selected' : '');
      btn.disabled = !state.isHost;
      btn.innerHTML = `
        <div class="thumb-wrap"><img class="pixel-img" src="${p.dataUrl}" alt="${p.title}"></div>
        <div class="card-meta">
          <span class="card-title">${p.title}</span>
          <span class="card-best">${p.artist.replace('After ', '')}</span>
        </div>
      `;
      btn.addEventListener('click', () => {
        if (!state.isHost) return;
        SoundFX.colorClick(p.id % 6);
        sendWs({ type: 'update_settings', paintingId: p.id });
      });
      dom.lobbyGallery.appendChild(btn);
    }
  }

  function renderLobby() {
    dom.lobbyCode.textContent = state.roomCode || '----';
    dom.lobbyCount.textContent = `${state.roomPlayers.length} / 8 Players`;
    dom.lobbyPlayers.innerHTML = '';

    for (const p of state.roomPlayers) {
      const li = document.createElement('li');
      const isMe = p.id === state.playerId;
      li.className = 'player-item' + (isMe ? ' is-me' : '');
      const nameSpan = document.createElement('span');
      nameSpan.textContent = isMe ? `${p.name} (You)` : p.name;
      li.appendChild(nameSpan);
      if (p.isHost) {
        const tag = document.createElement('span');
        tag.className = 'host-tag';
        tag.textContent = 'Host';
        li.appendChild(tag);
      }
      dom.lobbyPlayers.appendChild(li);
    }

    dom.lobbyRoleHint.textContent = state.isHost
      ? 'You are the host. Pick a painting and start when everyone joins!'
      : 'Waiting for the room host to start the exhibition...';
    dom.lobbySetupBadge.textContent = state.isHost ? 'Host controls (editable)' : 'Host controls (read-only)';

    dom.lobbyTimers.querySelectorAll('.pill').forEach((btn) => {
      const dur = Number(btn.dataset.duration);
      btn.classList.toggle('active', state.roomSettings.duration === dur);
      btn.disabled = !state.isHost;
    });

    dom.lobbyModTiny.checked = Boolean(state.roomSettings.tinyBrush);
    dom.lobbyModTiny.disabled = !state.isHost;
    dom.lobbyModPoint.checked = Boolean(state.roomSettings.pointillism);
    dom.lobbyModPoint.disabled = !state.isHost;

    dom.btnLobbyStart.disabled = !state.isHost;
    dom.btnLobbyStart.textContent = state.isHost ? 'Start Forgery!' : 'Waiting for Host...';

    renderLobbyGallery();
  }

  function renderStandings(scores) {
    dom.liveStandings.innerHTML = '';
    scores.forEach((entry, idx) => {
      const pill = document.createElement('span');
      const isMe = entry.id === state.playerId;
      pill.className = 'standing-pill' + (isMe ? ' me' : '') + (idx === 0 ? ' leader' : '');
      pill.textContent = `#${idx + 1} ${entry.name}: ${Number(entry.score || 0).toFixed(1)}%`;
      dom.liveStandings.appendChild(pill);
    });
  }

  // =========================================================================
  // Grid Assist Drawing
  // =========================================================================
  function clearGrids() {
    targetGridCtx.clearRect(0, 0, SIZE, SIZE);
    paintGridCtx.clearRect(0, 0, SIZE, SIZE);
    state.gridVisible = false;
  }

  function drawGridOverlay(ctx, isTarget) {
    ctx.clearRect(0, 0, SIZE, SIZE);
    const strokeMain = isTarget ? 'rgba(255, 255, 255, 0.55)' : 'rgba(35, 31, 27, 0.45)';
    const strokeSub = isTarget ? 'rgba(255, 255, 255, 0.25)' : 'rgba(35, 31, 27, 0.2)';

    // Faint 8x8 grid (20px spacing)
    ctx.strokeStyle = strokeSub;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 20; i < SIZE; i += 20) {
      ctx.moveTo(i + 0.5, 0);
      ctx.lineTo(i + 0.5, SIZE);
      ctx.moveTo(0, i + 0.5);
      ctx.lineTo(SIZE, i + 0.5);
    }
    ctx.stroke();

    // Slightly stronger center crosshair & rule-of-thirds
    ctx.strokeStyle = strokeMain;
    ctx.beginPath();
    for (const pos of [53, 80, 107]) {
      ctx.moveTo(pos + 0.5, 0);
      ctx.lineTo(pos + 0.5, SIZE);
      ctx.moveTo(0, pos + 0.5);
      ctx.lineTo(SIZE, pos + 0.5);
    }
    ctx.stroke();
  }

  function activateGridAssist() {
    if (state.phase !== 'playing') return;
    const now = Date.now();
    if (now < state.gridActiveUntil) return;
    if (now < state.gridCooldownUntil) {
      const rem = Math.ceil((state.gridCooldownUntil - now) / 1000);
      SoundFX.blocked();
      showToast(`Grid cooling down (${rem}s)`);
      return;
    }

    state.gridActiveUntil = now + GRID_ACTIVE_MS;
    state.gridCooldownUntil = state.gridActiveUntil + GRID_COOLDOWN_MS;
    state.gridVisible = true;
    drawGridOverlay(targetGridCtx, true);
    drawGridOverlay(paintGridCtx, false);
    SoundFX.gridChime();
    updateGridHud(now);
  }

  function updateGridHud(now) {
    if (now < state.gridActiveUntil) {
      const rem = Math.max(0, state.gridActiveUntil - now);
      dom.btnGrid.classList.add('grid-active');
      dom.btnGrid.disabled = false;
      dom.gridBtnLabel.innerHTML = `ON ${Math.ceil(rem / 1000)}s`;
      dom.gridBarFill.style.width = `${(rem / GRID_ACTIVE_MS) * 100}%`;
      dom.gridBarFill.style.background = '#2b8a3e';
    } else {
      if (state.gridVisible) clearGrids();
      dom.btnGrid.classList.remove('grid-active');
      if (now < state.gridCooldownUntil) {
        const rem = Math.max(0, state.gridCooldownUntil - now);
        const readyFrac = 1 - rem / GRID_COOLDOWN_MS;
        dom.btnGrid.disabled = true;
        dom.gridBtnLabel.innerHTML = `Wait ${Math.ceil(rem / 1000)}s`;
        dom.gridBarFill.style.width = `${readyFrac * 100}%`;
        dom.gridBarFill.style.background = '#c99a36';
      } else {
        dom.btnGrid.disabled = false;
        dom.gridBtnLabel.innerHTML = `Grid <kbd>G</kbd>`;
        dom.gridBarFill.style.width = '100%';
        dom.gridBarFill.style.background = '#2b8a3e';
      }
    }
  }

  // =========================================================================
  // Palette, Brush & Cursor Rendering
  // =========================================================================
  function renderPaletteButtons() {
    dom.paletteSwatches.innerHTML = '';
    const palette = state.activePainting.palette;
    if (dom.paletteRange) {
      dom.paletteRange.textContent = `[1–${palette.length}]`;
    }
    palette.forEach((hex, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch-btn' + (state.colorIndex === idx ? ' active' : '');
      btn.style.backgroundColor = hex;
      btn.title = `Color ${idx + 1} (${hex})`;
      btn.setAttribute('aria-label', `Color ${idx + 1}`);
      btn.innerHTML = `<span class="swatch-key">${idx + 1}</span>`;
      btn.addEventListener('click', () => {
        selectColor(idx);
      });
      dom.paletteSwatches.appendChild(btn);
    });
  }

  function selectColor(idx) {
    if (!state.activePainting) return;
    if (idx < 0 || idx >= state.activePainting.palette.length) return;
    if (state.colorIndex !== idx) {
      state.colorIndex = idx;
      SoundFX.colorClick(idx);
      dom.paletteSwatches.querySelectorAll('.swatch-btn').forEach((el, i) => {
        el.classList.toggle('active', i === idx);
      });
      drawCursor();
    }
  }

  function syncBrushUI() {
    const locked = state.activeTinyBrush;
    dom.brushControls.querySelectorAll('.brush-btn').forEach((btn, idx) => {
      btn.classList.toggle('hidden', locked);
      btn.classList.toggle('active', !locked && idx === state.brushIndex);
    });
    dom.tinyLockBadge.classList.toggle('hidden', !locked);
    drawCursor();
  }

  function selectBrush(idx) {
    if (state.activeTinyBrush) {
      SoundFX.blocked();
      showToast('Tiny Brush Only modifier is active!');
      return;
    }
    const clamped = Math.max(0, Math.min(BRUSHES.length - 1, idx));
    if (clamped !== state.brushIndex) {
      state.brushIndex = clamped;
      SoundFX.brushClick(clamped);
      syncBrushUI();
    }
  }

  function getActiveBrushRadius() {
    return state.activeTinyBrush ? TINY_BRUSH.radius : BRUSHES[state.brushIndex].radius;
  }

  function getActiveBrushMask() {
    return state.activeTinyBrush ? TINY_MASK : BRUSH_MASKS[state.brushIndex];
  }

  function drawCursor() {
    cursorCtx.clearRect(0, 0, SIZE, SIZE);
    if (!state.hoverPt || !state.activePainting || state.phase !== 'playing') return;
    const { x, y } = state.hoverPt;
    const r = getActiveBrushRadius();
    const hex = state.activePainting.palette[state.colorIndex];

    cursorCtx.save();
    cursorCtx.strokeStyle = '#111111';
    cursorCtx.lineWidth = 1.5;
    cursorCtx.beginPath();
    cursorCtx.arc(x + 0.5, y + 0.5, Math.max(1.5, r), 0, Math.PI * 2);
    cursorCtx.stroke();

    cursorCtx.strokeStyle = '#ffffff';
    cursorCtx.lineWidth = 1;
    cursorCtx.beginPath();
    cursorCtx.arc(x + 0.5, y + 0.5, Math.max(0.8, r - 0.8), 0, Math.PI * 2);
    cursorCtx.stroke();

    if (r >= 4) {
      cursorCtx.fillStyle = hex;
      cursorCtx.globalAlpha = 0.35;
      cursorCtx.beginPath();
      cursorCtx.arc(x + 0.5, y + 0.5, r - 1, 0, Math.PI * 2);
      cursorCtx.fill();
    }
    cursorCtx.restore();
  }

  // =========================================================================
  // Direct Pixel-Buffer Painting Engine
  // =========================================================================
  function stampAt(cx, cy) {
    if (!state.playerImageData || !state.activePainting) return;
    const data = state.playerImageData.data;
    const mask = getActiveBrushMask();
    const rgb = state.activePainting.rgbPalette[state.colorIndex];
    const cr = rgb[0];
    const cg = rgb[1];
    const cb = rgb[2];

    for (let i = 0; i < mask.length; i += 2) {
      const px = cx + mask[i];
      const py = cy + mask[i + 1];
      if (px < 0 || py < 0 || px >= SIZE || py >= SIZE) continue;
      const idx = (py * SIZE + px) * 4;
      data[idx] = cr;
      data[idx + 1] = cg;
      data[idx + 2] = cb;
      data[idx + 3] = 255;
    }
    state.dirty = true;
  }

  function stampLine(x0, y0, x1, y1) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dist = Math.hypot(dx, dy);
    const step = Math.max(1, getActiveBrushRadius() * 0.45);
    const steps = Math.max(1, Math.ceil(dist / step));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      stampAt(Math.round(x0 + dx * t), Math.round(y0 + dy * t));
    }
  }

  function getCanvasCoords(e) {
    const rect = dom.paintCanvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * SIZE);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * SIZE);
    return {
      x: Math.max(0, Math.min(SIZE - 1, x)),
      y: Math.max(0, Math.min(SIZE - 1, y)),
    };
  }

  function onPointerDown(e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (state.phase !== 'playing') return;
    e.preventDefault();
    SoundFX.ensure();
    try {
      dom.paintCanvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture unsupported
    }
    const pt = getCanvasCoords(e);
    state.drawing = true;
    state.lastPt = pt;
    state.hoverPt = pt;
    stampAt(pt.x, pt.y);
    drawCursor();
  }

  function onPointerMove(e) {
    const pt = getCanvasCoords(e);
    state.hoverPt = pt;
    if (state.drawing && state.phase === 'playing') {
      if (!state.activePointillism) {
        if (state.lastPt) {
          stampLine(state.lastPt.x, state.lastPt.y, pt.x, pt.y);
        } else {
          stampAt(pt.x, pt.y);
        }
        state.lastPt = pt;
      }
    }
    drawCursor();
  }

  function onPointerUp(e) {
    if (!state.drawing) return;
    state.drawing = false;
    state.lastPt = null;
    try {
      if (dom.paintCanvas.hasPointerCapture(e.pointerId)) {
        dom.paintCanvas.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
    if (state.phase === 'playing') {
      if (state.dirty) {
        paintCtx.putImageData(state.playerImageData, 0, 0);
        state.dirty = false;
      }
      computeAndUpdateScore(true);
    }
  }

  function onPointerLeave() {
    state.hoverPt = null;
    drawCursor();
  }

  // =========================================================================
  // Real-Time Fast RGB Euclidean Scoring
  // =========================================================================
  function calculateAccuracy() {
    if (!state.activePainting || !state.playerImageData) return 0;
    const pData = state.playerImageData.data;
    const tData = state.activePainting.imageData.data;
    let sum = 0;

    for (let i = 0; i < pData.length; i += 4) {
      if (pData[i + 3] === 0) continue; // unpainted pixel = 0 credit
      const dr = pData[i] - tData[i];
      const dg = pData[i + 1] - tData[i + 1];
      const db = pData[i + 2] - tData[i + 2];
      const d = Math.sqrt(dr * dr + dg * dg + db * db);
      if (d < DIST_THRESHOLD) {
        sum += 1 - d / DIST_THRESHOLD;
      }
    }

    return Math.round((sum / TOTAL_PIXELS) * 1000) / 10;
  }

  function renderScoreHud(score) {
    if (score === state.lastRenderedScore) return;
    state.lastRenderedScore = score;
    const grade = getGrade(score);
    dom.accuracyValue.textContent = `${score.toFixed(1)}%`;
    dom.accuracyFill.style.width = `${Math.min(100, Math.max(0, score))}%`;
    dom.accuracyFill.style.backgroundColor = grade.color;
    dom.accuracyGrade.textContent = score === 0 ? '--' : grade.label;
  }

  function computeAndUpdateScore(force = false) {
    const now = performance.now();
    if (!force && now - state.lastScoreCalcAt < SCORE_THROTTLE_MS) return;
    state.lastScoreCalcAt = now;
    const score = calculateAccuracy();
    state.currentScore = score;
    renderScoreHud(score);
  }

  // =========================================================================
  // Round Loop & Lifecycle
  // =========================================================================
  function stopRoundTimers() {
    if (state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = 0;
    }
    if (state.tickInterval) {
      clearInterval(state.tickInterval);
      state.tickInterval = null;
    }
    if (state.scorePushInterval) {
      clearInterval(state.scorePushInterval);
      state.scorePushInterval = null;
    }
    state.drawing = false;
    state.lastPt = null;
  }

  function renderLoop() {
    if (state.phase === 'idle') {
      state.rafId = 0;
      return;
    }
    if (state.dirty && state.playerImageData) {
      paintCtx.putImageData(state.playerImageData, 0, 0);
      state.dirty = false;
      computeAndUpdateScore(false);
    }
    state.rafId = requestAnimationFrame(renderLoop);
  }

  function composeSnapshot() {
    exportCtx.fillStyle = RAW_BG_HEX;
    exportCtx.fillRect(0, 0, SIZE, SIZE);
    exportCtx.drawImage(dom.paintCanvas, 0, 0);
    let url = exportCanvas.toDataURL('image/png');
    if (url.length > MAX_SNAPSHOT_LEN) {
      url = exportCanvas.toDataURL('image/webp', 0.85);
    }
    return url;
  }

  function startRound({ mode, paintingId, duration, tinyBrush, pointillism, startsAt, endsAt }) {
    stopRoundTimers();
    clearGrids();

    const painting = PAINTINGS[paintingId] || PAINTINGS[0];
    state.mode = mode;
    state.activePainting = painting;
    state.activeDuration = duration;
    state.activeTinyBrush = Boolean(tinyBrush);
    state.activePointillism = Boolean(pointillism);
    state.colorIndex = 0;
    state.brushIndex = 0;
    state.currentScore = 0;
    state.lastRenderedScore = -1;
    state.lastScoreCalcAt = 0;
    state.lastTickSecond = -1;
    state.gridActiveUntil = 0;
    state.gridCooldownUntil = 0;
    state.roundStartsAt = startsAt;
    state.roundEndsAt = endsAt;
    state.phase = 'countdown';

    // Reset target & blank player pixel buffer
    targetCtx.putImageData(painting.imageData, 0, 0);
    state.playerImageData = paintCtx.createImageData(SIZE, SIZE);
    paintCtx.putImageData(state.playerImageData, 0, 0);
    state.dirty = false;

    // Update studio chrome
    dom.gameTitle.textContent = painting.title;
    dom.gameArtist.textContent = painting.artist;
    dom.targetTitle.textContent = painting.title;
    dom.targetArtist.textContent = painting.artist;

    dom.gameModifiers.innerHTML = '';
    if (state.activeTinyBrush) {
      dom.gameModifiers.innerHTML += '<span class="mod-chip">Tiny Brush Only</span>';
    }
    if (state.activePointillism) {
      dom.gameModifiers.innerHTML += '<span class="mod-chip">Pointillism</span>';
    }

    dom.canvasHint.textContent = state.activePointillism
      ? 'Pointillism ON — click to place dots (no dragging!)'
      : 'Recreate the original on the left • Drag to paint';

    dom.liveStandings.classList.toggle('hidden', mode !== 'multi');
    if (mode === 'multi') {
      renderStandings(state.roomPlayers.map((p) => ({ id: p.id, name: p.name, score: 0 })));
    }

    renderPaletteButtons();
    syncBrushUI();
    renderScoreHud(0);
    dom.timerHud.classList.remove('urgent');
    dom.timerDisplay.textContent = formatTime(duration);
    updateGridHud(Date.now());

    dom.countdownOverlay.classList.remove('hidden');
    dom.countdownText.textContent = '3';
    SoundFX.countdown(3);

    showView('game');

    state.rafId = requestAnimationFrame(renderLoop);

    let lastCountdownNum = 3;
    const syncClock = () => {
      const serverNow = Date.now() + (mode === 'multi' ? state.serverOffsetMs : 0);

      if (state.phase === 'countdown') {
        const msToStart = state.roundStartsAt - serverNow;
        if (msToStart <= 0) {
          state.phase = 'playing';
          dom.countdownText.textContent = 'PAINT!';
          SoundFX.countdown(0);
          setTimeout(() => {
            if (state.phase === 'playing') {
              dom.countdownOverlay.classList.add('hidden');
            }
          }, 420);
          if (mode === 'multi') {
            state.scorePushInterval = setInterval(() => {
              if (state.phase === 'playing') {
                sendWs({ type: 'score', score: state.currentScore });
              }
            }, 900);
          }
          drawCursor();
        } else {
          const n = Math.ceil(msToStart / 1000);
          if (n !== lastCountdownNum) {
            lastCountdownNum = n;
            dom.countdownText.textContent = String(n);
            SoundFX.countdown(n);
          }
        }
        return;
      }

      if (state.phase === 'playing') {
        const msLeft = Math.max(0, state.roundEndsAt - serverNow);
        const secLeft = Math.ceil(msLeft / 1000);
        dom.timerDisplay.textContent = formatTime(msLeft / 1000);
        updateGridHud(Date.now());

        if (secLeft <= 10 && secLeft > 0) {
          dom.timerHud.classList.add('urgent');
          if (secLeft !== state.lastTickSecond) {
            state.lastTickSecond = secLeft;
            SoundFX.tick(secLeft <= 3);
          }
        } else {
          dom.timerHud.classList.remove('urgent');
        }

        if (msLeft <= 0) {
          if (mode === 'solo') {
            finishSoloRound();
          } else {
            submitMultiRound();
          }
        }
      }
    };

    state.tickInterval = setInterval(syncClock, 100);
    syncClock();
  }

  function finishSoloRound() {
    if (state.phase === 'idle') return;
    if (state.dirty) {
      paintCtx.putImageData(state.playerImageData, 0, 0);
      state.dirty = false;
    }
    computeAndUpdateScore(true);
    const finalScore = state.currentScore;
    const snapshot = composeSnapshot();
    state.lastExportDataUrl = snapshot;
    const painting = state.activePainting;

    state.phase = 'idle';
    stopRoundTimers();
    clearGrids();

    SoundFX.timeUpChord();

    const record = saveBestScore(painting.id, finalScore);
    if (record.isNew && finalScore >= 15) {
      setTimeout(() => SoundFX.newBest(), 650);
    }

    const grade = getGrade(finalScore);
    dom.resultsHeading.textContent = "Time's Up! Gallery Unveiled";
    const mods = [];
    if (state.activeTinyBrush) mods.push('Tiny Brush Only');
    if (state.activePointillism) mods.push('Pointillism');
    dom.resultsMeta.textContent = `${painting.title} (${painting.artist}) • ${state.activeDuration}s${mods.length ? ' • ' + mods.join(', ') : ''}`;

    dom.resultsSolo.classList.remove('hidden');
    dom.resultsMulti.classList.add('hidden');

    dom.resultOrigImg.src = painting.dataUrl;
    dom.resultOrigCaption.textContent = `${painting.title}`;
    dom.resultPlayerImg.src = snapshot;
    dom.resultPlayerCaption.textContent = `${finalScore.toFixed(1)}% match`;
    dom.resultScoreBig.textContent = `${finalScore.toFixed(1)}%`;
    dom.resultScoreBig.style.color = grade.color;
    dom.resultGradeStamp.textContent = grade.label;

    if (record.isNew) {
      dom.resultBestBadge.textContent = `NEW BEST! ${record.best.toFixed(1)}%`;
      dom.resultBestBadge.classList.add('new-best');
    } else {
      dom.resultBestBadge.textContent = `Personal Best: ${record.best.toFixed(1)}%`;
      dom.resultBestBadge.classList.remove('new-best');
    }

    renderSoloGallery();
    showView('results');
  }

  function submitMultiRound() {
    if (state.phase === 'submitting' || state.phase === 'idle') return;
    state.phase = 'submitting';
    if (state.dirty) {
      paintCtx.putImageData(state.playerImageData, 0, 0);
      state.dirty = false;
    }
    computeAndUpdateScore(true);
    const snapshot = composeSnapshot();
    state.lastExportDataUrl = snapshot;
    stopRoundTimers();
    clearGrids();

    SoundFX.timeUpChord();
    dom.countdownOverlay.classList.remove('hidden');
    dom.countdownText.textContent = "TIME'S UP!";

    sendWs({
      type: 'submit',
      score: state.currentScore,
      snapshot,
    });
  }

  function showMultiResults(msg) {
    state.phase = 'idle';
    stopRoundTimers();
    clearGrids();
    dom.countdownOverlay.classList.add('hidden');

    const painting = PAINTINGS[msg.paintingId] || state.activePainting || PAINTINGS[0];
    const settings = msg.settings || {};
    const mods = [];
    if (settings.tinyBrush) mods.push('Tiny Brush Only');
    if (settings.pointillism) mods.push('Pointillism');

    dom.resultsHeading.textContent = 'Forgery Showdown Results';
    dom.resultsMeta.textContent = `${painting.title} (${painting.artist}) • ${settings.duration || state.activeDuration}s${mods.length ? ' • ' + mods.join(', ') : ''}`;

    dom.resultsSolo.classList.add('hidden');
    dom.resultsMulti.classList.remove('hidden');

    dom.multiOrigImg.src = painting.dataUrl;
    dom.multiOrigCaption.textContent = painting.title;
    dom.resultsGallery.innerHTML = '';

    for (const entry of msg.rankings || []) {
      const card = document.createElement('div');
      card.className = 'rank-card' + (entry.rank <= 3 ? ` rank-${entry.rank}` : '');

      const head = document.createElement('div');
      head.className = 'rank-head';
      const medal = document.createElement('span');
      medal.className = 'rank-medal';
      medal.textContent = `#${entry.rank}`;
      const score = document.createElement('span');
      score.className = 'rank-score';
      score.textContent = `${Number(entry.score || 0).toFixed(1)}%`;
      head.appendChild(medal);
      head.appendChild(score);

      const imgWrap = document.createElement('div');
      imgWrap.className = 'rank-img-wrap';
      if (entry.snapshot) {
        const img = document.createElement('img');
        img.className = 'pixel-img';
        img.alt = `${entry.name}'s forgery`;
        img.src = entry.snapshot;
        imgWrap.appendChild(img);
      } else {
        const miss = document.createElement('span');
        miss.className = 'rank-missing';
        miss.textContent = 'No canvas received';
        imgWrap.appendChild(miss);
      }

      const name = document.createElement('div');
      name.className = 'rank-name';
      name.textContent = entry.id === state.playerId ? `${entry.name} (You)` : entry.name;

      card.appendChild(head);
      card.appendChild(imgWrap);
      card.appendChild(name);
      dom.resultsGallery.appendChild(card);
    }

    syncMultiResultButtons();
    showView('results');
  }

  function syncMultiResultButtons() {
    dom.btnMultiLobby.classList.toggle('hidden', !state.isHost);
    dom.multiWaitNote.classList.toggle('hidden', state.isHost);
  }

  // =========================================================================
  // Keyboard Shortcuts
  // =========================================================================
  function onKeyDown(e) {
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (state.phase !== 'playing' && state.phase !== 'countdown') return;

    // Cheeky block on Undo/Redo shortcuts
    if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'z' || e.key.toLowerCase() === 'y')) {
      e.preventDefault();
      SoundFX.blocked();
      dom.rulesStamp.classList.remove('shake');
      void dom.rulesStamp.offsetWidth;
      dom.rulesStamp.classList.add('shake');
      setTimeout(() => dom.rulesStamp.classList.remove('shake'), 340);
      showToast('No Undo! Live with your brushstrokes.', true);
      return;
    }

    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const key = e.key.toLowerCase();
    if (key >= '1' && key <= '6') {
      selectColor(parseInt(key, 10) - 1);
      return;
    }

    if (key === 'q') {
      selectBrush(0);
    } else if (key === 'w') {
      selectBrush(1);
    } else if (key === 'e') {
      selectBrush(2);
    } else if (key === '[') {
      selectBrush(state.brushIndex - 1);
    } else if (key === ']') {
      selectBrush(state.brushIndex + 1);
    } else if (key === 'g') {
      activateGridAssist();
    }
  }

  // =========================================================================
  // WebSocket Multiplayer Client (relative path friendly for subpath proxies)
  // =========================================================================
  function buildWsUrl() {
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const basePath = location.pathname.endsWith('/')
      ? location.pathname
      : location.pathname.replace(/[^/]*$/, '');
    return `${proto}//${location.host}${basePath}ws`;
  }

  function updateWsBadge() {
    dom.wsStatus.textContent = state.wsConnected ? 'Online' : 'Offline';
    dom.wsStatus.classList.toggle('online', state.wsConnected);
  }

  function connectWs(onReady) {
    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
      if (onReady) onReady();
      return;
    }
    if (state.ws && state.ws.readyState === WebSocket.CONNECTING) {
      if (onReady) state.pendingAction = onReady;
      return;
    }

    if (onReady) state.pendingAction = onReady;

    try {
      const ws = new WebSocket(buildWsUrl());
      state.ws = ws;

      ws.addEventListener('open', () => {
        state.wsConnected = true;
        updateWsBadge();
        if (state.pendingAction) {
          const fn = state.pendingAction;
          state.pendingAction = null;
          fn();
        }
      });

      ws.addEventListener('message', (ev) => {
        let msg;
        try {
          msg = JSON.parse(ev.data);
        } catch {
          return;
        }
        handleServerMessage(msg);
      });

      ws.addEventListener('close', () => {
        state.wsConnected = false;
        state.ws = null;
        updateWsBadge();
        if (state.roomCode) {
          showToast('Disconnected from multiplayer server.', true);
          resetMultiplayerState();
          if (state.mode === 'multi') {
            stopRoundTimers();
            clearGrids();
            state.phase = 'idle';
            showView('home');
          }
        }
      });

      ws.addEventListener('error', () => {
        state.wsConnected = false;
        updateWsBadge();
        if (state.pendingAction) {
          state.pendingAction = null;
          showToast('Could not reach multiplayer server.', true);
        }
      });
    } catch {
      state.wsConnected = false;
      updateWsBadge();
    }
  }

  function sendWs(payload) {
    if (state.ws && state.ws.readyState === WebSocket.OPEN) {
      state.ws.send(JSON.stringify(payload));
    }
  }

  function resetMultiplayerState() {
    state.roomCode = null;
    state.playerId = null;
    state.isHost = false;
    state.roomPlayers = [];
  }

  function handleServerMessage(msg) {
    switch (msg.type) {
      case 'room_joined': {
        state.roomCode = msg.code;
        state.playerId = msg.playerId;
        state.isHost = Boolean(msg.isHost);
        showView('lobby');
        break;
      }
      case 'room_state': {
        state.roomCode = msg.code;
        state.isHost = msg.hostId === state.playerId;
        state.roomSettings = { ...msg.settings };
        state.roomPlayers = msg.players || [];
        if (typeof msg.serverNow === 'number') {
          state.serverOffsetMs = msg.serverNow - Date.now();
        }
        if (msg.state === 'lobby') {
          if (state.phase === 'idle') {
            showView('lobby');
          }
          renderLobby();
        } else if (msg.state === 'results' && views.results.classList.contains('active')) {
          syncMultiResultButtons();
        }
        break;
      }
      case 'round_start': {
        if (typeof msg.serverNow === 'number') {
          state.serverOffsetMs = msg.serverNow - Date.now();
        }
        startRound({
          mode: 'multi',
          paintingId: msg.paintingId,
          duration: msg.duration,
          tinyBrush: msg.tinyBrush,
          pointillism: msg.pointillism,
          startsAt: msg.startsAt,
          endsAt: msg.endsAt,
        });
        break;
      }
      case 'scores': {
        if (Array.isArray(msg.scores)) {
          renderStandings(msg.scores);
        }
        break;
      }
      case 'round_end': {
        if (typeof msg.serverNow === 'number') {
          state.serverOffsetMs = msg.serverNow - Date.now();
        }
        submitMultiRound();
        break;
      }
      case 'results': {
        showMultiResults(msg);
        break;
      }
      case 'left_room': {
        resetMultiplayerState();
        stopRoundTimers();
        clearGrids();
        state.phase = 'idle';
        showView('home');
        break;
      }
      case 'error': {
        showToast(msg.message || 'Server error.', true);
        break;
      }
      default:
        break;
    }
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(successMsg),
        () => fallbackCopy(text, successMsg)
      );
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch {
      showToast(`Code: ${text}`);
    }
    document.body.removeChild(ta);
  }

  function getArtistName() {
    const name = dom.inputName.value.trim().slice(0, 18);
    prefs.name = name;
    saveJson(STORAGE_PREFS_KEY, prefs);
    return name;
  }

  // =========================================================================
  // Event Wiring
  // =========================================================================
  function wireEvents() {
    // Sound toggles across all views
    dom.btnSound.addEventListener('click', toggleSound);
    document.querySelectorAll('.btn-sound-sync').forEach((btn) => {
      btn.addEventListener('click', toggleSound);
    });

    // Solo setup
    dom.soloTimers.querySelectorAll('.pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.soloConfig.duration = Number(btn.dataset.duration);
        dom.soloTimers.querySelectorAll('.pill').forEach((el) => el.classList.toggle('active', el === btn));
        SoundFX.colorClick(1);
      });
    });

    dom.soloModTiny.addEventListener('change', () => {
      state.soloConfig.tinyBrush = dom.soloModTiny.checked;
    });
    dom.soloModPoint.addEventListener('change', () => {
      state.soloConfig.pointillism = dom.soloModPoint.checked;
    });

    dom.btnSoloStart.addEventListener('click', () => {
      SoundFX.ensure();
      const now = Date.now();
      startRound({
        mode: 'solo',
        paintingId: state.soloConfig.paintingId,
        duration: state.soloConfig.duration,
        tinyBrush: state.soloConfig.tinyBrush,
        pointillism: state.soloConfig.pointillism,
        startsAt: now + 3000,
        endsAt: now + 3000 + state.soloConfig.duration * 1000,
      });
    });

    // Multiplayer Home controls
    dom.inputName.value = prefs.name || '';
    dom.inputRoomCode.addEventListener('input', () => {
      dom.inputRoomCode.value = dom.inputRoomCode.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
    });

    dom.btnCreateRoom.addEventListener('click', () => {
      SoundFX.ensure();
      const name = getArtistName();
      connectWs(() => sendWs({ type: 'create_room', name }));
    });

    dom.joinForm.addEventListener('submit', (e) => {
      e.preventDefault();
      SoundFX.ensure();
      const code = dom.inputRoomCode.value.trim().toUpperCase();
      if (code.length !== 4) {
        showToast('Enter a 4-letter room code.', true);
        dom.inputRoomCode.focus();
        return;
      }
      const name = getArtistName();
      connectWs(() => sendWs({ type: 'join_room', code, name }));
    });

    // Lobby controls
    dom.btnLobbyLeave.addEventListener('click', () => {
      sendWs({ type: 'leave_room' });
    });

    dom.btnCopyCode.addEventListener('click', () => {
      if (state.roomCode) copyText(state.roomCode, `Copied room code ${state.roomCode}`);
    });

    dom.btnCopyLink.addEventListener('click', () => {
      if (!state.roomCode) return;
      const url = new URL(location.href);
      url.searchParams.set('room', state.roomCode);
      copyText(url.toString(), 'Copied invite link!');
    });

    dom.lobbyTimers.querySelectorAll('.pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!state.isHost) return;
        sendWs({ type: 'update_settings', duration: Number(btn.dataset.duration) });
      });
    });

    dom.lobbyModTiny.addEventListener('change', () => {
      if (!state.isHost) return;
      sendWs({ type: 'update_settings', tinyBrush: dom.lobbyModTiny.checked });
    });

    dom.lobbyModPoint.addEventListener('change', () => {
      if (!state.isHost) return;
      sendWs({ type: 'update_settings', pointillism: dom.lobbyModPoint.checked });
    });

    dom.btnLobbyStart.addEventListener('click', () => {
      if (!state.isHost) return;
      SoundFX.ensure();
      sendWs({ type: 'start_game' });
    });

    // Studio canvas events
    dom.paintCanvas.addEventListener('pointerdown', onPointerDown);
    dom.paintCanvas.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    dom.paintCanvas.addEventListener('pointerleave', onPointerLeave);
    dom.paintCanvas.addEventListener('contextmenu', (e) => e.preventDefault());

    // Brush & grid buttons
    dom.brushControls.querySelectorAll('.brush-btn').forEach((btn) => {
      btn.addEventListener('click', () => selectBrush(Number(btn.dataset.brush)));
    });
    dom.btnGrid.addEventListener('click', activateGridAssist);

    dom.btnQuitGame.addEventListener('click', () => {
      stopRoundTimers();
      clearGrids();
      state.phase = 'idle';
      dom.countdownOverlay.classList.add('hidden');
      if (state.mode === 'multi' && state.roomCode) {
        sendWs({ type: 'leave_room' });
      } else {
        showView('home');
      }
    });

    // Solo Results buttons
    dom.btnSoloReplay.addEventListener('click', () => {
      const now = Date.now();
      startRound({
        mode: 'solo',
        paintingId: state.soloConfig.paintingId,
        duration: state.soloConfig.duration,
        tinyBrush: state.soloConfig.tinyBrush,
        pointillism: state.soloConfig.pointillism,
        startsAt: now + 3000,
        endsAt: now + 3000 + state.soloConfig.duration * 1000,
      });
    });

    dom.btnSoloNext.addEventListener('click', () => {
      state.soloConfig.paintingId = (state.soloConfig.paintingId + 1) % PAINTINGS.length;
      renderSoloGallery();
      const now = Date.now();
      startRound({
        mode: 'solo',
        paintingId: state.soloConfig.paintingId,
        duration: state.soloConfig.duration,
        tinyBrush: state.soloConfig.tinyBrush,
        pointillism: state.soloConfig.pointillism,
        startsAt: now + 3000,
        endsAt: now + 3000 + state.soloConfig.duration * 1000,
      });
    });

    dom.btnSoloDownload.addEventListener('click', () => {
      if (!state.lastExportDataUrl || !state.activePainting) return;
      const a = document.createElement('a');
      const slug = state.activePainting.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      a.download = `forgery-${slug}.png`;
      a.href = state.lastExportDataUrl;
      a.click();
    });

    dom.btnSoloHome.addEventListener('click', () => {
      renderSoloGallery();
      showView('home');
    });

    // Multiplayer Results buttons
    dom.btnMultiLobby.addEventListener('click', () => {
      if (state.isHost) {
        sendWs({ type: 'return_lobby' });
      }
    });

    dom.btnMultiLeave.addEventListener('click', () => {
      sendWs({ type: 'leave_room' });
    });

    window.addEventListener('keydown', onKeyDown);
  }

  // =========================================================================
  // Boot
  // =========================================================================
  function init() {
    buildPaintingCache();
    syncSoundButtons();
    renderSoloGallery();
    wireEvents();

    // Support invite links (?room=XXXX)
    const params = new URLSearchParams(location.search);
    const inviteCode = params.get('room');
    if (inviteCode) {
      const cleaned = inviteCode.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
      if (cleaned.length === 4) {
        dom.inputRoomCode.value = cleaned;
        showToast(`Invite code "${cleaned}" loaded — enter your name and join!`);
      }
    }

    // Attempt non-blocking background WebSocket connect so status badge shows Online
    connectWs();
  }

  init();
})();

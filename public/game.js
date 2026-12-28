(() => {
  'use strict';

  const { SIZE, PAINTINGS, WORDS, FREE_PALETTE, buildPaintingCache } = window.SHARA_DATA;
  const TOTAL_PIXELS = SIZE * SIZE;
  const DIST_THRESHOLD = 260;
  const SCORE_THROTTLE_MS = 200;
  const GRID_ACTIVE_MS = 4000;
  const GRID_COOLDOWN_MS = 10000;
  const RAW_BG_HEX = '#ece7dc';
  const RAW_BG_NMA_HEX = '#f1eafb';
  const MAX_SNAPSHOT_LEN = 74000;

  const STORAGE_BEST_KEY = 'sharaArt_bestScores_v1';
  const STORAGE_PREFS_KEY = 'sharaArt_prefs_v1';
  const LEGACY_BEST_KEY = 'sloppyForgeries_bestScores_v1';
  const LEGACY_PREFS_KEY = 'sloppyForgeries_prefs_v1';

  const I18N = {
    en: {
      pageTitle: 'SharaArt — Speed-Painting Studio',
      brand: 'SharaArt',
      tagline: 'Speed-painting battles & Draw the Word studio',
      welcomeTitle: 'Welcome to SharaArt!',
      welcomeSub: 'Pick your artist name before stepping into the studio.',
      artistNameLabel: 'Artist Name',
      artistNamePlaceholder: 'e.g. Dara, Sara, NMA',
      randomBtn: 'Random',
      nmaUnlocked: 'Royal Purple Studio unlocked for NMA!',
      enterStudio: 'Enter Studio',
      statusOnline: 'Online',
      statusOffline: 'Offline',
      sfxOn: 'SFX: ON',
      sfxOff: 'SFX: OFF',
      sfxShortOn: 'SFX',
      sfxShortOff: 'MUTE',
      soloTitle: 'Solo Studio',
      modeForgery: 'Masterpiece Copy',
      modeWord: 'Draw the Word',
      soloGalleryNote: '16 painterly masterpieces • Local best scores',
      wordModeHeading: 'Draw the Word Challenge',
      wordModeDesc: 'Get a fun prompt like Duck or Pomegranate and paint it from imagination with 10 bright colors!',
      categoryLabel: 'Category',
      catAll: 'All (64)',
      catAnimals: 'Animals',
      catFood: 'Food',
      catObjects: 'Objects',
      catNature: 'Nature',
      soloWordTip: 'Download your finished drawing as a crisp PNG at the end!',
      timerLabel: 'Timer',
      modifiersLabel: 'Modifiers',
      modTiny: 'Tiny Brush',
      modPoint: 'Pointillism',
      startPainting: 'Start Painting',
      startWord: 'Start Drawing',
      multiTitle: 'Online Multiplayer',
      multiNote: 'Up to 8 artists',
      createRoom: 'Create Private Room',
      orJoin: 'or join a friend',
      joinRoom: 'Join Room',
      rulesTitle: 'Studio Rules & Keys',
      keyColors: 'Switch palette color',
      keyBrushes: 'Medium, Big, Too Big',
      keyGrid: 'Grid assist (cooldown)',
      strictRules: 'NO UNDO • NO FILL • NO ERASER',
      leaveRoom: '← Leave Room',
      roomCodeLabel: 'ROOM CODE',
      copyCode: 'Copy Code',
      copyInvite: 'Copy Invite',
      playersTitle: 'Artists in Room',
      lobbySetupTitle: 'Exhibition Setup',
      lobbyWordHeading: 'Draw the Word & Vote!',
      lobbyWordDesc: 'Everyone draws the same prompt. When time ends, rate each other with 1–5 stars — highest points wins!',
      customWordLabel: 'Optional Custom Word (Host)',
      customWordPlaceholder: 'Leave blank for random prompt...',
      startRound: 'Start Round!',
      waitingHostBtn: 'Waiting for Host...',
      hostRoleHint: 'You are the host. Choose a mode and start when everyone is ready!',
      guestRoleHint: 'Waiting for the room host to start the round...',
      hostControls: 'Host controls (editable)',
      guestControls: 'Host controls (read-only)',
      accuracyLabel: 'ACCURACY',
      drawThis: 'DRAW:',
      timeLabel: 'TIME',
      quitBtn: 'Quit',
      paletteLabel: 'PALETTE',
      brushLabel: 'BRUSH',
      brushMed: 'Med',
      brushBig: 'Big',
      brushHuge: 'Huge',
      tinyOnly: 'Tiny Only',
      assistLabel: 'ASSIST',
      gridWord: 'Grid',
      hintCopyDrag: 'Recreate the original on the left • Drag to paint',
      hintCopyDots: 'Pointillism ON — click to place dots (no dragging!)',
      hintWordDrag: 'Draw the word from imagination • Drag to paint',
      hintWordDots: 'Pointillism ON — tap dots to draw the word!',
      paintGo: 'PAINT!',
      timesUp: "TIME'S UP!",
      voteTitle: 'Rate the Drawings!',
      voteHint: 'Give each artist 1 to 5 stars (1 star = 10 pts). You cannot vote for yourself!',
      submitVotes: 'Submit Votes',
      waitingVotes: 'Votes sent! Waiting for other artists...',
      yourDrawing: 'Your Drawing',
      resultsHeading: 'Exhibition Complete!',
      resultsWordHeading: 'Prompt Complete!',
      resultsShowdown: 'Showdown Results',
      originalLabel: 'Original',
      yourArtLabel: 'Your Artwork',
      playAgain: 'Play Again',
      nextPainting: 'Next Painting',
      drawAnother: 'Draw Another Word',
      downloadPng: 'Download PNG',
      dlShort: 'PNG',
      backGallery: 'Back to Gallery',
      backToLobby: 'Play Again / Lobby',
      waitingHostRound: 'Waiting for host to start another round...',
      leaveRoomBtn: 'Leave Room',
      noRecord: 'No record yet',
      bestPrefix: 'Best',
      personalBest: 'Personal Best',
      newBest: 'NEW BEST!',
      randomTile: 'Random',
      randomSub: 'Surprise pick',
      hostBadge: 'HOST',
      youSuffix: '(You)',
      noCanvas: 'No canvas received',
      ptsUnit: 'pts',
      starsLabel: 'stars',
      creativityScore: 'Creativity Score',
      colorsUsed: 'colors used',
      coverage: 'canvas filled',
      toastNoUndo: 'No Undo! Live with your brushstrokes.',
      toastTinyLock: 'Tiny Brush Only modifier is active!',
      toastGridCd: 'Grid cooling down',
      toastCodeErr: 'Enter a 4-letter room code.',
      toastCopiedCode: 'Copied room code',
      toastCopiedLink: 'Copied invite link!',
      toastOffline: 'Could not reach multiplayer server.',
      toastDisconnected: 'Disconnected from multiplayer server.',
      toastInviteLoaded: 'Invite code loaded — join when ready!',
      toastEnterName: 'Please enter a name (or tap Random).',
      toastNameUpdated: 'Artist name updated!',
      toastVotesSent: 'Votes submitted!',
      gradeGrand: 'GRAND MASTER',
      gradeFooler: 'MUSEUM FOOLER',
      gradePassable: 'PASSABLE FAKE',
      gradeSquint: 'SQUINT & PRAY',
      gradeModern: 'MODERN ART?',
      gradeShock: "CRITIC'S SHOCK",
      wordGradeAmazing: 'GALLERY STAR',
      wordGradeGreat: 'SUPER DOODLE',
      wordGradeFun: 'NICE SKETCH',
      wordGradeTiny: 'MINIMALIST!',
      votedCount: 'voted',
      downloaded: 'Saved PNG!',
    },
    ku: {
      pageTitle: 'شەڕە ئاڕت — ستۆدیۆی وێنەکێشانی خێرا',
      brand: 'شەڕە ئاڕت',
      tagline: 'پێشبڕکێی وێنەکێشانی خێرا و وێنەکێشانی وشە',
      welcomeTitle: 'بەخێربێیت بۆ شەڕە ئاڕت!',
      welcomeSub: 'پێش چوونە ژوورەوە ناوی هونەرمەندەکەت هەڵبژێرە.',
      artistNameLabel: 'ناوی یاریزان',
      artistNamePlaceholder: 'نموونە: دارا، سارا، NMA',
      randomBtn: 'هەڕەمەکی',
      nmaUnlocked: 'ڕووکاری مۆری شاهانە بۆ NMA کرایەوە!',
      enterStudio: 'چوونە ناو ستۆدیۆ',
      statusOnline: 'سەرهێڵ',
      statusOffline: 'بێهێڵ',
      sfxOn: 'دەنگ: هەڵ',
      sfxOff: 'دەنگ: کوژ',
      sfxShortOn: 'دەنگ',
      sfxShortOff: 'بێدەنگ',
      soloTitle: 'ستۆدیۆی تاکەکەسی',
      modeForgery: 'لاسایکردنەوەی تابلۆ',
      modeWord: 'وێنەکێشانی وشە',
      soloGalleryNote: '١٦ تابلۆی ناسراوی جیهانی • باشترین ئەنجامەکانت',
      wordModeHeading: 'چالێنجی وێنەکێشانی وشە',
      wordModeDesc: 'وشەیەکی خۆش وەک «مراوی» یان «هەنار» وەردەگریت و بە ١٠ ڕەنگی جوان دەیکێشیت!',
      categoryLabel: 'جۆر',
      catAll: 'هەمووی (٦٤)',
      catAnimals: 'ئاژەڵان',
      catFood: 'خواردن',
      catObjects: 'شتومەک',
      catNature: 'سروشت',
      soloWordTip: 'لە کۆتاییدا دەتوانیت وێنەکەت بە کوالێتی PNG دابەزێنیت!',
      timerLabel: 'کات',
      modifiersLabel: 'مۆدەکان',
      modTiny: 'فڵچەی بچووک',
      modPoint: 'تەنها خاڵ',
      startPainting: 'دەستپێکردن',
      startWord: 'دەست بە کێشان بکە',
      multiTitle: 'یاریی سەرهێڵ',
      multiNote: 'تا ٨ یاریزان',
      createRoom: 'دروستکردنی ژووری تایبەت',
      orJoin: 'یان بچۆ ژوورێکی هاوڕێت',
      joinRoom: 'چوونە ژوورەوە',
      rulesTitle: 'یاسا و دوگمەکان',
      keyColors: 'گۆڕینی ڕەنگ',
      keyBrushes: 'قەبارەی فڵچە',
      keyGrid: 'تۆڕی یارمەتیدەر',
      strictRules: 'بێ گەڕانەوە • بێ پڕکردنەوە • بێ سڕینەوە',
      leaveRoom: 'دەرچوون لە ژوور',
      roomCodeLabel: 'کۆدی ژوور',
      copyCode: 'کۆپیکردنی کۆد',
      copyInvite: 'کۆپیکردنی لینک',
      playersTitle: 'هونەرمەندەکانی ژوور',
      lobbySetupTitle: 'ڕێکخستنی پێشانگا',
      lobbyWordHeading: 'وشەکە بکێشە و دەنگ بدە!',
      lobbyWordDesc: 'هەمووان هەمان وشە دەکێشن. لە کۆتاییدا بە ١ تا ٥ ئەستێرە دەنگ بدەن — زۆرترین خاڵ براوەیە!',
      customWordLabel: 'وشەی تایبەتی میواندار (ئارەزوومەندانە)',
      customWordPlaceholder: 'بە بەتاڵی بهێڵە بۆ وشەی هەڕەمەکی...',
      startRound: 'دەستپێکردنی خول!',
      waitingHostBtn: 'چاوەڕێی میواندارین...',
      hostRoleHint: 'تۆ میوانداریت! جۆرێک هەڵبژێرە و یارییەکە دەستپێبکە.',
      guestRoleHint: 'چاوەڕێی میواندار بکە بۆ دەستپێکردن...',
      hostControls: 'کۆنتڕۆڵی میواندار (دەستکاریکراو)',
      guestControls: 'کۆنتڕۆڵی میواندار (تەنها پیشاندان)',
      accuracyLabel: 'هاوشێوەیی',
      drawThis: 'بیکێشە:',
      timeLabel: 'کات',
      quitBtn: 'دەرچوون',
      paletteLabel: 'ڕەنگەکان',
      brushLabel: 'فڵچە',
      brushMed: 'ناوەند',
      brushBig: 'گەورە',
      brushHuge: 'زۆر گەورە',
      tinyOnly: 'تەنها بچووک',
      assistLabel: 'یارمەتی',
      gridWord: 'تۆڕ',
      hintCopyDrag: 'تابلۆی لای چەپ لاسای بکەرەوە • ڕایبکێشە بۆ کێشان',
      hintCopyDots: 'مۆدی خاڵ چالاکە — تەنها کرتە بکە (ڕاکێشان نییە!)',
      hintWordDrag: 'وشەکە بە خەیاڵی خۆت بکێشە • ڕایبکێشە بۆ کێشان',
      hintWordDots: 'مۆدی خاڵ چالاکە — بە خاڵ وشەکە بکێشە!',
      paintGo: 'بیکێشە!',
      timesUp: 'کات تەواو بوو!',
      voteTitle: 'دەنگ بە وێنەکان بدەن!',
      voteHint: '١ تا ٥ ئەستێرە بە هەر هونەرمەندێک بدە (١ ئەستێرە = ١٠ خاڵ). ناتوانیت دەنگ بە خۆت بدەیت!',
      submitVotes: 'ناردنی دەنگەکان',
      waitingVotes: 'دەنگەکانت نێردران! چاوەڕێی ئەوانی تر...',
      yourDrawing: 'وێنەی خۆت',
      resultsHeading: 'پێشانگاکە تەواو بوو!',
      resultsWordHeading: 'خولی وشە تەواو بوو!',
      resultsShowdown: 'ئەنجامی کۆتایی پێشبڕکێ',
      originalLabel: 'بنەڕەتی',
      yourArtLabel: 'تابلۆکەت',
      playAgain: 'دووبارە یاری بکە',
      nextPainting: 'تابلۆی داهاتوو',
      drawAnother: 'وشەیەکی تر بکێشە',
      downloadPng: 'دابەزاندنی PNG',
      dlShort: 'دابەزاندن',
      backGallery: 'گەڕانەوە بۆ پێشانگا',
      backToLobby: 'گەڕانەوە بۆ ژوور',
      waitingHostRound: 'چاوەڕێی میواندارین بۆ خولێکی نوێ...',
      leaveRoomBtn: 'دەرچوون لە ژوور',
      noRecord: 'هێشتا تۆمار نییە',
      bestPrefix: 'باشترین',
      personalBest: 'باشترین ئەنجامت',
      newBest: 'ڕیکۆردی نوێ!',
      randomTile: 'هەڕەمەکی',
      randomSub: 'هەڵبژاردنی شانس',
      hostBadge: 'میواندار',
      youSuffix: '(تۆ)',
      noCanvas: 'وێنە نەگەیشتووە',
      ptsUnit: 'خاڵ',
      starsLabel: 'ئەستێرە',
      creativityScore: 'خاڵی داهێنان',
      colorsUsed: 'ڕەنگ بەکارهاتووە',
      coverage: 'پڕبوونەوەی تابلۆ',
      toastNoUndo: 'گەڕانەوە نییە! لەگەڵ هەڵەکانتدا بژی.',
      toastTinyLock: 'مۆدی فڵچەی بچووک چالاکە!',
      toastGridCd: 'تۆڕ پشوو دەدات',
      toastCodeErr: 'کۆدێکی ٤ پیتی بنووسە.',
      toastCopiedCode: 'کۆدی ژوور کۆپی کرا',
      toastCopiedLink: 'لینکی بانگهێشت کۆپی کرا!',
      toastOffline: 'نەتوانرا پەیوەندی بە سێرڤەرەوە بکرێت.',
      toastDisconnected: 'پەیوەندی لەگەڵ سێرڤەر پچڕا.',
      toastInviteLoaded: 'کۆدی بانگهێشت دانرا — دەتوانیت بچیتە ژوورەوە!',
      toastEnterName: 'تکایە ناوێک بنووسە یان هەڕەمەکی دابگرە.',
      toastNameUpdated: 'ناوەکەت نوێکرایەوە!',
      toastVotesSent: 'دەنگەکانت تۆمار کران!',
      gradeGrand: 'مامۆستای مەزن',
      gradeFooler: 'فێڵکەری مۆزەخانە',
      gradePassable: 'کۆپیەکی باش',
      gradeSquint: 'چاوت لێی قووچێنە',
      gradeModern: 'هونەری مۆدێرن؟',
      gradeShock: 'شۆکی ڕەخنەگر',
      wordGradeAmazing: 'ئەستێرەی پێشانگا',
      wordGradeGreat: 'وێنەیەکی ناوازە',
      wordGradeFun: 'کارێکی جوان',
      wordGradeTiny: 'زۆر سادە!',
      votedCount: 'دەنگیان دا',
      downloaded: 'وێنەکە دابەزێنرا!',
    },
  };

  const RANDOM_NAMES_EN = ['Dara', 'Sara', 'Azad', 'Kardo', 'Zana', 'Lana', 'Peshraw', 'Narin', 'Shilan', 'Aras'];
  const RANDOM_NAMES_KU = ['دارا', 'سارا', 'ئازاد', 'کاردۆ', 'زانا', 'لانا', 'نارین', 'شیلان', 'ئاراس', 'هێلین'];

  const BRUSHES = [
    { key: 'Q', radius: 4 },
    { key: 'W', radius: 10 },
    { key: 'E', radius: 24 },
  ];
  const TINY_BRUSH = { radius: 2 };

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

  const FREE_RGB = FREE_PALETTE.map(hexToRgb);

  // =========================================================================
  // Procedural Web Audio API SFX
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
      this.tone(400 + idx * 42, 0.055, 'triangle', 0.055);
    },
    brushClick(idx) {
      this.tone(240 + idx * 70, 0.06, 'square', 0.032);
    },
    gridChime() {
      this.tone(587.33, 0.14, 'sine', 0.06, 0);
      this.tone(880, 0.18, 'sine', 0.05, 0.06);
    },
    purpleSparkle() {
      this.tone(523.25, 0.14, 'sine', 0.06, 0);
      this.tone(659.25, 0.14, 'sine', 0.06, 0.07);
      this.tone(783.99, 0.16, 'sine', 0.06, 0.14);
      this.tone(1046.5, 0.28, 'triangle', 0.07, 0.21);
    },
    blocked() {
      this.tone(155, 0.12, 'sawtooth', 0.05, 0);
      this.tone(125, 0.14, 'sawtooth', 0.04, 0.07);
    },
    countdown(n) {
      if (n > 0) this.tone(440, 0.12, 'triangle', 0.09);
      else {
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
  // Storage & Migration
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
      // Ignore storage quota errors
    }
  }

  const bestScores = loadJson(STORAGE_BEST_KEY, loadJson(LEGACY_BEST_KEY, {}));
  const savedPrefs = loadJson(STORAGE_PREFS_KEY, loadJson(LEGACY_PREFS_KEY, null));
  const prefs = {
    name: savedPrefs && typeof savedPrefs.name === 'string' ? savedPrefs.name : '',
    muted: Boolean(savedPrefs && savedPrefs.muted),
    lang: savedPrefs && savedPrefs.lang === 'ku' ? 'ku' : 'en',
  };
  SoundFX.muted = prefs.muted;

  function persistPrefs() {
    saveJson(STORAGE_PREFS_KEY, prefs);
  }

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
  // DOM References
  // =========================================================================
  const $ = (id) => document.getElementById(id);

  const views = {
    home: $('view-home'),
    lobby: $('view-lobby'),
    game: $('view-game'),
    vote: $('view-vote'),
    results: $('view-results'),
  };

  const dom = {
    toast: $('toast'),
    nameModal: $('name-modal'),
    welcomeForm: $('welcome-form'),
    welcomeNameInput: $('welcome-name-input'),
    btnRandomName: $('btn-random-name'),
    nmaPreviewNote: $('nma-preview-note'),
    wsStatus: $('ws-status'),
    soloModeTabs: $('solo-mode-tabs'),
    soloForgeryPane: $('solo-forgery-pane'),
    soloWordPane: $('solo-word-pane'),
    soloWordCats: $('solo-word-cats'),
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
    lobbyModeTabs: $('lobby-mode-tabs'),
    lobbyForgeryPane: $('lobby-forgery-pane'),
    lobbyWordPane: $('lobby-word-pane'),
    lobbyWordCats: $('lobby-word-cats'),
    lobbyCustomWord: $('lobby-custom-word'),
    lobbyGallery: $('lobby-gallery'),
    lobbyTimers: $('lobby-timers'),
    lobbyModTiny: $('lobby-mod-tiny'),
    lobbyModPoint: $('lobby-mod-point'),
    btnLobbyStart: $('btn-lobby-start'),
    gameTitle: $('game-title'),
    gameArtist: $('game-artist'),
    gameModifiers: $('game-modifiers'),
    accuracyHud: $('accuracy-hud'),
    accuracyGrade: $('accuracy-grade'),
    accuracyValue: $('accuracy-value'),
    accuracyFill: $('accuracy-fill'),
    wordPromptBanner: $('word-prompt-banner'),
    wordPromptEmoji: $('word-prompt-emoji'),
    wordPromptMain: $('word-prompt-main'),
    wordPromptSub: $('word-prompt-sub'),
    timerHud: document.querySelector('#view-game .timer-hud'),
    timerDisplay: $('timer-display'),
    btnQuitGame: $('btn-quit-game'),
    liveStandings: $('live-standings'),
    studioStage: $('studio-stage'),
    referenceEasel: $('reference-easel'),
    targetCanvas: $('target-canvas'),
    targetGrid: $('target-grid'),
    targetTitle: $('target-title'),
    targetArtist: $('target-artist'),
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
    voteWordEmoji: $('vote-word-emoji'),
    voteWordText: $('vote-word-text'),
    voteWordSub: $('vote-word-sub'),
    voteProgress: $('vote-progress'),
    voteTimer: $('vote-timer'),
    voteGallery: $('vote-gallery'),
    btnSubmitVotes: $('btn-submit-votes'),
    voteWaitNote: $('vote-wait-note'),
    resultsHeading: $('results-heading'),
    resultsMeta: $('results-meta'),
    resultsSolo: $('results-solo'),
    resultsSoloWord: $('results-solo-word'),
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
    swEmoji: $('sw-emoji'),
    swWord: $('sw-word'),
    swWordSub: $('sw-word-sub'),
    swPlayerImg: $('sw-player-img'),
    swArtistName: $('sw-artist-name'),
    swScoreNote: $('sw-score-note'),
    swScoreBig: $('sw-score-big'),
    swGradeStamp: $('sw-grade-stamp'),
    swDetailBadge: $('sw-detail-badge'),
    btnSwNew: $('btn-sw-new'),
    btnSwDownload: $('btn-sw-download'),
    btnSwHome: $('btn-sw-home'),
    multiWordBanner: $('multi-word-banner'),
    mwEmoji: $('mw-emoji'),
    mwWord: $('mw-word'),
    mwWordSub: $('mw-word-sub'),
    multiResultsLayout: $('multi-results-layout'),
    multiOrigCard: $('multi-orig-card'),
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

  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = SIZE;
  exportCanvas.height = SIZE;
  const exportCtx = exportCanvas.getContext('2d');

  const dlCanvas = document.createElement('canvas');
  dlCanvas.width = SIZE * 3;
  dlCanvas.height = SIZE * 3;
  const dlCtx = dlCanvas.getContext('2d');

  // =========================================================================
  // Application State
  // =========================================================================
  const state = {
    lang: prefs.lang,
    playerName: prefs.name,
    isNma: false,
    mode: 'solo', // 'solo' | 'multi'
    gameMode: 'forgery', // 'forgery' | 'word'
    phase: 'idle', // 'idle' | 'countdown' | 'playing' | 'submitting' | 'voting'
    soloConfig: {
      gameMode: 'forgery',
      paintingId: 0,
      wordCategory: 'all',
      duration: 60,
      tinyBrush: false,
      pointillism: false,
    },
    activePainting: null,
    activeWord: null,
    activePalette: [],
    activeRgbPalette: [],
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
    roundStartsAt: 0,
    roundEndsAt: 0,
    votingEndsAt: 0,
    serverOffsetMs: 0,
    gridActiveUntil: 0,
    gridCooldownUntil: 0,
    gridVisible: false,
    lastExportDataUrl: null,
    lastSoloWordStats: null,
    lastMultiResults: null,
    lastWordId: null,
    rafId: 0,
    tickInterval: null,
    scorePushInterval: null,
    voteInterval: null,
    // Multiplayer
    ws: null,
    wsConnected: false,
    pendingAction: null,
    roomCode: null,
    playerId: null,
    isHost: false,
    roomSettings: {
      gameMode: 'forgery',
      paintingId: 0,
      wordCategory: 'all',
      customWord: '',
      duration: 60,
      tinyBrush: false,
      pointillism: false,
    },
    roomPlayers: [],
    voteEntries: [],
    myVotes: {},
    votesSubmitted: false,
    currentView: 'home',
  };

  // =========================================================================
  // Helpers: i18n, Theme, Toast, Download
  // =========================================================================
  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
  }

  function paintingTitle(p) {
    return state.lang === 'ku' ? p.titleKu : p.title;
  }

  function paintingArtist(p) {
    return state.lang === 'ku' ? p.artistKu : p.artist;
  }

  function wordMain(w) {
    if (!w) return '';
    return state.lang === 'ku' ? w.ku : w.en;
  }

  function wordSub(w) {
    if (!w || w.en === w.ku) return '';
    return state.lang === 'ku' ? w.en : w.ku;
  }

  function isNmaName(raw) {
    const clean = (raw || '').trim();
    return clean.toLowerCase() === 'nma' || clean === 'نما';
  }

  let toastTimer = null;
  function showToast(message, isError = false) {
    dom.toast.textContent = message;
    dom.toast.classList.toggle('error', isError);
    dom.toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => dom.toast.classList.remove('show'), 2300);
  }

  function applyThemeForName(name, announce = false) {
    const shouldBeNma = isNmaName(name);
    const changed = shouldBeNma !== state.isNma;
    state.isNma = shouldBeNma;

    if (shouldBeNma) {
      document.documentElement.dataset.theme = 'nma';
    } else {
      delete document.documentElement.dataset.theme;
    }

    dom.nmaPreviewNote.classList.toggle('hidden', !shouldBeNma);

    const label = (name || '').trim() || (state.lang === 'ku' ? 'هونەرمەند' : 'Artist');
    document.querySelectorAll('.player-pill-name').forEach((el) => {
      el.textContent = shouldBeNma ? `✦ ${label}` : label;
    });

    if (announce && shouldBeNma && changed) {
      SoundFX.purpleSparkle();
      showToast(t('nmaUnlocked'));
    }
  }

  function setPlayerName(raw, { save = true, syncServer = true, announce = true } = {}) {
    const cleaned = (raw || '').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 18);
    state.playerName = cleaned;
    if (dom.inputName.value !== cleaned) dom.inputName.value = cleaned;
    if (save) {
      prefs.name = cleaned;
      persistPrefs();
    }
    applyThemeForName(cleaned, announce);
    if (syncServer && cleaned && state.roomCode && state.wsConnected) {
      sendWs({ type: 'set_name', name: cleaned });
    }
  }

  function openNameModal() {
    dom.welcomeNameInput.value = state.playerName || '';
    dom.nmaPreviewNote.classList.toggle('hidden', !isNmaName(state.playerName));
    dom.nameModal.classList.remove('hidden');
    setTimeout(() => dom.welcomeNameInput.focus(), 40);
  }

  function closeNameModal() {
    dom.nameModal.classList.add('hidden');
  }

  function syncSoundButtons() {
    const full = SoundFX.muted ? t('sfxOff') : t('sfxOn');
    const short = SoundFX.muted ? t('sfxShortOff') : t('sfxShortOn');
    document.querySelectorAll('.btn-sound-sync').forEach((btn) => {
      btn.textContent = btn.id === 'btn-sound-game' ? short : full;
    });
  }

  function toggleSound() {
    SoundFX.muted = !SoundFX.muted;
    prefs.muted = SoundFX.muted;
    persistPrefs();
    syncSoundButtons();
    if (!SoundFX.muted) SoundFX.colorClick(2);
  }

  function updateWsBadge() {
    dom.wsStatus.textContent = state.wsConnected ? t('statusOnline') : t('statusOffline');
    dom.wsStatus.classList.toggle('online', state.wsConnected);
  }

  function getGrade(score) {
    if (score >= 88) return { label: t('gradeGrand'), color: '#2b8a3e' };
    if (score >= 75) return { label: t('gradeFooler'), color: '#2f9e44' };
    if (score >= 60) return { label: t('gradePassable'), color: '#b08900' };
    if (score >= 42) return { label: t('gradeSquint'), color: '#d96b16' };
    if (score >= 24) return { label: t('gradeModern'), color: '#c92a2a' };
    return { label: t('gradeShock'), color: '#8f1d1d' };
  }

  function getWordGrade(score) {
    if (score >= 80) return { label: t('wordGradeAmazing'), color: '#2b8a3e' };
    if (score >= 58) return { label: t('wordGradeGreat'), color: '#275fa1' };
    if (score >= 30) return { label: t('wordGradeFun'), color: '#c4870e' };
    return { label: t('wordGradeTiny'), color: '#c92a2a' };
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  function slugify(str) {
    const s = String(str || 'art').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return s || 'artwork';
  }

  // Export crisp 480x480 nearest-neighbor upscaled PNG
  function downloadPixelPng(dataUrl, filename) {
    if (!dataUrl) return;
    const img = new Image();
    img.onload = () => {
      dlCtx.imageSmoothingEnabled = false;
      dlCtx.clearRect(0, 0, dlCanvas.width, dlCanvas.height);
      dlCtx.drawImage(img, 0, 0, dlCanvas.width, dlCanvas.height);
      const a = document.createElement('a');
      a.download = filename;
      a.href = dlCanvas.toDataURL('image/png');
      a.click();
      showToast(t('downloaded'));
    };
    img.onerror = () => {
      const a = document.createElement('a');
      a.download = filename;
      a.href = dataUrl;
      a.click();
    };
    img.src = dataUrl;
  }

  function showView(name) {
    state.currentView = name;
    for (const [k, el] of Object.entries(views)) {
      el.classList.toggle('active', k === name);
    }
    document.body.classList.toggle('in-game', name === 'game');
  }

  // =========================================================================
  // Complete Language Application (EN / Kurdish Sorani RTL)
  // =========================================================================
  function applyLanguage(lang) {
    state.lang = lang === 'ku' ? 'ku' : 'en';
    prefs.lang = state.lang;
    persistPrefs();

    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ku' ? 'rtl' : 'ltr';
    document.title = t('pageTitle');

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === state.lang);
    });

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      el.textContent = t(key);
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });

    applyThemeForName(state.playerName, false);
    syncSoundButtons();
    updateWsBadge();
    syncSoloModeUI();
    renderSoloGallery();
    if (state.roomCode) renderLobby();
    if (state.phase === 'playing' || state.phase === 'countdown') {
      syncStudioLabels();
      updateGridHud(Date.now());
    }
    if (state.currentView === 'vote') {
      renderVoteHeader();
      renderVotingGallery();
    }
    if (state.currentView === 'results') {
      if (state.mode === 'multi' && state.lastMultiResults) {
        renderMultiResults(state.lastMultiResults);
      } else if (state.mode === 'solo' && state.gameMode === 'word' && state.lastSoloWordStats) {
        renderSoloWordResults(state.lastSoloWordStats);
      } else if (state.mode === 'solo' && state.activePainting) {
        dom.resultGradeStamp.textContent = getGrade(state.currentScore).label;
        dom.resultOrigCaption.textContent = paintingTitle(state.activePainting);
        dom.resultsHeading.textContent = t('resultsHeading');
      }
    }
  }

  // =========================================================================
  // Home & Lobby Renderers
  // =========================================================================
  function syncSoloModeUI() {
    const isWord = state.soloConfig.gameMode === 'word';
    dom.soloModeTabs.querySelectorAll('.mode-tab').forEach((btn) => {
      const active = btn.dataset.mode === state.soloConfig.gameMode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    dom.soloForgeryPane.classList.toggle('hidden', isWord);
    dom.soloWordPane.classList.toggle('hidden', !isWord);
    dom.btnSoloStart.textContent = isWord ? t('startWord') : t('startPainting');

    dom.soloWordCats.querySelectorAll('.cat-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.cat === state.soloConfig.wordCategory);
    });
  }

  function renderPaletteDotsHtml(palette) {
    return `<span class="palette-dots">${palette.map((c) => `<i style="background:${c}"></i>`).join('')}</span>`;
  }

  function renderSoloGallery() {
    dom.soloGallery.innerHTML = '';
    for (const p of PAINTINGS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      const selected = state.soloConfig.paintingId === p.id;
      btn.className = 'painting-card' + (selected ? ' selected' : '');
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', selected ? 'true' : 'false');

      const best = bestScores[String(p.id)];
      const bestText = typeof best === 'number' ? `${best.toFixed(1)}%` : t('noRecord');

      btn.innerHTML = `
        <div class="thumb-wrap"><img class="pixel-img" src="${p.dataUrl}" alt="${paintingTitle(p)}"></div>
        <div class="card-meta">
          <span class="card-title" title="${paintingTitle(p)}">${paintingTitle(p)}</span>
          <div class="card-footer-row">
            <span class="card-best${typeof best === 'number' ? ' has-score' : ''}">${bestText}</span>
            ${renderPaletteDotsHtml(p.palette)}
          </div>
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

    const randBtn = document.createElement('button');
    randBtn.type = 'button';
    randBtn.className = 'painting-card' + (state.roomSettings.paintingId === 'random' ? ' selected' : '');
    randBtn.disabled = !state.isHost;
    randBtn.innerHTML = `
      <div class="thumb-wrap"><div class="thumb-random">?</div></div>
      <div class="card-meta">
        <span class="card-title">${t('randomTile')}</span>
        <span class="card-best">${t('randomSub')}</span>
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
      btn.className = 'painting-card' + (state.roomSettings.paintingId === p.id ? ' selected' : '');
      btn.disabled = !state.isHost;
      btn.innerHTML = `
        <div class="thumb-wrap"><img class="pixel-img" src="${p.dataUrl}" alt="${paintingTitle(p)}"></div>
        <div class="card-meta">
          <span class="card-title" title="${paintingTitle(p)}">${paintingTitle(p)}</span>
          <span class="card-best">${paintingArtist(p)}</span>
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
    dom.lobbyCount.textContent = `${state.roomPlayers.length} / 8`;
    dom.lobbyPlayers.innerHTML = '';

    for (const p of state.roomPlayers) {
      const li = document.createElement('li');
      const isMe = p.id === state.playerId;
      li.className = 'player-item' + (isMe ? ' is-me' : '');
      const nameSpan = document.createElement('span');
      const prefix = isNmaName(p.name) ? '✦ ' : '';
      nameSpan.textContent = isMe ? `${prefix}${p.name} ${t('youSuffix')}` : `${prefix}${p.name}`;
      li.appendChild(nameSpan);
      if (p.isHost) {
        const tag = document.createElement('span');
        tag.className = 'host-tag';
        tag.textContent = t('hostBadge');
        li.appendChild(tag);
      }
      dom.lobbyPlayers.appendChild(li);
    }

    dom.lobbyRoleHint.textContent = state.isHost ? t('hostRoleHint') : t('guestRoleHint');
    dom.lobbySetupBadge.textContent = state.isHost ? t('hostControls') : t('guestControls');

    const isWord = state.roomSettings.gameMode === 'word';
    dom.lobbyModeTabs.querySelectorAll('.mode-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === state.roomSettings.gameMode);
      btn.disabled = !state.isHost;
    });
    dom.lobbyForgeryPane.classList.toggle('hidden', isWord);
    dom.lobbyWordPane.classList.toggle('hidden', !isWord);

    dom.lobbyWordCats.querySelectorAll('.cat-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.cat === (state.roomSettings.wordCategory || 'all'));
      btn.disabled = !state.isHost;
    });

    if (document.activeElement !== dom.lobbyCustomWord) {
      dom.lobbyCustomWord.value = state.roomSettings.customWord || '';
    }
    dom.lobbyCustomWord.disabled = !state.isHost;

    dom.lobbyTimers.querySelectorAll('.pill').forEach((btn) => {
      btn.classList.toggle('active', state.roomSettings.duration === Number(btn.dataset.duration));
      btn.disabled = !state.isHost;
    });

    dom.lobbyModTiny.checked = Boolean(state.roomSettings.tinyBrush);
    dom.lobbyModTiny.disabled = !state.isHost;
    dom.lobbyModPoint.checked = Boolean(state.roomSettings.pointillism);
    dom.lobbyModPoint.disabled = !state.isHost;

    dom.btnLobbyStart.disabled = !state.isHost;
    dom.btnLobbyStart.textContent = state.isHost ? t('startRound') : t('waitingHostBtn');

    renderLobbyGallery();
  }

  function renderStandings(scores) {
    dom.liveStandings.innerHTML = '';
    scores.forEach((entry, idx) => {
      const pill = document.createElement('span');
      pill.className = 'standing-pill' + (entry.id === state.playerId ? ' me' : '');
      pill.textContent = `#${idx + 1} ${entry.name}: ${Number(entry.score || 0).toFixed(1)}%`;
      dom.liveStandings.appendChild(pill);
    });
  }

  // =========================================================================
  // Grid Assist
  // =========================================================================
  function clearGrids() {
    targetGridCtx.clearRect(0, 0, SIZE, SIZE);
    paintGridCtx.clearRect(0, 0, SIZE, SIZE);
    state.gridVisible = false;
  }

  function drawGridOverlay(ctx, isTarget) {
    ctx.clearRect(0, 0, SIZE, SIZE);
    const strokeMain = isTarget ? 'rgba(255,255,255,0.58)' : 'rgba(36,29,23,0.45)';
    const strokeSub = isTarget ? 'rgba(255,255,255,0.24)' : 'rgba(36,29,23,0.18)';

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
      SoundFX.blocked();
      showToast(`${t('toastGridCd')} (${Math.ceil((state.gridCooldownUntil - now) / 1000)}s)`);
      return;
    }

    state.gridActiveUntil = now + GRID_ACTIVE_MS;
    state.gridCooldownUntil = state.gridActiveUntil + GRID_COOLDOWN_MS;
    state.gridVisible = true;
    if (state.gameMode === 'forgery') drawGridOverlay(targetGridCtx, true);
    drawGridOverlay(paintGridCtx, false);
    SoundFX.gridChime();
    updateGridHud(now);
  }

  function updateGridHud(now) {
    if (now < state.gridActiveUntil) {
      const rem = Math.max(0, state.gridActiveUntil - now);
      dom.btnGrid.classList.add('grid-active');
      dom.btnGrid.disabled = false;
      dom.gridBtnLabel.textContent = `${t('gridWord')} ${Math.ceil(rem / 1000)}s`;
      dom.gridBarFill.style.width = `${(rem / GRID_ACTIVE_MS) * 100}%`;
      dom.gridBarFill.style.background = '#2b8a3e';
    } else {
      if (state.gridVisible) clearGrids();
      dom.btnGrid.classList.remove('grid-active');
      if (now < state.gridCooldownUntil) {
        const rem = Math.max(0, state.gridCooldownUntil - now);
        dom.btnGrid.disabled = true;
        dom.gridBtnLabel.textContent = `${Math.ceil(rem / 1000)}s`;
        dom.gridBarFill.style.width = `${(1 - rem / GRID_COOLDOWN_MS) * 100}%`;
        dom.gridBarFill.style.background = '#c4870e';
      } else {
        dom.btnGrid.disabled = false;
        dom.gridBtnLabel.innerHTML = `${t('gridWord')} <kbd>G</kbd>`;
        dom.gridBarFill.style.width = '100%';
        dom.gridBarFill.style.background = '#2b8a3e';
      }
    }
  }

  // =========================================================================
  // Palette, Brushes & Cursor
  // =========================================================================
  function renderPaletteButtons() {
    dom.paletteSwatches.innerHTML = '';
    const palette = state.activePalette;
    dom.paletteSwatches.classList.toggle('wide', palette.length > 6);
    if (dom.paletteRange) {
      dom.paletteRange.textContent = palette.length === 10 ? '[1–9, 0]' : `[1–${palette.length}]`;
    }
    palette.forEach((hex, idx) => {
      const keyLabel = idx === 9 ? '0' : String(idx + 1);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch-btn' + (state.colorIndex === idx ? ' active' : '');
      btn.style.backgroundColor = hex;
      btn.title = `${keyLabel}: ${hex}`;
      btn.setAttribute('aria-label', `Color ${keyLabel}`);
      btn.innerHTML = `<span class="swatch-key">${keyLabel}</span>`;
      btn.addEventListener('click', () => selectColor(idx));
      dom.paletteSwatches.appendChild(btn);
    });
  }

  function selectColor(idx) {
    if (idx < 0 || idx >= state.activePalette.length) return;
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
      showToast(t('toastTinyLock'));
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
    if (!state.hoverPt || state.phase !== 'playing' || !state.activePalette.length) return;
    const { x, y } = state.hoverPt;
    const r = getActiveBrushRadius();
    const hex = state.activePalette[state.colorIndex];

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
    if (!state.playerImageData || !state.activeRgbPalette.length) return;
    const data = state.playerImageData.data;
    const mask = getActiveBrushMask();
    const rgb = state.activeRgbPalette[state.colorIndex];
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
      const ratio = s / steps;
      stampAt(Math.round(x0 + dx * ratio), Math.round(y0 + dy * ratio));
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
      // Ignore unsupported capture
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
        if (state.lastPt) stampLine(state.lastPt.x, state.lastPt.y, pt.x, pt.y);
        else stampAt(pt.x, pt.y);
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
      if (state.gameMode === 'forgery') {
        computeAndUpdateScore(true);
      }
    }
  }

  function onPointerLeave() {
    state.hoverPt = null;
    drawCursor();
  }

  // =========================================================================
  // Scoring (Forgery RGB Euclidean & Solo Word Creativity Score)
  // =========================================================================
  function calculateAccuracy() {
    if (!state.activePainting || !state.playerImageData) return 0;
    const pData = state.playerImageData.data;
    const tData = state.activePainting.imageData.data;
    let sum = 0;
    for (let i = 0; i < pData.length; i += 4) {
      if (pData[i + 3] === 0) continue;
      const dr = pData[i] - tData[i];
      const dg = pData[i + 1] - tData[i + 1];
      const db = pData[i + 2] - tData[i + 2];
      const d = Math.sqrt(dr * dr + dg * dg + db * db);
      if (d < DIST_THRESHOLD) sum += 1 - d / DIST_THRESHOLD;
    }
    return Math.round((sum / TOTAL_PIXELS) * 1000) / 10;
  }

  function calculateWordCreativity() {
    if (!state.playerImageData) return { score: 0, colorsUsed: 0, coveragePct: 0 };
    const data = state.playerImageData.data;
    let painted = 0;
    let edges = 0;
    const colorSet = new Set();

    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const idx = (y * SIZE + x) * 4;
        if (data[idx + 3] === 0) continue;
        painted++;
        const rgbKey = (data[idx] << 16) | (data[idx + 1] << 8) | data[idx + 2];
        colorSet.add(rgbKey);
        if (x + 1 < SIZE) {
          const nIdx = idx + 4;
          if (data[nIdx + 3] === 0 || data[nIdx] !== data[idx] || data[nIdx + 1] !== data[idx + 1]) {
            edges++;
          }
        }
      }
    }

    if (painted === 0) return { score: 0, colorsUsed: 0, coveragePct: 0 };
    const coverage = painted / TOTAL_PIXELS;
    const colorsUsed = colorSet.size;
    const covScore = Math.min(1, coverage / 0.28) * 40;
    const colScore = Math.min(1, colorsUsed / 5) * 35;
    const detailScore = Math.min(1, edges / 1400) * 25;
    return {
      score: Math.round(Math.min(100, covScore + colScore + detailScore)),
      colorsUsed,
      coveragePct: Math.round(coverage * 100),
    };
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
  // Round Lifecycle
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
    if (state.voteInterval) {
      clearInterval(state.voteInterval);
      state.voteInterval = null;
    }
    state.drawing = false;
    state.lastPt = null;
  }

  function renderLoop() {
    if (state.phase === 'idle' || state.phase === 'voting') {
      state.rafId = 0;
      return;
    }
    if (state.dirty && state.playerImageData) {
      paintCtx.putImageData(state.playerImageData, 0, 0);
      state.dirty = false;
      if (state.gameMode === 'forgery') {
        computeAndUpdateScore(false);
      }
    }
    state.rafId = requestAnimationFrame(renderLoop);
  }

  function composeSnapshot() {
    exportCtx.fillStyle = state.isNma ? RAW_BG_NMA_HEX : RAW_BG_HEX;
    exportCtx.fillRect(0, 0, SIZE, SIZE);
    exportCtx.drawImage(dom.paintCanvas, 0, 0);
    let url = exportCanvas.toDataURL('image/png');
    if (url.length > MAX_SNAPSHOT_LEN) {
      url = exportCanvas.toDataURL('image/webp', 0.85);
    }
    return url;
  }

  function syncStudioLabels() {
    const isWord = state.gameMode === 'word';
    dom.studioStage.classList.toggle('word-layout', isWord);
    dom.referenceEasel.classList.toggle('hidden', isWord);
    dom.accuracyHud.classList.toggle('hidden', isWord);
    dom.wordPromptBanner.classList.toggle('hidden', !isWord);

    if (isWord && state.activeWord) {
      dom.gameTitle.textContent = t('modeWord');
      dom.gameArtist.textContent = state.playerName || t('brand');
      dom.wordPromptEmoji.textContent = state.activeWord.emoji || '✏️';
      dom.wordPromptMain.textContent = wordMain(state.activeWord);
      dom.wordPromptSub.textContent = wordSub(state.activeWord);
      dom.canvasHint.textContent = state.activePointillism ? t('hintWordDots') : t('hintWordDrag');
    } else if (state.activePainting) {
      dom.gameTitle.textContent = paintingTitle(state.activePainting);
      dom.gameArtist.textContent = paintingArtist(state.activePainting);
      dom.targetTitle.textContent = paintingTitle(state.activePainting);
      dom.targetArtist.textContent = paintingArtist(state.activePainting);
      dom.canvasHint.textContent = state.activePointillism ? t('hintCopyDots') : t('hintCopyDrag');
    }

    dom.gameModifiers.innerHTML = '';
    if (state.activeTinyBrush) {
      dom.gameModifiers.innerHTML += `<span class="mod-chip">${t('modTiny')}</span>`;
    }
    if (state.activePointillism) {
      dom.gameModifiers.innerHTML += `<span class="mod-chip">${t('modPoint')}</span>`;
    }
  }

  function pickLocalWord(category) {
    const pool = category && category !== 'all' ? WORDS.filter((w) => w.category === category) : WORDS;
    const candidates = pool.length > 1 ? pool.filter((w) => w.id !== state.lastWordId) : pool;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] || WORDS[0];
    state.lastWordId = chosen.id;
    return chosen;
  }

  function startRound({ mode, gameMode, paintingId, word, duration, tinyBrush, pointillism, startsAt, endsAt }) {
    stopRoundTimers();
    clearGrids();

    state.mode = mode;
    state.gameMode = gameMode === 'word' ? 'word' : 'forgery';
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

    if (state.gameMode === 'word') {
      state.activePainting = null;
      state.activeWord = word || pickLocalWord(state.soloConfig.wordCategory);
      state.activePalette = FREE_PALETTE;
      state.activeRgbPalette = FREE_RGB;
    } else {
      const painting = PAINTINGS[paintingId] || PAINTINGS[0];
      state.activePainting = painting;
      state.activeWord = null;
      state.activePalette = painting.palette;
      state.activeRgbPalette = painting.rgbPalette;
      targetCtx.putImageData(painting.imageData, 0, 0);
    }

    state.playerImageData = paintCtx.createImageData(SIZE, SIZE);
    paintCtx.putImageData(state.playerImageData, 0, 0);
    state.dirty = false;

    syncStudioLabels();
    dom.liveStandings.classList.toggle('hidden', !(mode === 'multi' && state.gameMode === 'forgery'));
    if (mode === 'multi' && state.gameMode === 'forgery') {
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
          dom.countdownText.textContent = t('paintGo');
          SoundFX.countdown(0);
          setTimeout(() => {
            if (state.phase === 'playing') {
              dom.countdownOverlay.classList.add('hidden');
            }
          }, 420);
          if (mode === 'multi' && state.gameMode === 'forgery') {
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
            if (state.gameMode === 'word') finishSoloWordRound();
            else finishSoloForgeryRound();
          } else {
            submitMultiRound();
          }
        }
      }
    };

    state.tickInterval = setInterval(syncClock, 100);
    syncClock();
  }

  function finishSoloForgeryRound() {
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
    dom.resultsHeading.textContent = t('resultsHeading');
    dom.resultsMeta.textContent = `${paintingTitle(painting)} (${paintingArtist(painting)}) • ${state.activeDuration}s`;

    dom.resultsSolo.classList.remove('hidden');
    dom.resultsSoloWord.classList.add('hidden');
    dom.resultsMulti.classList.add('hidden');

    dom.resultOrigImg.src = painting.dataUrl;
    dom.resultOrigCaption.textContent = paintingTitle(painting);
    dom.resultPlayerImg.src = snapshot;
    dom.resultPlayerCaption.textContent = `${finalScore.toFixed(1)}%`;
    dom.resultScoreBig.textContent = `${finalScore.toFixed(1)}%`;
    dom.resultScoreBig.style.color = grade.color;
    dom.resultGradeStamp.textContent = grade.label;

    if (record.isNew) {
      dom.resultBestBadge.textContent = `${t('newBest')} ${record.best.toFixed(1)}%`;
      dom.resultBestBadge.classList.add('new-best');
    } else {
      dom.resultBestBadge.textContent = `${t('personalBest')}: ${record.best.toFixed(1)}%`;
      dom.resultBestBadge.classList.remove('new-best');
    }

    renderSoloGallery();
    showView('results');
  }

  function renderSoloWordResults(stats) {
    const w = state.activeWord;
    const g = getWordGrade(stats.score);
    dom.resultsHeading.textContent = t('resultsWordHeading');
    dom.resultsMeta.textContent = `${wordMain(w)} • ${state.activeDuration}s`;
    dom.resultsSolo.classList.add('hidden');
    dom.resultsSoloWord.classList.remove('hidden');
    dom.resultsMulti.classList.add('hidden');

    dom.swEmoji.textContent = w.emoji || '✏️';
    dom.swWord.textContent = wordMain(w);
    dom.swWordSub.textContent = wordSub(w);
    dom.swPlayerImg.src = state.lastExportDataUrl;
    dom.swArtistName.textContent = state.playerName || t('brand');
    dom.swScoreNote.textContent = t('creativityScore');
    dom.swScoreBig.textContent = String(stats.score);
    dom.swScoreBig.style.color = g.color;
    dom.swGradeStamp.textContent = g.label;
    dom.swDetailBadge.textContent = `${stats.colorsUsed} ${t('colorsUsed')} • ${stats.coveragePct}% ${t('coverage')}`;
  }

  function finishSoloWordRound() {
    if (state.phase === 'idle') return;
    if (state.dirty) {
      paintCtx.putImageData(state.playerImageData, 0, 0);
      state.dirty = false;
    }
    const stats = calculateWordCreativity();
    state.lastSoloWordStats = stats;
    state.lastExportDataUrl = composeSnapshot();
    state.phase = 'idle';
    stopRoundTimers();
    clearGrids();
    SoundFX.timeUpChord();

    renderSoloWordResults(stats);
    showView('results');
  }

  function submitMultiRound() {
    if (state.phase === 'submitting' || state.phase === 'idle') return;
    state.phase = 'submitting';
    if (state.dirty) {
      paintCtx.putImageData(state.playerImageData, 0, 0);
      state.dirty = false;
    }
    let score = 0;
    if (state.gameMode === 'word') {
      score = calculateWordCreativity().score;
    } else {
      computeAndUpdateScore(true);
      score = state.currentScore;
    }
    const snapshot = composeSnapshot();
    state.lastExportDataUrl = snapshot;
    stopRoundTimers();
    clearGrids();

    SoundFX.timeUpChord();
    dom.countdownOverlay.classList.remove('hidden');
    dom.countdownText.textContent = t('timesUp');

    sendWs({ type: 'submit', score, snapshot });
  }

  // =========================================================================
  // Multiplayer Draw the Word Voting UI
  // =========================================================================
  function renderVoteHeader() {
    const w = state.activeWord;
    if (w) {
      dom.voteWordEmoji.textContent = w.emoji || '✏️';
      dom.voteWordText.textContent = wordMain(w);
      dom.voteWordSub.textContent = wordSub(w);
    }
  }

  function renderVotingGallery() {
    dom.voteGallery.innerHTML = '';
    for (const entry of state.voteEntries) {
      const card = document.createElement('div');
      card.className = 'vote-card';

      const imgWrap = document.createElement('div');
      imgWrap.className = 'rank-img-wrap';
      if (entry.snapshot) {
        const img = document.createElement('img');
        img.className = 'pixel-img';
        img.alt = entry.name;
        img.src = entry.snapshot;
        imgWrap.appendChild(img);
      } else {
        const miss = document.createElement('span');
        miss.className = 'rank-missing';
        miss.textContent = t('noCanvas');
        imgWrap.appendChild(miss);
      }

      const nameDiv = document.createElement('div');
      nameDiv.className = 'rank-name';
      nameDiv.textContent = entry.id === state.playerId ? `${entry.name} ${t('youSuffix')}` : entry.name;

      card.appendChild(imgWrap);
      card.appendChild(nameDiv);

      if (entry.id === state.playerId) {
        const note = document.createElement('div');
        note.className = 'vote-self-note';
        note.textContent = t('yourDrawing');
        card.appendChild(note);
      } else {
        const starRow = document.createElement('div');
        starRow.className = 'vote-stars';
        const chosen = state.myVotes[entry.id] || 0;
        for (let s = 1; s <= 5; s++) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'star-btn' + (s <= chosen ? ' lit' : '');
          btn.textContent = '★';
          btn.disabled = state.votesSubmitted;
          btn.setAttribute('aria-label', `${s} stars for ${entry.name}`);
          btn.addEventListener('click', () => {
            if (state.votesSubmitted) return;
            state.myVotes[entry.id] = s;
            SoundFX.colorClick(s);
            sendWs({ type: 'cast_vote', targetId: entry.id, stars: s });
            renderVotingGallery();
          });
          starRow.appendChild(btn);
        }
        card.appendChild(starRow);
      }

      dom.voteGallery.appendChild(card);
    }

    dom.btnSubmitVotes.disabled = state.votesSubmitted;
    dom.btnSubmitVotes.classList.toggle('hidden', state.votesSubmitted);
    dom.voteWaitNote.classList.toggle('hidden', !state.votesSubmitted);
  }

  function startVoting(msg) {
    stopRoundTimers();
    clearGrids();
    dom.countdownOverlay.classList.add('hidden');

    if (typeof msg.serverNow === 'number') {
      state.serverOffsetMs = msg.serverNow - Date.now();
    }
    state.phase = 'voting';
    state.activeWord = msg.word || state.activeWord;
    state.voteEntries = msg.entries || [];
    state.myVotes = {};
    state.votesSubmitted = false;
    state.votingEndsAt = msg.endsAt;

    renderVoteHeader();
    dom.voteProgress.textContent = `0 / ${state.voteEntries.length} ${t('votedCount')}`;
    renderVotingGallery();
    showView('vote');

    const tickVote = () => {
      const serverNow = Date.now() + state.serverOffsetMs;
      const msLeft = Math.max(0, state.votingEndsAt - serverNow);
      dom.voteTimer.textContent = formatTime(msLeft / 1000);
    };
    tickVote();
    state.voteInterval = setInterval(tickVote, 200);
  }

  // =========================================================================
  // Multiplayer Results Renderer (with Download PNG on EVERY card!)
  // =========================================================================
  function renderMultiResults(msg) {
    state.lastMultiResults = msg;
    const isWord = msg.gameMode === 'word';
    const settings = msg.settings || {};

    dom.resultsSolo.classList.add('hidden');
    dom.resultsSoloWord.classList.add('hidden');
    dom.resultsMulti.classList.remove('hidden');

    dom.resultsHeading.textContent = t('resultsShowdown');
    dom.multiWordBanner.classList.toggle('hidden', !isWord);
    dom.multiOrigCard.classList.toggle('hidden', isWord);
    dom.multiResultsLayout.classList.toggle('no-orig', isWord);

    let fileLabel = 'sharaart';
    if (isWord) {
      const w = msg.word || state.activeWord;
      dom.mwEmoji.textContent = (w && w.emoji) || '✏️';
      dom.mwWord.textContent = wordMain(w);
      dom.mwWordSub.textContent = wordSub(w);
      dom.resultsMeta.textContent = `${wordMain(w)} • ${settings.duration || state.activeDuration}s`;
      fileLabel = slugify(w ? w.en : 'word');
    } else {
      const painting = PAINTINGS[msg.paintingId] || state.activePainting || PAINTINGS[0];
      dom.multiOrigImg.src = painting.dataUrl;
      dom.multiOrigCaption.textContent = paintingTitle(painting);
      dom.resultsMeta.textContent = `${paintingTitle(painting)} (${paintingArtist(painting)}) • ${settings.duration || state.activeDuration}s`;
      fileLabel = slugify(painting.title);
    }

    dom.resultsGallery.innerHTML = '';

    for (const entry of msg.rankings || []) {
      const card = document.createElement('div');
      card.className = 'rank-card' + (entry.rank <= 3 ? ` rank-${entry.rank}` : '');

      const head = document.createElement('div');
      head.className = 'rank-head';
      const medal = document.createElement('span');
      medal.className = 'rank-medal';
      medal.textContent = entry.rank === 1 ? '👑 #1' : `#${entry.rank}`;
      const score = document.createElement('span');
      score.className = 'rank-score';
      score.textContent = isWord
        ? `${entry.points || 0} ${t('ptsUnit')}`
        : `${Number(entry.score || 0).toFixed(1)}%`;
      head.appendChild(medal);
      head.appendChild(score);

      const imgWrap = document.createElement('div');
      imgWrap.className = 'rank-img-wrap';
      if (entry.snapshot) {
        const img = document.createElement('img');
        img.className = 'pixel-img';
        img.alt = entry.name;
        img.src = entry.snapshot;
        imgWrap.appendChild(img);
      } else {
        const miss = document.createElement('span');
        miss.className = 'rank-missing';
        miss.textContent = t('noCanvas');
        imgWrap.appendChild(miss);
      }

      const foot = document.createElement('div');
      foot.className = 'rank-foot';
      const nameWrap = document.createElement('div');
      nameWrap.style.minWidth = '0';
      const nameEl = document.createElement('div');
      nameEl.className = 'rank-name';
      nameEl.textContent = entry.id === state.playerId ? `${entry.name} ${t('youSuffix')}` : entry.name;
      nameWrap.appendChild(nameEl);

      if (isWord && entry.voteCount > 0) {
        const sub = document.createElement('div');
        sub.className = 'rank-sub';
        sub.textContent = `★ ${entry.avgStars} (${entry.voteCount})`;
        nameWrap.appendChild(sub);
      }
      foot.appendChild(nameWrap);

      if (entry.snapshot) {
        const dlBtn = document.createElement('button');
        dlBtn.type = 'button';
        dlBtn.className = 'btn btn-small';
        dlBtn.textContent = `⬇ ${t('dlShort')}`;
        dlBtn.title = t('downloadPng');
        dlBtn.addEventListener('click', () => {
          downloadPixelPng(entry.snapshot, `sharaart-${fileLabel}-${slugify(entry.name)}.png`);
        });
        foot.appendChild(dlBtn);
      }

      card.appendChild(head);
      card.appendChild(imgWrap);
      card.appendChild(foot);
      dom.resultsGallery.appendChild(card);
    }

    syncMultiResultButtons();
  }

  function showMultiResults(msg) {
    state.phase = 'idle';
    stopRoundTimers();
    clearGrids();
    dom.countdownOverlay.classList.add('hidden');
    renderMultiResults(msg);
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

    if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'z' || e.key.toLowerCase() === 'y')) {
      e.preventDefault();
      SoundFX.blocked();
      dom.rulesStamp.classList.remove('shake');
      void dom.rulesStamp.offsetWidth;
      dom.rulesStamp.classList.add('shake');
      setTimeout(() => dom.rulesStamp.classList.remove('shake'), 340);
      showToast(t('toastNoUndo'), true);
      return;
    }

    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const key = e.key.toLowerCase();
    if (key >= '1' && key <= '9') {
      selectColor(parseInt(key, 10) - 1);
      return;
    }
    if (key === '0') {
      selectColor(9);
      return;
    }
    if (key === 'q') selectBrush(0);
    else if (key === 'w') selectBrush(1);
    else if (key === 'e') selectBrush(2);
    else if (key === '[') selectBrush(state.brushIndex - 1);
    else if (key === ']') selectBrush(state.brushIndex + 1);
    else if (key === 'g') activateGridAssist();
  }

  // =========================================================================
  // WebSocket Client
  // =========================================================================
  function buildWsUrl() {
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const basePath = location.pathname.endsWith('/')
      ? location.pathname
      : location.pathname.replace(/[^/]*$/, '');
    return `${proto}//${location.host}${basePath}ws`;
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
          showToast(t('toastDisconnected'), true);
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
          showToast(t('toastOffline'), true);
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
    state.voteEntries = [];
    state.myVotes = {};
    state.votesSubmitted = false;
  }

  function handleServerMessage(msg) {
    switch (msg.type) {
      case 'room_joined':
        state.roomCode = msg.code;
        state.playerId = msg.playerId;
        state.isHost = Boolean(msg.isHost);
        showView('lobby');
        break;
      case 'room_state':
        state.roomCode = msg.code;
        state.isHost = msg.hostId === state.playerId;
        state.roomSettings = { ...msg.settings };
        state.roomPlayers = msg.players || [];
        if (typeof msg.serverNow === 'number') state.serverOffsetMs = msg.serverNow - Date.now();
        if (msg.state === 'lobby') {
          if (state.phase === 'idle') showView('lobby');
          renderLobby();
        } else if (msg.state === 'results' && state.currentView === 'results') {
          syncMultiResultButtons();
        }
        break;
      case 'round_start':
        if (typeof msg.serverNow === 'number') state.serverOffsetMs = msg.serverNow - Date.now();
        startRound({
          mode: 'multi',
          gameMode: msg.gameMode,
          paintingId: msg.paintingId,
          word: msg.word,
          duration: msg.duration,
          tinyBrush: msg.tinyBrush,
          pointillism: msg.pointillism,
          startsAt: msg.startsAt,
          endsAt: msg.endsAt,
        });
        break;
      case 'scores':
        if (Array.isArray(msg.scores)) renderStandings(msg.scores);
        break;
      case 'round_end':
        if (typeof msg.serverNow === 'number') state.serverOffsetMs = msg.serverNow - Date.now();
        submitMultiRound();
        break;
      case 'voting_start':
        startVoting(msg);
        break;
      case 'vote_progress':
        dom.voteProgress.textContent = `${msg.submittedCount} / ${msg.totalCount} ${t('votedCount')}`;
        break;
      case 'results':
        showMultiResults(msg);
        break;
      case 'left_room':
        resetMultiplayerState();
        stopRoundTimers();
        clearGrids();
        state.phase = 'idle';
        showView('home');
        break;
      case 'error':
        showToast(msg.message || 'Server error.', true);
        break;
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
      showToast(text);
    }
    document.body.removeChild(ta);
  }

  // =========================================================================
  // Event Wiring
  // =========================================================================
  function wireEvents() {
    // Language switchers across modal & all headers
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        SoundFX.colorClick(btn.dataset.lang === 'ku' ? 4 : 1);
        applyLanguage(btn.dataset.lang);
      });
    });

    // Sound buttons
    document.querySelectorAll('.btn-sound-sync').forEach((btn) => {
      btn.addEventListener('click', toggleSound);
    });

    // Player name pills open rename modal
    document.querySelectorAll('.btn-player-pill').forEach((btn) => {
      btn.addEventListener('click', openNameModal);
    });

    // Welcome modal live NMA purple preview
    dom.welcomeNameInput.addEventListener('input', () => {
      applyThemeForName(dom.welcomeNameInput.value, false);
    });

    dom.btnRandomName.addEventListener('click', () => {
      const pool = state.lang === 'ku' ? RANDOM_NAMES_KU : RANDOM_NAMES_EN;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      dom.welcomeNameInput.value = pick;
      applyThemeForName(pick, true);
      SoundFX.colorClick(2);
    });

    dom.welcomeForm.addEventListener('submit', (e) => {
      e.preventDefault();
      SoundFX.ensure();
      const val = dom.welcomeNameInput.value.trim();
      if (!val) {
        showToast(t('toastEnterName'), true);
        dom.welcomeNameInput.focus();
        return;
      }
      const wasNma = state.isNma;
      setPlayerName(val, { save: true, syncServer: true, announce: true });
      if (!wasNma && !isNmaName(val)) {
        showToast(t('toastNameUpdated'));
      }
      closeNameModal();
    });

    // Solo mode switcher
    dom.soloModeTabs.querySelectorAll('.mode-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.soloConfig.gameMode = btn.dataset.mode;
        SoundFX.colorClick(btn.dataset.mode === 'word' ? 3 : 0);
        syncSoloModeUI();
      });
    });

    dom.soloWordCats.querySelectorAll('.cat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.soloConfig.wordCategory = btn.dataset.cat;
        SoundFX.colorClick(2);
        syncSoloModeUI();
      });
    });

    // Solo timers & modifiers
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
      const word = state.soloConfig.gameMode === 'word' ? pickLocalWord(state.soloConfig.wordCategory) : null;
      startRound({
        mode: 'solo',
        gameMode: state.soloConfig.gameMode,
        paintingId: state.soloConfig.paintingId,
        word,
        duration: state.soloConfig.duration,
        tinyBrush: state.soloConfig.tinyBrush,
        pointillism: state.soloConfig.pointillism,
        startsAt: now + 3000,
        endsAt: now + 3000 + state.soloConfig.duration * 1000,
      });
    });

    // Home multiplayer controls (live NMA purple preview while typing!)
    dom.inputName.addEventListener('input', () => {
      setPlayerName(dom.inputName.value, { save: true, syncServer: false, announce: true });
    });

    dom.inputRoomCode.addEventListener('input', () => {
      dom.inputRoomCode.value = dom.inputRoomCode.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
    });

    dom.btnCreateRoom.addEventListener('click', () => {
      SoundFX.ensure();
      const name = dom.inputName.value.trim();
      setPlayerName(name, { save: true, syncServer: false, announce: false });
      connectWs(() => sendWs({ type: 'create_room', name: state.playerName }));
    });

    dom.joinForm.addEventListener('submit', (e) => {
      e.preventDefault();
      SoundFX.ensure();
      const code = dom.inputRoomCode.value.trim().toUpperCase();
      if (code.length !== 4) {
        showToast(t('toastCodeErr'), true);
        dom.inputRoomCode.focus();
        return;
      }
      const name = dom.inputName.value.trim();
      setPlayerName(name, { save: true, syncServer: false, announce: false });
      connectWs(() => sendWs({ type: 'join_room', code, name: state.playerName }));
    });

    // Lobby controls
    dom.btnLobbyLeave.addEventListener('click', () => sendWs({ type: 'leave_room' }));
    dom.btnCopyCode.addEventListener('click', () => {
      if (state.roomCode) copyText(state.roomCode, `${t('toastCopiedCode')}: ${state.roomCode}`);
    });
    dom.btnCopyLink.addEventListener('click', () => {
      if (!state.roomCode) return;
      const url = new URL(location.href);
      url.searchParams.set('room', state.roomCode);
      copyText(url.toString(), t('toastCopiedLink'));
    });

    dom.lobbyModeTabs.querySelectorAll('.mode-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!state.isHost) return;
        sendWs({ type: 'update_settings', gameMode: btn.dataset.mode });
      });
    });

    dom.lobbyWordCats.querySelectorAll('.cat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!state.isHost) return;
        sendWs({ type: 'update_settings', wordCategory: btn.dataset.cat });
      });
    });

    let customWordDebounce = null;
    dom.lobbyCustomWord.addEventListener('input', () => {
      if (!state.isHost) return;
      clearTimeout(customWordDebounce);
      customWordDebounce = setTimeout(() => {
        sendWs({ type: 'update_settings', customWord: dom.lobbyCustomWord.value.trim() });
      }, 280);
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

    dom.brushControls.querySelectorAll('.brush-btn').forEach((btn) => {
      btn.addEventListener('click', () => selectBrush(Number(btn.dataset.brush)));
    });
    dom.btnGrid.addEventListener('click', activateGridAssist);

    dom.btnQuitGame.addEventListener('click', () => {
      stopRoundTimers();
      clearGrids();
      state.phase = 'idle';
      dom.countdownOverlay.classList.add('hidden');
      if (state.mode === 'multi' && state.roomCode) sendWs({ type: 'leave_room' });
      else showView('home');
    });

    // Voting submit
    dom.btnSubmitVotes.addEventListener('click', () => {
      if (state.votesSubmitted) return;
      state.votesSubmitted = true;
      SoundFX.colorClick(4);
      sendWs({ type: 'submit_votes', votes: state.myVotes });
      showToast(t('toastVotesSent'));
      renderVotingGallery();
    });

    // Solo Forgery Results buttons
    dom.btnSoloReplay.addEventListener('click', () => {
      const now = Date.now();
      startRound({
        mode: 'solo',
        gameMode: 'forgery',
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
        gameMode: 'forgery',
        paintingId: state.soloConfig.paintingId,
        duration: state.soloConfig.duration,
        tinyBrush: state.soloConfig.tinyBrush,
        pointillism: state.soloConfig.pointillism,
        startsAt: now + 3000,
        endsAt: now + 3000 + state.soloConfig.duration * 1000,
      });
    });
    dom.btnSoloDownload.addEventListener('click', () => {
      const slug = state.activePainting ? slugify(state.activePainting.title) : 'painting';
      downloadPixelPng(state.lastExportDataUrl, `sharaart-${slug}-${slugify(state.playerName || 'artist')}.png`);
    });
    dom.btnSoloHome.addEventListener('click', () => {
      renderSoloGallery();
      showView('home');
    });

    // Solo Word Results buttons
    dom.btnSwNew.addEventListener('click', () => {
      const now = Date.now();
      startRound({
        mode: 'solo',
        gameMode: 'word',
        word: pickLocalWord(state.soloConfig.wordCategory),
        duration: state.soloConfig.duration,
        tinyBrush: state.soloConfig.tinyBrush,
        pointillism: state.soloConfig.pointillism,
        startsAt: now + 3000,
        endsAt: now + 3000 + state.soloConfig.duration * 1000,
      });
    });
    dom.btnSwDownload.addEventListener('click', () => {
      const slug = state.activeWord ? slugify(state.activeWord.en) : 'word';
      downloadPixelPng(state.lastExportDataUrl, `sharaart-word-${slug}.png`);
    });
    dom.btnSwHome.addEventListener('click', () => {
      renderSoloGallery();
      showView('home');
    });

    // Multi Results buttons
    dom.btnMultiLobby.addEventListener('click', () => {
      if (state.isHost) sendWs({ type: 'return_lobby' });
    });
    dom.btnMultiLeave.addEventListener('click', () => sendWs({ type: 'leave_room' }));

    window.addEventListener('keydown', onKeyDown);
  }

  // =========================================================================
  // Boot
  // =========================================================================
  function init() {
    buildPaintingCache();
    wireEvents();
    applyLanguage(state.lang);

    dom.inputName.value = state.playerName;
    applyThemeForName(state.playerName, false);

    // Handle invite links (?room=XXXX)
    const params = new URLSearchParams(location.search);
    const inviteCode = params.get('room');
    if (inviteCode) {
      const cleaned = inviteCode.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
      if (cleaned.length === 4) {
        dom.inputRoomCode.value = cleaned;
        showToast(`${t('toastInviteLoaded')} (${cleaned})`);
      }
    }

    // Prompt new visitors to choose their artist name (supports live NMA purple preview!)
    if (!state.playerName) {
      openNameModal();
    }

    connectWs();
  }

  init();
})();

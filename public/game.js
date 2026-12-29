(() => {
  'use strict';

  const { SIZE, PAINTINGS, WORDS, FREE_PALETTE, STUDIO_PALETTE, BRUSH_STYLES, BRUSH_SHAPES } = window.SHARA_DATA;
  const { gradeArtwork, gradeWordDrawing, extractDominantColors, buildHeatmapDataUrl } = window.SHARA_GRADER;
  const { stampBrush, beginStroke, eraseBrush, floodFill } = window.SHARA_BRUSHES;

  const SCORE_THROTTLE_MS = 250;
  const LIVE_FRAME_INTERVAL_MS = 400;
  const GRID_ACTIVE_MS = 4000;
  const GRID_COOLDOWN_MS = 10000;
  const RAW_BG_HEX = '#ece7dc';
  const RAW_BG_NMA_HEX = '#f1eafb';
  const GRADE_BG_RGB = [236, 231, 220];
  const MAX_SNAPSHOT_LEN = 92000;
  const MAX_CUSTOM_LEN = 84000;
  const MAX_FILE_BYTES = 12 * 1024 * 1024;
  const MIN_DURATION = 15;
  const MAX_DURATION = 3600;
  const MAX_EXTEND_PER_ROUND = 1800;
  const MAX_UNDO = 20;

  const STORAGE_BEST_KEY = 'sharaArt_bestScores_v2';
  const STORAGE_PREFS_KEY = 'sharaArt_prefs_v1';

  const I18N = {
    en: {
      pageTitle: 'SharaArt — Speed-Painting Studio',
      brand: 'SharaArt',
      tagline: '60 real masterpieces, pro brushes & 1v1 duels',
      welcomeTitle: 'Welcome to SharaArt!',
      welcomeSub: 'Pick your artist name before stepping into the studio.',
      artistNameLabel: 'Artist Name',
      artistNamePlaceholder: 'e.g. Dara, Sara, Azad',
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
      modeCustom: 'Custom Studio',
      soloGalleryNote: '60 real museum paintings • Filtered to 4–6 colors',
      wordModeHeading: 'Draw the Word Challenge',
      wordModeDesc: '154 fun prompts across 7 categories — from Duck & Pomegranate to Erbil Citadel & Flying Pig!',
      categoryLabel: 'Category',
      catAll: 'All (154)',
      catAnimals: 'Animals',
      catFood: 'Food',
      catObjects: 'Objects',
      catNature: 'Nature',
      catFantasy: 'Fantasy',
      catCulture: 'Culture',
      catFunny: 'Funny',
      soloWordTip: 'Download your finished drawing as a crisp PNG at the end!',
      customHeading: 'Custom Image Studio',
      lobbyCustomHeading: 'Custom Image Duel',
      customDesc: 'Use ANY photo with full colors, eyedropper, opacity, shapes, and Oil, Watercolor, Acrylic, Chalk, Spray, Marker, Pointy Ink or Scatter brushes!',
      noCustomImg: 'Upload an image, paste a URL, or pick a Random Classic!',
      uploadBtn: 'Upload Image',
      randomClassicBtn: 'Random Classic',
      urlPlaceholder: 'https://... image link',
      loadUrlBtn: 'Load URL',
      styleLabel: 'Painting Style',
      stylePixel: '◼ Classic',
      stylePointyInk: '✒️ Pointy Ink',
      styleSpray: '💨 Spray',
      styleMarker: '🖍️ Marker',
      styleOil: '🎨 Oil',
      styleWatercolor: '💧 Watercolor',
      styleAcrylic: '🖌️ Acrylic',
      styleChalk: '✏️ Chalk',
      styleSparkle: '✨ Scatter',
      styleRandom: '🎲 Random',
      timerLabel: 'Timer',
      optionalToolsLabel: 'Optional Tools',
      optUndo: '↩️ Undo',
      optFill: '🪣 Fill',
      optEraser: '🧽 Eraser',
      optProBrushes: '🎨 Pro Brushes',
      modifiersLabel: 'Modifiers',
      modTiny: 'Tiny Brush',
      modPoint: 'Pointillism',
      startPainting: 'Start Painting',
      startWord: 'Start Drawing',
      startCustom: 'Start Studio',
      multiTitle: 'Online Multiplayer',
      multiNote: '1v1 Duel or up to 8',
      createDuel: '⚔️ Create 1v1 Duel',
      createRoom: 'Create Party Room (8)',
      orJoin: 'or join a friend',
      joinRoom: 'Join Room',
      rulesTitle: 'Studio Rules & Keys',
      keyColors: 'Switch palette color',
      keyBrushes: 'Brush sizes',
      keyGridEye: 'Grid / Eyedropper',
      strictRules: 'NO UNDO • NO FILL • NO ERASER',
      allToolsUnlocked: 'ALL TOOLS UNLOCKED',
      leaveRoom: '← Leave Room',
      roomCodeLabel: 'ROOM CODE',
      copyCode: 'Copy Code',
      copyInvite: 'Copy Invite',
      playersTitle: 'Artists in Room',
      formatLabel: 'Match Format',
      formatDuel: '1v1 Duel',
      formatParty: 'Party (8)',
      visibilityLabel: 'Opponent Canvas',
      revealLive: '👀 Live Peek',
      revealBlind: '🙈 Blind',
      lobbySetupTitle: 'Exhibition Setup',
      lobbyWordHeading: 'Draw the Word & Vote!',
      lobbyWordDesc: 'Everyone draws the same prompt. When time ends, rate each other with 1–5 stars — highest points wins!',
      customWordLabel: 'Optional Custom Word (Host)',
      customWordPlaceholder: 'Leave blank for random prompt...',
      startRound: 'Start Round!',
      waitingHostBtn: 'Waiting for Host...',
      hostRoleHint: 'You are the host. Choose a mode and start when ready!',
      guestRoleHint: 'Waiting for the room host to start...',
      hostControls: 'Host controls (editable)',
      guestControls: 'Host controls (read-only)',
      accuracyLabel: 'SCORE',
      drawThis: 'DRAW:',
      timeLabel: 'TIME',
      addTimeBtn: '+30s',
      quitBtn: 'Quit',
      paletteLabel: 'PALETTE',
      brushLabel: 'BRUSH',
      brushMed: 'Med',
      brushBig: 'Big',
      brushHuge: 'Huge',
      tinyOnly: 'Tiny Only',
      assistLabel: 'ASSIST',
      gridWord: 'Grid',
      opacityLabel: 'OPACITY',
      toolDraw: 'Draw',
      toolFill: 'Fill',
      toolEraser: 'Eraser',
      toolUndo: 'Undo',
      sizeShort: 'Size',
      waitingOpponent: 'Live Peek...',
      blindBadge: '🙈 Blind Duel',
      hintCopyDrag: 'Recreate the original • Drag to paint',
      hintCopyDots: 'Pointillism ON — click to place dots!',
      hintWordDrag: 'Draw the word from imagination • Drag to paint',
      hintWordDots: 'Pointillism ON — tap dots to draw!',
      hintCustom: 'Paint with full colors & brush texture! [I] Eyedropper',
      hintEyedrop: 'Eyedropper ON — click either canvas to sample a color!',
      hintFill: 'Fill Bucket ON — click an area to fill it!',
      hintEraser: 'Eraser ON — drag to erase pixels!',
      paintGo: 'PAINT!',
      timesUp: "TIME'S UP!",
      voteTitle: 'Rate the Drawings!',
      voteHint: 'Give each artist 1 to 5 stars (1 star = 10 pts). You cannot vote for yourself!',
      submitVotes: 'Submit Votes',
      waitingVotes: 'Votes sent! Waiting for other artists...',
      yourDrawing: 'Your Drawing',
      resultsHeading: 'Critique Complete!',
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
      heatmapToggle: '🔍 Accuracy Heatmap',
      heatmapHide: '🖼️ Show Artwork',
      metricColor: 'Color',
      metricLayout: 'Layout',
      metricStructure: 'Structure',
      metricPalette: 'Palette',
      metricDetail: 'Subject',
      metricForm: 'Form',
      metricLinework: 'Linework',
      metricPromptFit: 'Prompt Fit',
      metricComposition: 'Composition',
      winsBy: 'wins',
      tieBanner: "🤝 It's a Tie!",
      noRecord: 'New',
      personalBest: 'Personal Best',
      newBest: 'NEW BEST!',
      randomTile: 'Random',
      randomSub: 'Surprise pick',
      hostBadge: 'HOST',
      youSuffix: '(You)',
      noCanvas: 'No canvas',
      ptsUnit: 'pts',
      creativityScore: 'Word Critique Score',
      colorsUsed: 'colors',
      coverage: 'filled',
      votedCount: 'voted',
      downloaded: 'Saved PNG!',
      toastNoUndo: 'Undo is OFF! Enable it before starting.',
      toastNoUndoLeft: 'Nothing to undo.',
      toastUndoDone: 'Undid last stroke.',
      toastTimeAdded: 'Added +30s!',
      toastTimeCap: 'Maximum extra time reached.',
      toastTinyLock: 'Tiny Brush Only modifier is active!',
      toastGridCd: 'Grid cooling down',
      toastCodeErr: 'Enter a 4-letter room code.',
      toastCopiedCode: 'Copied room code',
      toastCopiedLink: 'Copied invite link!',
      toastOffline: 'Could not reach multiplayer server.',
      toastDisconnected: 'Disconnected from multiplayer server.',
      toastInviteLoaded: 'Invite code loaded!',
      toastEnterName: 'Please enter a name (or tap Random).',
      toastNameUpdated: 'Artist name updated!',
      toastVotesSent: 'Votes submitted!',
      toastNeedCustomImg: 'Upload, load a URL, or pick a Random Classic first!',
      toastLoadingImg: 'Loading image...',
      toastImgReady: 'Reference image ready!',
      toastImgErr: 'Could not load that image.',
      toastSampled: 'Color sampled!',
      gradeGrand: 'GRAND MASTER',
      gradeFooler: 'MUSEUM FOOLER',
      gradePassable: 'PASSABLE COPY',
      gradeSquint: 'SQUINT & PRAY',
      gradeModern: 'MODERN ART?',
      gradeShock: "CRITIC'S SHOCK",
      wordGradeAmazing: 'GALLERY STAR',
      wordGradeGreat: 'SUPER DOODLE',
      wordGradeFun: 'NICE SKETCH',
      wordGradeTiny: 'MINIMALIST!',
      statusReconnecting: 'Reconnecting...',
      vsWord: 'vs',
      finishEarlyBtn: '✓ Finish',
      searchPaintings: 'Search paintings...',
      diffAll: 'All (60)',
      diffEasy: '★',
      diffMed: '★★',
      diffHard: '★★★',
      toastFileTooLarge: 'Image file must be 12 MB or smaller.',
      noSearchMatches: 'No paintings match your filter.',
      noUndoChip: 'NO UNDO',
      noFillChip: 'NO FILL',
      noEraserChip: 'NO ERASER',
    },
    ku: {
      pageTitle: 'شەڕە ئاڕت — ستۆدیۆی وێنەکێشانی خێرا',
      brand: 'شەڕە ئاڕت',
      tagline: '٦٠ تابلۆی ڕاستەقینە، فڵچەی پرۆ و دوئێڵی ١بە١',
      welcomeTitle: 'بەخێربێیت بۆ شەڕە ئاڕت!',
      welcomeSub: 'پێش چوونە ژوورەوە ناوی هونەرمەندەکەت هەڵبژێرە.',
      artistNameLabel: 'ناوی یاریزان',
      artistNamePlaceholder: 'نموونە: دارا، سارا، ئازاد',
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
      modeCustom: 'ستۆدیۆی تایبەت',
      soloGalleryNote: '٦٠ تابلۆی ڕاستەقینەی مۆزەخانە • بە فلتەری ٤–٦ ڕەنگ',
      wordModeHeading: 'چالێنجی وێنەکێشانی وشە',
      wordModeDesc: '١٥٤ وشەی خۆش لە ٧ بەشدا — لە مراوی و هەنارەوە تا قەڵای هەولێر و بەرازی باڵدار!',
      categoryLabel: 'جۆر',
      catAll: 'هەمووی (١٥٤)',
      catAnimals: 'ئاژەڵان',
      catFood: 'خواردن',
      catObjects: 'شتومەک',
      catNature: 'سروشت',
      catFantasy: 'فانتازیا',
      catCulture: 'کەلتوور',
      catFunny: 'پێکەنیناوی',
      soloWordTip: 'لە کۆتاییدا وێنەکەت بە کوالێتی PNG دابەزێنە!',
      customHeading: 'ستۆدیۆی وێنەی تایبەت',
      lobbyCustomHeading: 'دوئێڵی وێنەی تایبەت',
      customDesc: 'هەر وێنەیەک بەکاربهێنە بە هەموو ڕەنگ و شێوەکان و فڵچەی ڕۆنی، ئاوی، ئاکریلیک، تەباشیر، سپرای، مارکەر، مەرەکەبی تیژ یان پڕژەی هونەری!',
      noCustomImg: 'وێنەیەک باربکە، لینک دابنێ، یان کلاسیکی هەڕەمەکی هەڵبژێرە!',
      uploadBtn: 'بارکردنی وێنە',
      randomClassicBtn: 'کلاسیکی هەڕەمەکی',
      urlPlaceholder: 'لینکی وێنە https://...',
      loadUrlBtn: 'هێنانی لینک',
      styleLabel: 'شێوازی بۆیاخ',
      stylePixel: '◼ کلاسیک',
      stylePointyInk: '✒️ مەرەکەبی تیژ',
      styleSpray: '💨 سپرای',
      styleMarker: '🖍️ مارکەر',
      styleOil: '🎨 ڕۆنی',
      styleWatercolor: '💧 ئاوی',
      styleAcrylic: '🖌️ ئاکریلیک',
      styleChalk: '✏️ تەباشیر',
      styleSparkle: '✨ پڕژە',
      styleRandom: '🎲 هەڕەمەکی',
      timerLabel: 'کات',
      optionalToolsLabel: 'ئامرازە ئارەزوومەندەکان',
      optUndo: '↩️ گەڕانەوە',
      optFill: '🪣 پڕکردنەوە',
      optEraser: '🧽 سڕینەوە',
      optProBrushes: '🎨 فڵچەی پرۆ',
      modifiersLabel: 'مۆدەکان',
      modTiny: 'فڵچەی بچووک',
      modPoint: 'تەنها خاڵ',
      startPainting: 'دەستپێکردن',
      startWord: 'دەست بە کێشان بکە',
      startCustom: 'چوونە ناو ستۆدیۆ',
      multiTitle: 'یاریی سەرهێڵ',
      multiNote: '١بە١ یان تا ٨ یاریزان',
      createDuel: '⚔️ ژووری دوئێڵی ١بە١',
      createRoom: 'ژووری گروپ (٨)',
      orJoin: 'یان بچۆ ژوورێکی هاوڕێت',
      joinRoom: 'چوونە ژوورەوە',
      rulesTitle: 'یاسا و دوگمەکان',
      keyColors: 'گۆڕینی ڕەنگ',
      keyBrushes: 'قەبارەی فڵچە',
      keyGridEye: 'تۆڕ / نموونەی ڕەنگ',
      strictRules: 'بێ گەڕانەوە • بێ پڕکردنەوە • بێ سڕینەوە',
      allToolsUnlocked: 'هەموو ئامرازەکان کراوەن',
      leaveRoom: 'دەرچوون لە ژوور',
      roomCodeLabel: 'کۆدی ژوور',
      copyCode: 'کۆپیکردنی کۆد',
      copyInvite: 'کۆپیکردنی لینک',
      playersTitle: 'هونەرمەندەکانی ژوور',
      formatLabel: 'جۆری پێشبڕکێ',
      formatDuel: 'دوئێڵی ١بە١',
      formatParty: 'گروپ (٨)',
      visibilityLabel: 'بینینی بەرامبەر',
      revealLive: '👀 بینینی ڕاستەوخۆ',
      revealBlind: '🙈 شاراوە',
      lobbySetupTitle: 'ڕێکخستنی پێشانگا',
      lobbyWordHeading: 'وشەکە بکێشە و دەنگ بدە!',
      lobbyWordDesc: 'هەمووان هەمان وشە دەکێشن. لە کۆتاییدا بە ١ تا ٥ ئەستێرە دەنگ بدەن — زۆرترین خاڵ براوەیە!',
      customWordLabel: 'وشەی تایبەتی میواندار (ئارەزوومەندانە)',
      customWordPlaceholder: 'بە بەتاڵی بهێڵە بۆ وشەی هەڕەمەکی...',
      startRound: 'دەستپێکردنی خول!',
      waitingHostBtn: 'چاوەڕێی میواندارین...',
      hostRoleHint: 'تۆ میوانداریت! جۆرێک هەڵبژێرە و یارییەکە دەستپێبکە.',
      guestRoleHint: 'چاوەڕێی میواندار بکە...',
      hostControls: 'کۆنتڕۆڵی میواندار',
      guestControls: 'تەنها پیشاندان',
      accuracyLabel: 'خاڵ',
      drawThis: 'بیکێشە:',
      timeLabel: 'کات',
      addTimeBtn: '+٣٠چ',
      quitBtn: 'دەرچوون',
      paletteLabel: 'ڕەنگەکان',
      brushLabel: 'فڵچە',
      brushMed: 'ناوەند',
      brushBig: 'گەورە',
      brushHuge: 'زۆر گەورە',
      tinyOnly: 'تەنها بچووک',
      assistLabel: 'یارمەتی',
      gridWord: 'تۆڕ',
      opacityLabel: 'ڕوونی',
      toolDraw: 'کێشان',
      toolFill: 'پڕکردنەوە',
      toolEraser: 'سڕینەوە',
      toolUndo: 'گەڕانەوە',
      sizeShort: 'قەبارە',
      waitingOpponent: 'بەرامبەر...',
      blindBadge: '🙈 دوئێڵی شاراوە',
      hintCopyDrag: 'تابلۆی بنەڕەتی لاسای بکەرەوە • ڕایبکێشە',
      hintCopyDots: 'مۆدی خاڵ چالاکە — کرتە بکە!',
      hintWordDrag: 'وشەکە بە خەیاڵی خۆت بکێشە',
      hintWordDots: 'مۆدی خاڵ چالاکە — خاڵ دابنێ!',
      hintCustom: 'بە هەموو ڕەنگەکان و تێکسچەری فڵچە بکێشە! [I] وەرگرتنی ڕەنگ',
      hintEyedrop: 'کرتە لە هەر کام تابلۆیەک بکە بۆ وەرگرتنی ڕەنگ!',
      hintFill: 'پڕکردنەوە چالاکە — کرتە لە ناوچەیەک بکە بۆ پڕکردنەوە!',
      hintEraser: 'سڕینەوە چالاکە — ڕایبکێشە بۆ سڕینەوەی پیکسڵەکان!',
      paintGo: 'بیکێشە!',
      timesUp: 'کات تەواو بوو!',
      voteTitle: 'دەنگ بە وێنەکان بدەن!',
      voteHint: '١ تا ٥ ئەستێرە بە هەر هونەرمەندێک بدە (١ ئەستێرە = ١٠ خاڵ). ناتوانیت دەنگ بە خۆت بدەیت!',
      submitVotes: 'ناردنی دەنگەکان',
      waitingVotes: 'دەنگەکانت نێردران! چاوەڕێی ئەوانی تر...',
      yourDrawing: 'وێنەی خۆت',
      resultsHeading: 'هەڵسەنگاندن تەواو بوو!',
      resultsWordHeading: 'خولی وشە تەواو بوو!',
      resultsShowdown: 'ئەنجامی کۆتایی',
      originalLabel: 'بنەڕەتی',
      yourArtLabel: 'تابلۆکەت',
      playAgain: 'دووبارە یاری بکە',
      nextPainting: 'تابلۆی داهاتوو',
      drawAnother: 'وشەیەکی تر بکێشە',
      downloadPng: 'دابەزاندنی PNG',
      dlShort: 'دابەزاندن',
      backGallery: 'گەڕانەوە بۆ پێشانگا',
      backToLobby: 'گەڕانەوە بۆ ژوور',
      waitingHostRound: 'چاوەڕێی میواندارین بۆ خولی نوێ...',
      leaveRoomBtn: 'دەرچوون لە ژوور',
      heatmapToggle: '🔍 نەخشەی وردبینی',
      heatmapHide: '🖼️ بینینی تابلۆ',
      metricColor: 'ڕەنگ',
      metricLayout: 'جێگیربوون',
      metricStructure: 'شێوە',
      metricPalette: 'تۆنی ڕەنگ',
      metricDetail: 'ناوەڕۆک',
      metricForm: 'پێکهاتە',
      metricLinework: 'وردەکاری',
      metricPromptFit: 'گونجان',
      metricComposition: 'ڕێکخستن',
      winsBy: 'براوەیە',
      tieBanner: '🤝 یەکسانن!',
      noRecord: 'نوێ',
      personalBest: 'باشترین ئەنجامت',
      newBest: 'ڕیکۆردی نوێ!',
      randomTile: 'هەڕەمەکی',
      randomSub: 'هەڵبژاردنی شانس',
      hostBadge: 'میواندار',
      youSuffix: '(تۆ)',
      noCanvas: 'بێ وێنە',
      ptsUnit: 'خاڵ',
      creativityScore: 'هەڵسەنگاندنی وشە',
      colorsUsed: 'ڕەنگ',
      coverage: 'پڕکراوە',
      votedCount: 'دەنگیان دا',
      downloaded: 'وێنەکە دابەزێنرا!',
      toastNoUndo: 'گەڕانەوە ناچالاکە! پێش دەستپێکردن هەڵیبژێرە.',
      toastNoUndoLeft: 'هیچ شتێک نییە بۆ گەڕانەوە.',
      toastUndoDone: 'کۆتا هێڵ گەڕێندرایەوە.',
      toastTimeAdded: '٣٠ چرکە زیادکرا!',
      toastTimeCap: 'گەیشتیتە زۆرترین کاتی زیادە.',
      toastTinyLock: 'مۆدی فڵچەی بچووک چالاکە!',
      toastGridCd: 'تۆڕ پشوو دەدات',
      toastCodeErr: 'کۆدێکی ٤ پیتی بنووسە.',
      toastCopiedCode: 'کۆدی ژوور کۆپی کرا',
      toastCopiedLink: 'لینکی بانگهێشت کۆپی کرا!',
      toastOffline: 'نەتوانرا پەیوەندی بە سێرڤەرەوە بکرێت.',
      toastDisconnected: 'پەیوەندی پچڕا.',
      toastInviteLoaded: 'کۆدی بانگهێشت دانرا!',
      toastEnterName: 'تکایە ناوێک بنووسە یان هەڕەمەکی دابگرە.',
      toastNameUpdated: 'ناوەکەت نوێکرایەوە!',
      toastVotesSent: 'دەنگەکانت تۆمار کران!',
      toastNeedCustomImg: 'سەرەتا وێنەیەک باربکە یان لینکێک بهێنە!',
      toastLoadingImg: 'وێنە دەهێنرێت...',
      toastImgReady: 'وێنەکە ئامادەیە!',
      toastImgErr: 'نەتوانرا وێنەکە بهێنرێت.',
      toastSampled: 'ڕەنگ وەرگیرا!',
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
      statusReconnecting: 'پەیوەندی دەکرێتەوە...',
      vsWord: 'بەرامبەر',
      finishEarlyBtn: '✓ تەواوبووم',
      searchPaintings: 'گەڕان بۆ تابلۆ...',
      diffAll: 'هەمووی (٦٠)',
      diffEasy: '★',
      diffMed: '★★',
      diffHard: '★★★',
      toastFileTooLarge: 'قەبارەی وێنە نابێت لە ١٢ مێگابایت زیاتر بێت.',
      noSearchMatches: 'هیچ تابلۆیەک نەدۆزرایەوە.',
      noUndoChip: 'بێ گەڕانەوە',
      noFillChip: 'بێ پڕکردنەوە',
      noEraserChip: 'بێ سڕینەوە',
    },
  };

  const RANDOM_NAMES_EN = ['Dara', 'Sara', 'Azad', 'Kardo', 'Zana', 'Lana', 'Peshraw', 'Narin', 'Shilan', 'Aras'];
  const RANDOM_NAMES_KU = ['دارا', 'سارا', 'ئازاد', 'کاردۆ', 'زانا', 'لانا', 'نارین', 'شیلان', 'ئاراس', 'هێلین'];
  const BRUSH_RADII = [5, 13, 30];
  const TINY_RADIUS = 2;
  const CONCRETE_STYLES = ['pixel', 'pointy_ink', 'spray', 'marker', 'oil', 'watercolor', 'acrylic', 'chalk', 'sparkle'];
  const SHAPE_ORDER = BRUSH_SHAPES.map((s) => s.id);
  const RECONNECT_BACKOFF_MS = [1500, 3000, 6000, 10000, 15000];

  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    const v = parseInt(clean, 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function rgbToHex(r, g, b) {
    return `#${(r | 0).toString(16).padStart(2, '0')}${(g | 0).toString(16).padStart(2, '0')}${(b | 0).toString(16).padStart(2, '0')}`;
  }

  const FREE_RGB = FREE_PALETTE.map(hexToRgb);

  // =========================================================================
  // Procedural Web Audio SFX
  // =========================================================================
  const SoundFX = {
    ctx: null,
    muted: false,
    unlocked: false,
    ensure() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    },
    unlock() {
      if (this.unlocked || this.muted) return;
      const ctx = this.ensure();
      if (!ctx) return;
      try {
        const buf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(0);
        this.unlocked = true;
      } catch {}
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
    colorClick(i) { this.tone(400 + i * 38, 0.05, 'triangle', 0.05); },
    brushClick(i) { this.tone(240 + i * 65, 0.055, 'square', 0.03); },
    gridChime() { this.tone(587, 0.14, 'sine', 0.06, 0); this.tone(880, 0.18, 'sine', 0.05, 0.06); },
    purpleSparkle() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, idx) => {
        this.tone(f, idx >= 4 ? 0.34 : 0.2, idx % 2 === 0 ? 'triangle' : 'sine', idx === 5 ? 0.08 : 0.065, idx * 0.055);
      });
      this.tone(261.63, 0.55, 'sine', 0.05, 0.04);
      this.tone(392.0, 0.55, 'sine', 0.04, 0.09);
    },
    blocked() { this.tone(155, 0.12, 'sawtooth', 0.05, 0); this.tone(125, 0.14, 'sawtooth', 0.04, 0.07); },
    countdown(n) {
      if (n > 0) this.tone(440, 0.12, 'triangle', 0.09);
      else { this.tone(660, 0.12, 'triangle', 0.1, 0); this.tone(880, 0.24, 'triangle', 0.1, 0.07); }
    },
    tick(urgent) { this.tone(urgent ? 980 : 740, 0.05, 'square', urgent ? 0.045 : 0.03); },
    timeUpChord() {
      this.tone(220, 0.85, 'triangle', 0.08, 0);
      this.tone(261.63, 0.85, 'triangle', 0.07, 0.03);
      this.tone(329.63, 0.85, 'sawtooth', 0.03, 0.05);
      this.tone(415.3, 0.95, 'triangle', 0.05, 0.08);
    },
    newBest() {
      [523, 659, 784, 1046].forEach((f, idx) => this.tone(f, 0.22, 'triangle', 0.08, idx * 0.1));
    },
  };

  // =========================================================================
  // Storage
  // =========================================================================
  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  }
  function saveJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  }

  const bestScores = loadJson(STORAGE_BEST_KEY, {});
  const savedPrefs = loadJson(STORAGE_PREFS_KEY, null);
  const prefs = {
    name: savedPrefs && typeof savedPrefs.name === 'string' ? savedPrefs.name : '',
    muted: Boolean(savedPrefs && savedPrefs.muted),
    lang: savedPrefs && savedPrefs.lang === 'ku' ? 'ku' : 'en',
  };
  SoundFX.muted = prefs.muted;

  function persistPrefs() { saveJson(STORAGE_PREFS_KEY, prefs); }

  function saveBestScore(key, score) {
    const k = String(key);
    const prev = typeof bestScores[k] === 'number' ? bestScores[k] : -1;
    if (score > prev) {
      bestScores[k] = score;
      saveJson(STORAGE_BEST_KEY, bestScores);
      return { isNew: true, best: score };
    }
    return { isNew: false, best: prev };
  }

  // =========================================================================
  // DOM & Canvases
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
    nmaThemeWave: $('nma-theme-wave'),
    nmaCelebrationCanvas: $('nma-celebration-canvas'),
    toast: $('toast'),
    nameModal: $('name-modal'),
    welcomeForm: $('welcome-form'),
    welcomeNameInput: $('welcome-name-input'),
    btnCloseNameModal: $('btn-close-name-modal'),
    btnRandomName: $('btn-random-name'),
    nmaPreviewNote: $('nma-preview-note'),
    wsStatus: $('ws-status'),
    soloModeTabs: $('solo-mode-tabs'),
    soloForgeryPane: $('solo-forgery-pane'),
    soloWordPane: $('solo-word-pane'),
    soloCustomPane: $('solo-custom-pane'),
    soloWordCats: $('solo-word-cats'),
    soloGallerySearch: $('solo-gallery-search'),
    soloDiffFilter: $('solo-diff-filter'),
    soloGallery: $('solo-gallery'),
    soloCustomPreview: $('solo-custom-preview'),
    soloCustomEmpty: $('solo-custom-empty'),
    soloCustomFile: $('solo-custom-file'),
    soloCustomUrl: $('solo-custom-url'),
    btnSoloFetchUrl: $('btn-solo-fetch-url'),
    btnSoloCustomRand: $('btn-solo-custom-rand'),
    soloStylePicker: $('solo-style-picker'),
    soloTimers: $('solo-timers'),
    soloCustomDuration: $('solo-custom-duration'),
    soloOptUndo: $('solo-opt-undo'),
    soloOptFill: $('solo-opt-fill'),
    soloOptEraser: $('solo-opt-eraser'),
    soloOptPro: $('solo-opt-pro'),
    soloOptProWrap: $('solo-opt-pro-wrap'),
    soloModifiersGroup: $('solo-modifiers-group'),
    soloModTiny: $('solo-mod-tiny'),
    soloModPoint: $('solo-mod-point'),
    btnSoloStart: $('btn-solo-start'),
    inputName: $('input-name'),
    btnCreateDuel: $('btn-create-duel'),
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
    lobbyFormatPills: $('lobby-format-pills'),
    lobbyRevealPills: $('lobby-reveal-pills'),
    lobbySetupBadge: $('lobby-setup-badge'),
    lobbyModeTabs: $('lobby-mode-tabs'),
    lobbyForgeryPane: $('lobby-forgery-pane'),
    lobbyWordPane: $('lobby-word-pane'),
    lobbyCustomPane: $('lobby-custom-pane'),
    lobbyWordCats: $('lobby-word-cats'),
    lobbyCustomWord: $('lobby-custom-word'),
    lobbyCustomPreview: $('lobby-custom-preview'),
    lobbyCustomEmpty: $('lobby-custom-empty'),
    lobbyUploadLabel: $('lobby-upload-label'),
    lobbyCustomFile: $('lobby-custom-file'),
    lobbyCustomUrl: $('lobby-custom-url'),
    btnLobbyFetchUrl: $('btn-lobby-fetch-url'),
    btnLobbyCustomRand: $('btn-lobby-custom-rand'),
    lobbyStylePicker: $('lobby-style-picker'),
    lobbyGallery: $('lobby-gallery'),
    lobbyTimers: $('lobby-timers'),
    lobbyCustomDuration: $('lobby-custom-duration'),
    lobbyOptUndo: $('lobby-opt-undo'),
    lobbyOptFill: $('lobby-opt-fill'),
    lobbyOptEraser: $('lobby-opt-eraser'),
    lobbyOptPro: $('lobby-opt-pro'),
    lobbyOptProWrap: $('lobby-opt-pro-wrap'),
    lobbyModifiersGroup: $('lobby-modifiers-group'),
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
    btnAddTime: $('btn-add-time'),
    btnFinishEarly: $('btn-finish-early'),
    btnQuitGame: $('btn-quit-game'),
    liveStandings: $('live-standings'),
    livePeekStrip: $('live-peek-strip'),
    studioStage: $('studio-stage'),
    referenceEasel: $('reference-easel'),
    opponentEasel: $('opponent-easel'),
    opponentImg: $('opponent-img'),
    opponentWaiting: $('opponent-waiting'),
    opponentName: $('opponent-name'),
    opponentScore: $('opponent-score'),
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
    proToolsBar: $('pro-tools-bar'),
    proToolBtns: $('pro-tool-btns'),
    btnToolDraw: $('btn-tool-draw'),
    btnToolFill: $('btn-tool-fill'),
    btnToolEraser: $('btn-tool-eraser'),
    btnToolUndo: $('btn-tool-undo'),
    undoCount: $('undo-count'),
    proBrushesGroup: $('pro-brushes-group'),
    proBrushStyle: $('pro-brush-style'),
    proShapeBtns: $('pro-shape-btns'),
    proSizeSlider: $('pro-size-slider'),
    proSizeVal: $('pro-size-val'),
    toolDock: $('tool-dock'),
    customToolDock: $('custom-tool-dock'),
    paletteRange: $('palette-range'),
    paletteSwatches: $('palette-swatches'),
    brushControls: $('brush-controls'),
    tinyLockBadge: $('tiny-lock-badge'),
    btnGrid: $('btn-grid'),
    gridBtnLabel: $('grid-btn-label'),
    gridBarFill: $('grid-bar-fill'),
    rulesStamp: $('rules-stamp'),
    activeStylePill: $('active-style-pill'),
    customColorPicker: $('custom-color-picker'),
    btnEyedropper: $('btn-eyedropper'),
    studioSwatches: $('studio-swatches'),
    studioSizeBtns: $('studio-size-btns'),
    brushOpacity: $('brush-opacity'),
    opacityVal: $('opacity-val'),
    btnGridCustom: $('btn-grid-custom'),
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
    resultMetrics: $('result-metrics'),
    btnToggleHeatmap: $('btn-toggle-heatmap'),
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
    swMetrics: $('sw-metrics'),
    btnSwNew: $('btn-sw-new'),
    btnSwDownload: $('btn-sw-download'),
    btnSwHome: $('btn-sw-home'),
    winnerBanner: $('winner-banner'),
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

  const targetCtx = dom.targetCanvas.getContext('2d', { willReadFrequently: true });
  const targetGridCtx = dom.targetGrid.getContext('2d');
  const paintCtx = dom.paintCanvas.getContext('2d', { willReadFrequently: true });
  const paintGridCtx = dom.paintGrid.getContext('2d');
  const cursorCtx = dom.cursorOverlay.getContext('2d');

  const offCanvas = document.createElement('canvas');
  offCanvas.width = SIZE;
  offCanvas.height = SIZE;
  const offCtx = offCanvas.getContext('2d', { willReadFrequently: true });

  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = SIZE;
  exportCanvas.height = SIZE;
  const exportCtx = exportCanvas.getContext('2d');

  const liveCanvas = document.createElement('canvas');
  liveCanvas.width = 80;
  liveCanvas.height = 80;
  const liveCtx = liveCanvas.getContext('2d');

  const dlCanvas = document.createElement('canvas');
  dlCanvas.width = SIZE * 3;
  dlCanvas.height = SIZE * 3;
  const dlCtx = dlCanvas.getContext('2d');

  // =========================================================================
  // State
  // =========================================================================
  const paintingImageCache = new Map();

  const state = {
    lang: prefs.lang,
    playerName: prefs.name,
    isNma: false,
    mode: 'solo', // 'solo' | 'multi'
    gameMode: 'forgery', // 'forgery' | 'word' | 'custom'
    phase: 'idle',
    soloConfig: {
      gameMode: 'forgery',
      paintingId: 0,
      wordCategory: 'all',
      brushStyle: 'oil',
      duration: 60,
      tinyBrush: false,
      pointillism: false,
      allowUndo: false,
      allowFill: false,
      allowEraser: false,
      allowProBrushes: false,
    },
    soloSearchQuery: '',
    soloDifficultyFilter: 'all',
    soloCustomImage: null, // { dataUrl, label, imageData, dominantColors }
    roomCustomImage: null, // { dataUrl, label }
    activePainting: null,
    activeWord: null,
    activeCustomImage: null,
    activeTargetImageData: null,
    activeBrushStyle: 'pixel',
    activeBrushShape: 'round',
    activeTool: 'draw',
    activeLiveReveal: false,
    activePalette: [],
    activeRgbPalette: [],
    studioSwatchesList: [],
    activeDuration: 60,
    extendedSeconds: 0,
    activeTinyBrush: false,
    activePointillism: false,
    activeAllowUndo: false,
    activeAllowFill: false,
    activeAllowEraser: false,
    activeAllowProBrushes: false,
    colorIndex: 0,
    brushIndex: 0,
    proRadius: 5,
    customRadius: 5,
    customColorHex: '#241d17',
    customColorRgb: hexToRgb('#241d17'),
    brushOpacity: 0.95,
    eyedropperActive: false,
    strokeSeed: 1,
    strokePhase: 0,
    strokeMask: null,
    undoStack: [],
    hasPaintedStroke: false,
    lastNmaCelebratedAt: 0,
    roundSeq: 0,
    playerImageData: null,
    dirty: false,
    dirtySinceLive: false,
    drawing: false,
    activePointerId: null,
    lastPt: null,
    hoverPt: null,
    currentGrade: { score: 0, color: 0, layout: 0, structure: 0, palette: 0, detail: 0, coverage: 0 },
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
    lastHeatmapDataUrl: null,
    showingHeatmap: false,
    lastSoloRefDataUrl: null,
    lastSoloWordStats: null,
    lastMultiResults: null,
    lastWordId: null,
    rafId: 0,
    tickInterval: null,
    scorePushInterval: null,
    liveFrameInterval: null,
    voteInterval: null,
    // Multiplayer
    ws: null,
    wsConnected: false,
    wsReconnecting: false,
    reconnectAttempts: 0,
    reconnectTimer: null,
    manualClose: false,
    pendingAction: null,
    roomCode: null,
    playerId: null,
    isHost: false,
    roomMaxPlayers: 8,
    roomSettings: {
      gameMode: 'forgery',
      duelMode: false,
      liveReveal: true,
      paintingId: 0,
      wordCategory: 'all',
      customWord: '',
      brushStyle: 'oil',
      duration: 60,
      tinyBrush: false,
      pointillism: false,
      allowUndo: false,
      allowFill: false,
      allowEraser: false,
      allowProBrushes: false,
    },
    roomPlayers: [],
    opponentFrames: new Map(),
    voteEntries: [],
    myVotes: {},
    votesSubmitted: false,
    currentView: 'home',
  };

  // =========================================================================
  // Helpers
  // =========================================================================
  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
  }
  function clampDuration(raw) {
    const n = Math.round(Number(raw));
    if (!Number.isFinite(n)) return 60;
    return Math.max(MIN_DURATION, Math.min(MAX_DURATION, n));
  }
  function paintingTitle(p) { return state.lang === 'ku' ? p.titleKu : p.title; }
  function paintingArtist(p) { return state.lang === 'ku' ? p.artistKu : p.artist; }
  function wordMain(w) { return w ? (state.lang === 'ku' ? w.ku : w.en) : ''; }
  function wordSub(w) { return (!w || w.en === w.ku) ? '' : (state.lang === 'ku' ? w.en : w.ku); }
  function styleLabel(style) {
    const map = {
      pixel: 'stylePixel',
      pointy_ink: 'stylePointyInk',
      spray: 'styleSpray',
      marker: 'styleMarker',
      oil: 'styleOil',
      watercolor: 'styleWatercolor',
      acrylic: 'styleAcrylic',
      chalk: 'styleChalk',
      sparkle: 'styleSparkle',
      random: 'styleRandom',
    };
    return t(map[style] || 'styleOil');
  }
  function currentBgHex() { return state.isNma ? RAW_BG_NMA_HEX : RAW_BG_HEX; }
  function currentBgRgb() { return hexToRgb(currentBgHex()); }

  function isNmaName(raw) {
    const c = (raw || '').trim();
    return c.toLowerCase() === 'nma' || c === 'نما';
  }

  let toastTimer = null;
  function showToast(msg, isError = false) {
    dom.toast.textContent = msg;
    dom.toast.classList.toggle('error', isError);
    dom.toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => dom.toast.classList.remove('show'), 2300);
  }

  // NMA Theme Celebration Burst (confetti ribbons + purple/gold stars + radial wave)
  let celebrateRafId = 0;
  let waveResetTimer = null;
  function launchNmaCelebration() {
    if (dom.nmaThemeWave) {
      dom.nmaThemeWave.classList.remove('active');
      void dom.nmaThemeWave.offsetWidth;
      dom.nmaThemeWave.classList.add('active');
      if (waveResetTimer) clearTimeout(waveResetTimer);
      waveResetTimer = setTimeout(() => dom.nmaThemeWave.classList.remove('active'), 960);
    }
    const canvas = dom.nmaCelebrationCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (celebrateRafId) cancelAnimationFrame(celebrateRafId);

    const vv = window.visualViewport;
    const w = vv ? vv.width : window.innerWidth;
    const h = vv ? vv.height : window.innerHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ['#9333ea', '#7c3aed', '#c084fc', '#e879f9', '#facc15', '#fde047', '#ffffff', '#a855f7'];
    const cx = w * 0.5;
    const cy = h * 0.42;
    const particles = [];
    for (let i = 0; i < 88; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.6 + Math.random() * 8.2;
      const kind = i % 3 === 0 ? 'star' : (i % 5 === 0 ? 'spark' : 'ribbon');
      particles.push({
        x: cx + (Math.random() - 0.5) * 60,
        y: cy + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed * (0.85 + Math.random() * 0.4),
        vy: Math.sin(angle) * speed - 3.6 - Math.random() * 2.5,
        g: 0.14 + Math.random() * 0.1,
        drag: 0.986,
        size: kind === 'ribbon' ? (7 + Math.random() * 7) : (5 + Math.random() * 6),
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.24,
        color: colors[i % colors.length],
        kind,
        life: 0,
        maxLife: 95 + Math.random() * 55,
      });
    }

    const drawStar = (px, py, r, pts, rot) => {
      ctx.beginPath();
      for (let k = 0; k < pts * 2; k++) {
        const rad = k % 2 === 0 ? r : r * 0.45;
        const a = rot + (k * Math.PI) / pts;
        const sx = px + Math.cos(a) * rad;
        const sy = py + Math.sin(a) * rad;
        if (k === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.fill();
    };

    const startTime = performance.now();
    const frame = (now) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, w, h);
      let alive = 0;
      for (const p of particles) {
        p.life++;
        if (p.life >= p.maxLife) continue;
        alive++;
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.g;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        const alpha = Math.max(0, 1 - Math.pow(p.life / p.maxLife, 1.6));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        if (p.kind === 'star') {
          drawStar(p.x, p.y, p.size, 5, p.rot);
        } else if (p.kind === 'spark') {
          drawStar(p.x, p.y, p.size * 1.15, 4, p.rot);
        } else {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillRect(-p.size * 0.55, -p.size * 0.24, p.size * 1.1, p.size * 0.48);
        }
        ctx.restore();
      }
      if (alive > 0 && elapsed < 2600) {
        celebrateRafId = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, w, h);
        celebrateRafId = 0;
      }
    };
    celebrateRafId = requestAnimationFrame(frame);
  }

  function applyThemeForName(name, announce = false) {
    const shouldNma = isNmaName(name);
    const changed = shouldNma !== state.isNma;
    state.isNma = shouldNma;
    if (shouldNma) document.documentElement.dataset.theme = 'nma';
    else delete document.documentElement.dataset.theme;
    const themeMeta = document.getElementById('meta-theme-color');
    if (themeMeta) themeMeta.setAttribute('content', shouldNma ? '#f2ebff' : '#f0e8da');
    dom.nmaPreviewNote.classList.toggle('hidden', !shouldNma);
    const label = (name || '').trim() || (state.lang === 'ku' ? 'هونەرمەند' : 'Artist');
    document.querySelectorAll('.player-pill-name').forEach((el) => {
      el.textContent = shouldNma ? `✦ ${label}` : label;
    });
    if (announce && shouldNma && changed) {
      state.lastNmaCelebratedAt = Date.now();
      launchNmaCelebration();
      SoundFX.purpleSparkle();
      showToast(t('nmaUnlocked'));
    }
  }

  function setPlayerName(raw, { save = true, syncServer = true, announce = true } = {}) {
    const cleaned = (raw || '').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 18);
    state.playerName = cleaned;
    if (dom.inputName.value !== cleaned) dom.inputName.value = cleaned;
    if (save) { prefs.name = cleaned; persistPrefs(); }
    applyThemeForName(cleaned, announce);
    if (syncServer && cleaned && state.roomCode && state.wsConnected) {
      sendWs({ type: 'set_name', name: cleaned });
    }
  }

  function openNameModal() {
    dom.welcomeNameInput.value = state.playerName || '';
    dom.nmaPreviewNote.classList.toggle('hidden', !isNmaName(state.playerName));
    dom.btnCloseNameModal.classList.toggle('hidden', !state.playerName);
    dom.nameModal.classList.remove('hidden');
    setTimeout(() => dom.welcomeNameInput.focus(), 40);
  }

  function closeNameModal() {
    dom.nameModal.classList.add('hidden');
  }

  function syncSoundButtons() {
    const full = SoundFX.muted ? t('sfxOff') : t('sfxOn');
    const short = SoundFX.muted ? t('sfxShortOff') : t('sfxShortOn');
    document.querySelectorAll('.btn-sound-sync').forEach((b) => {
      b.textContent = b.id === 'btn-sound-game' ? short : full;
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
    if (state.wsConnected) {
      dom.wsStatus.textContent = t('statusOnline');
      dom.wsStatus.classList.add('online');
      dom.wsStatus.classList.remove('reconnecting');
    } else if (state.wsReconnecting) {
      dom.wsStatus.textContent = t('statusReconnecting');
      dom.wsStatus.classList.remove('online');
      dom.wsStatus.classList.add('reconnecting');
    } else {
      dom.wsStatus.textContent = t('statusOffline');
      dom.wsStatus.classList.remove('online', 'reconnecting');
    }
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.ceil(sec));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function slugify(str) {
    return String(str || 'art').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'artwork';
  }

  function getGrade(score) {
    if (score >= 85) return { label: t('gradeGrand'), color: '#2b8a3e' };
    if (score >= 70) return { label: t('gradeFooler'), color: '#2f9e44' };
    if (score >= 55) return { label: t('gradePassable'), color: '#b08900' };
    if (score >= 38) return { label: t('gradeSquint'), color: '#d96b16' };
    if (score >= 22) return { label: t('gradeModern'), color: '#c92a2a' };
    return { label: t('gradeShock'), color: '#8f1d1d' };
  }

  function getWordGrade(score) {
    if (score >= 80) return { label: t('wordGradeAmazing'), color: '#2b8a3e' };
    if (score >= 58) return { label: t('wordGradeGreat'), color: '#275fa1' };
    if (score >= 30) return { label: t('wordGradeFun'), color: '#c4870e' };
    return { label: t('wordGradeTiny'), color: '#c92a2a' };
  }

  function downloadPixelPng(dataUrl, filename) {
    if (!dataUrl) return;
    const img = new Image();
    img.onload = () => {
      dlCtx.imageSmoothingEnabled = false;
      dlCtx.clearRect(0, 0, dlCanvas.width, dlCanvas.height);
      dlCtx.drawImage(img, 0, 0, dlCanvas.width, dlCanvas.height);
      const triggerDownload = (href, revokeAfter = false) => {
        const a = document.createElement('a');
        a.download = filename;
        a.href = href;
        a.rel = 'noopener';
        document.body.appendChild(a);
        a.click();
        a.remove();
        if (revokeAfter) setTimeout(() => URL.revokeObjectURL(href), 10000);
        showToast(t('downloaded'));
      };
      if (typeof dlCanvas.toBlob === 'function') {
        dlCanvas.toBlob((blob) => {
          if (blob) triggerDownload(URL.createObjectURL(blob), true);
          else triggerDownload(dlCanvas.toDataURL('image/png'), false);
        }, 'image/png');
      } else {
        triggerDownload(dlCanvas.toDataURL('image/png'), false);
      }
    };
    img.src = dataUrl;
  }

  function showView(name) {
    state.currentView = name;
    for (const [k, el] of Object.entries(views)) el.classList.toggle('active', k === name);
    document.body.classList.toggle('in-game', name === 'game');
  }

  // =========================================================================
  // Image Loading (Real Paintings + Custom Upload / URL)
  // =========================================================================
  function loadImageDataFromSrc(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        offCtx.clearRect(0, 0, SIZE, SIZE);
        // Smart cover-crop square into SIZE x SIZE
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) * 0.5;
        const sy = (img.height - side) * 0.5;
        offCtx.drawImage(img, sx, sy, side, side, 0, 0, SIZE, SIZE);
        resolve(offCtx.getImageData(0, 0, SIZE, SIZE));
      };
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = src;
    });
  }

  async function ensurePaintingImageData(painting) {
    if (paintingImageCache.has(painting.id)) return paintingImageCache.get(painting.id);
    const imgData = await loadImageDataFromSrc(painting.src);
    paintingImageCache.set(painting.id, imgData);
    return imgData;
  }

  function compressImageDataToDataUrl(imageData) {
    offCtx.putImageData(imageData, 0, 0);
    let url = offCanvas.toDataURL('image/jpeg', 0.84);
    if (url.length > MAX_CUSTOM_LEN) url = offCanvas.toDataURL('image/webp', 0.74);
    if (url.length > MAX_CUSTOM_LEN) url = offCanvas.toDataURL('image/jpeg', 0.62);
    return url;
  }

  async function setCustomFromImageSource(src, label, target) {
    showToast(t('toastLoadingImg'));
    try {
      const imgData = await loadImageDataFromSrc(src);
      const dataUrl = compressImageDataToDataUrl(imgData);
      const dominantColors = extractDominantColors(imgData, 8);
      if (target === 'solo') {
        state.soloCustomImage = { dataUrl, label, imageData: imgData, dominantColors };
        syncCustomPreviews();
        showToast(t('toastImgReady'));
      } else {
        if (!state.isHost) return;
        sendWs({ type: 'set_custom_image', dataUrl, label });
        showToast(t('toastImgReady'));
      }
    } catch {
      showToast(t('toastImgErr'), true);
    }
  }

  function handleCustomFileInput(file, target) {
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      showToast(t('toastFileTooLarge'), true);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setCustomFromImageSource(reader.result, file.name.replace(/\.[^.]+$/, ''), target);
    reader.onerror = () => showToast(t('toastImgErr'), true);
    reader.readAsDataURL(file);
  }

  function handleFetchUrl(urlStr, target) {
    const trimmed = (urlStr || '').trim();
    if (!trimmed) return;
    const proxyUrl = `./api/fetch-image?url=${encodeURIComponent(trimmed)}`;
    let hostLabel = 'Web Image';
    try { hostLabel = new URL(trimmed).hostname.replace(/^www\./, ''); } catch {}
    setCustomFromImageSource(proxyUrl, hostLabel, target);
  }

  function pickRandomClassicForCustom(target) {
    const p = PAINTINGS[Math.floor(Math.random() * PAINTINGS.length)];
    setCustomFromImageSource(p.src, paintingTitle(p), target);
  }

  function syncCustomPreviews() {
    if (state.soloCustomImage) {
      dom.soloCustomPreview.src = state.soloCustomImage.dataUrl;
      dom.soloCustomPreview.classList.remove('hidden');
      dom.soloCustomEmpty.classList.add('hidden');
    } else {
      dom.soloCustomPreview.classList.add('hidden');
      dom.soloCustomEmpty.classList.remove('hidden');
    }

    if (state.roomCustomImage && state.roomCustomImage.dataUrl) {
      dom.lobbyCustomPreview.src = state.roomCustomImage.dataUrl;
      dom.lobbyCustomPreview.classList.remove('hidden');
      dom.lobbyCustomEmpty.classList.add('hidden');
    } else {
      dom.lobbyCustomPreview.classList.add('hidden');
      dom.lobbyCustomEmpty.classList.remove('hidden');
    }
  }

  // =========================================================================
  // i18n
  // =========================================================================
  function applyLanguage(lang) {
    state.lang = lang === 'ku' ? 'ku' : 'en';
    prefs.lang = state.lang;
    persistPrefs();
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ku' ? 'rtl' : 'ltr';
    document.title = t('pageTitle');

    document.querySelectorAll('.lang-btn').forEach((b) => b.classList.toggle('active', b.dataset.lang === state.lang));
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });

    applyThemeForName(state.playerName, false);
    syncSoundButtons();
    updateWsBadge();
    syncSoloModeUI();
    renderSoloGallery();
    if (state.roomCode) renderLobby();
    if (state.phase === 'playing' || state.phase === 'countdown') {
      syncStudioLabels();
      syncProToolsBar();
      updateGridHud(Date.now());
    }
    if (state.currentView === 'vote') { renderVoteHeader(); renderVotingGallery(); }
    if (state.currentView === 'results') {
      if (state.mode === 'multi' && state.lastMultiResults) renderMultiResults(state.lastMultiResults);
      else if (state.mode === 'solo' && state.gameMode === 'word' && state.lastSoloWordStats) renderSoloWordResults(state.lastSoloWordStats);
      else if (state.mode === 'solo') renderSoloScoredMeta();
    }
  }

  // =========================================================================
  // Galleries & Lobby UI
  // =========================================================================
  function syncSoloModeUI() {
    const gm = state.soloConfig.gameMode;
    dom.soloModeTabs.querySelectorAll('.mode-tab').forEach((b) => b.classList.toggle('active', b.dataset.mode === gm));
    dom.soloForgeryPane.classList.toggle('hidden', gm !== 'forgery');
    dom.soloWordPane.classList.toggle('hidden', gm !== 'word');
    dom.soloCustomPane.classList.toggle('hidden', gm !== 'custom');
    dom.soloModifiersGroup.classList.toggle('hidden', gm === 'custom');
    if (dom.soloOptProWrap) dom.soloOptProWrap.classList.toggle('hidden', gm === 'custom');
    dom.btnSoloStart.textContent = gm === 'word' ? t('startWord') : gm === 'custom' ? t('startCustom') : t('startPainting');

    dom.soloWordCats.querySelectorAll('.cat-btn').forEach((b) => b.classList.toggle('active', b.dataset.cat === state.soloConfig.wordCategory));
    dom.soloStylePicker.querySelectorAll('.style-btn').forEach((b) => b.classList.toggle('active', b.dataset.style === state.soloConfig.brushStyle));

    dom.soloTimers.querySelectorAll('.pill').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.duration) === state.soloConfig.duration);
    });
    if (dom.soloCustomDuration && document.activeElement !== dom.soloCustomDuration) {
      dom.soloCustomDuration.value = String(state.soloConfig.duration);
    }
    if (dom.soloOptUndo) dom.soloOptUndo.checked = Boolean(state.soloConfig.allowUndo);
    if (dom.soloOptFill) dom.soloOptFill.checked = Boolean(state.soloConfig.allowFill);
    if (dom.soloOptEraser) dom.soloOptEraser.checked = Boolean(state.soloConfig.allowEraser);
    if (dom.soloOptPro) dom.soloOptPro.checked = Boolean(state.soloConfig.allowProBrushes);
    syncCustomPreviews();
  }

  function renderPaletteDotsHtml(palette) {
    return `<span class="palette-dots">${palette.map((c) => `<i style="background:${c}"></i>`).join('')}</span>`;
  }

  function renderSoloGallery() {
    dom.soloGallery.innerHTML = '';
    const q = (state.soloSearchQuery || '').trim().toLowerCase();
    const diff = state.soloDifficultyFilter || 'all';

    const filtered = PAINTINGS.filter((p) => {
      if (diff !== 'all' && String(p.difficulty) !== String(diff)) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.titleKu.toLowerCase().includes(q) ||
        p.artist.toLowerCase().includes(q) ||
        p.artistKu.toLowerCase().includes(q)
      );
    });

    if (dom.soloDiffFilter) {
      dom.soloDiffFilter.querySelectorAll('.pill').forEach((b) => {
        b.classList.toggle('active', b.dataset.diff === String(diff));
      });
    }

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'gallery-empty-state';
      empty.textContent = t('noSearchMatches');
      dom.soloGallery.appendChild(empty);
      return;
    }

    for (const p of filtered) {
      const btn = document.createElement('button');
      btn.type = 'button';
      const selected = state.soloConfig.paintingId === p.id;
      btn.className = 'painting-card' + (selected ? ' selected' : '');
      const best = bestScores[`p${p.id}`];
      const bestText = typeof best === 'number' ? `${best.toFixed(1)}` : t('noRecord');
      const stars = '★'.repeat(Math.max(1, Math.min(3, p.difficulty || 1)));

      btn.innerHTML = `
        <div class="thumb-wrap"><img class="pixel-img" loading="lazy" src="${p.src}" alt="${paintingTitle(p)}"></div>
        <div class="card-meta">
          <span class="card-title" title="${paintingTitle(p)}">${paintingTitle(p)}</span>
          <div class="card-footer-row">
            <span class="card-best${typeof best === 'number' ? ' has-score' : ''}">${bestText}</span>
            <span class="card-diff" aria-label="Difficulty ${p.difficulty}">${stars}</span>
          </div>
          ${renderPaletteDotsHtml(p.palette)}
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
      <div class="card-meta"><span class="card-title">${t('randomTile')}</span><span class="card-best">${t('randomSub')}</span></div>
    `;
    randBtn.addEventListener('click', () => { if (state.isHost) sendWs({ type: 'update_settings', paintingId: 'random' }); });
    dom.lobbyGallery.appendChild(randBtn);

    for (const p of PAINTINGS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'painting-card' + (state.roomSettings.paintingId === p.id ? ' selected' : '');
      btn.disabled = !state.isHost;
      btn.innerHTML = `
        <div class="thumb-wrap"><img class="pixel-img" loading="lazy" src="${p.src}" alt="${paintingTitle(p)}"></div>
        <div class="card-meta"><span class="card-title" title="${paintingTitle(p)}">${paintingTitle(p)}</span><span class="card-best">${paintingArtist(p)}</span></div>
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
    dom.lobbyCount.textContent = `${state.roomPlayers.length} / ${state.roomMaxPlayers}`;
    dom.lobbyPlayers.innerHTML = '';

    for (const p of state.roomPlayers) {
      const li = document.createElement('li');
      const isMe = p.id === state.playerId;
      li.className = 'player-item' + (isMe ? ' is-me' : '');
      const span = document.createElement('span');
      const prefix = isNmaName(p.name) ? '✦ ' : '';
      span.textContent = isMe ? `${prefix}${p.name} ${t('youSuffix')}` : `${prefix}${p.name}`;
      li.appendChild(span);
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

    dom.lobbyFormatPills.querySelectorAll('.pill').forEach((b) => {
      const isDuelPill = b.dataset.duel === 'true';
      b.classList.toggle('active', isDuelPill === Boolean(state.roomSettings.duelMode));
      b.disabled = !state.isHost || (isDuelPill && state.roomPlayers.length > 2);
    });
    dom.lobbyRevealPills.querySelectorAll('.pill').forEach((b) => {
      b.classList.toggle('active', (b.dataset.reveal === 'true') === Boolean(state.roomSettings.liveReveal));
      b.disabled = !state.isHost;
    });

    const gm = state.roomSettings.gameMode || 'forgery';
    dom.lobbyModeTabs.querySelectorAll('.mode-tab').forEach((b) => {
      b.classList.toggle('active', b.dataset.mode === gm);
      b.disabled = !state.isHost;
    });
    dom.lobbyForgeryPane.classList.toggle('hidden', gm !== 'forgery');
    dom.lobbyWordPane.classList.toggle('hidden', gm !== 'word');
    dom.lobbyCustomPane.classList.toggle('hidden', gm !== 'custom');
    dom.lobbyModifiersGroup.classList.toggle('hidden', gm === 'custom');
    if (dom.lobbyOptProWrap) dom.lobbyOptProWrap.classList.toggle('hidden', gm === 'custom');

    dom.lobbyWordCats.querySelectorAll('.cat-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.cat === (state.roomSettings.wordCategory || 'all'));
      b.disabled = !state.isHost;
    });
    if (document.activeElement !== dom.lobbyCustomWord) dom.lobbyCustomWord.value = state.roomSettings.customWord || '';
    dom.lobbyCustomWord.disabled = !state.isHost;

    dom.lobbyStylePicker.querySelectorAll('.style-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.style === (state.roomSettings.brushStyle || 'oil'));
      b.disabled = !state.isHost;
    });
    dom.lobbyCustomFile.disabled = !state.isHost;
    dom.lobbyUploadLabel.style.opacity = state.isHost ? '1' : '0.5';
    dom.lobbyCustomUrl.disabled = !state.isHost;
    dom.btnLobbyFetchUrl.disabled = !state.isHost;
    dom.btnLobbyCustomRand.disabled = !state.isHost;
    syncCustomPreviews();

    dom.lobbyTimers.querySelectorAll('.pill').forEach((b) => {
      b.classList.toggle('active', state.roomSettings.duration === Number(b.dataset.duration));
      b.disabled = !state.isHost;
    });
    if (dom.lobbyCustomDuration) {
      if (document.activeElement !== dom.lobbyCustomDuration) {
        dom.lobbyCustomDuration.value = String(state.roomSettings.duration || 60);
      }
      dom.lobbyCustomDuration.disabled = !state.isHost;
    }
    if (dom.lobbyOptUndo) { dom.lobbyOptUndo.checked = Boolean(state.roomSettings.allowUndo); dom.lobbyOptUndo.disabled = !state.isHost; }
    if (dom.lobbyOptFill) { dom.lobbyOptFill.checked = Boolean(state.roomSettings.allowFill); dom.lobbyOptFill.disabled = !state.isHost; }
    if (dom.lobbyOptEraser) { dom.lobbyOptEraser.checked = Boolean(state.roomSettings.allowEraser); dom.lobbyOptEraser.disabled = !state.isHost; }
    if (dom.lobbyOptPro) { dom.lobbyOptPro.checked = Boolean(state.roomSettings.allowProBrushes); dom.lobbyOptPro.disabled = !state.isHost; }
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
      pill.textContent = `#${idx + 1} ${entry.name}: ${Number(entry.score || 0).toFixed(1)}`;
      dom.liveStandings.appendChild(pill);
    });
  }

  function renderMultiPeekStrip() {
    dom.livePeekStrip.innerHTML = '';
    for (const p of state.roomPlayers) {
      if (p.id === state.playerId) continue;
      const info = state.opponentFrames.get(p.id);
      const card = document.createElement('div');
      card.className = 'peek-mini-card';
      const img = document.createElement('img');
      img.className = 'pixel-img';
      img.alt = p.name;
      if (info && info.frame) img.src = info.frame;
      const txt = document.createElement('span');
      txt.textContent = state.gameMode === 'word'
        ? p.name
        : `${p.name} (${Number((info && info.score) || 0).toFixed(0)})`;
      card.appendChild(img);
      card.appendChild(txt);
      dom.livePeekStrip.appendChild(card);
    }
  }

  // =========================================================================
  // Grid Assist
  // =========================================================================
  function clearGrids() {
    targetGridCtx.clearRect(0, 0, SIZE, SIZE);
    paintGridCtx.clearRect(0, 0, SIZE, SIZE);
    state.gridVisible = false;
    if (dom.btnGridCustom) dom.btnGridCustom.classList.remove('grid-active');
  }

  function drawGridOverlay(ctx, isTarget) {
    ctx.clearRect(0, 0, SIZE, SIZE);
    ctx.strokeStyle = isTarget ? 'rgba(255,255,255,0.24)' : 'rgba(36,29,23,0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    const step = SIZE / 8;
    for (let i = step; i < SIZE; i += step) {
      const pos = Math.round(i) + 0.5;
      ctx.moveTo(pos, 0); ctx.lineTo(pos, SIZE);
      ctx.moveTo(0, pos); ctx.lineTo(SIZE, pos);
    }
    ctx.stroke();
    ctx.strokeStyle = isTarget ? 'rgba(255,255,255,0.58)' : 'rgba(36,29,23,0.45)';
    ctx.beginPath();
    for (const rawPos of [SIZE / 3, SIZE / 2, (SIZE * 2) / 3]) {
      const pos = Math.round(rawPos) + 0.5;
      ctx.moveTo(pos, 0); ctx.lineTo(pos, SIZE);
      ctx.moveTo(0, pos); ctx.lineTo(SIZE, pos);
    }
    ctx.stroke();
  }

  function activateGridAssist() {
    if (state.phase !== 'playing') return;
    if (state.gameMode === 'custom') {
      if (state.gridVisible) clearGrids();
      else {
        state.gridVisible = true;
        drawGridOverlay(targetGridCtx, true);
        drawGridOverlay(paintGridCtx, false);
        if (dom.btnGridCustom) dom.btnGridCustom.classList.add('grid-active');
        SoundFX.gridChime();
      }
      return;
    }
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
    if (state.gameMode !== 'word') drawGridOverlay(targetGridCtx, true);
    drawGridOverlay(paintGridCtx, false);
    SoundFX.gridChime();
    updateGridHud(now);
  }

  function updateGridHud(now) {
    if (state.gameMode === 'custom') return;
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
  // Tool Docks (Classic Strict & Full Custom Studio)
  // =========================================================================
  function renderPaletteButtons() {
    dom.paletteSwatches.innerHTML = '';
    const palette = state.activePalette;
    dom.paletteSwatches.classList.toggle('wide', palette.length > 6);
    if (dom.paletteRange) dom.paletteRange.textContent = palette.length === 10 ? '[1–9, 0]' : `[1–${palette.length}]`;
    palette.forEach((hex, idx) => {
      const keyLabel = idx === 9 ? '0' : String(idx + 1);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch-btn' + (state.colorIndex === idx ? ' active' : '');
      btn.style.backgroundColor = hex;
      btn.title = `${keyLabel}: ${hex}`;
      btn.innerHTML = `<span class="swatch-key">${keyLabel}</span>`;
      btn.addEventListener('click', () => selectColor(idx));
      dom.paletteSwatches.appendChild(btn);
    });
  }

  function renderStudioSwatches(extracted) {
    dom.studioSwatches.innerHTML = '';
    const combined = [...extracted.slice(0, 8), ...STUDIO_PALETTE.slice(0, 12)].slice(0, 20);
    state.studioSwatchesList = combined;
    combined.forEach((hex, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.hex = hex.toLowerCase();
      btn.className = 'swatch-btn' + (state.customColorHex.toLowerCase() === hex.toLowerCase() ? ' active' : '');
      btn.style.backgroundColor = hex;
      btn.title = idx < 8 ? `[${idx + 1}] ${hex}` : hex;
      btn.addEventListener('click', () => setCustomColor(hex));
      dom.studioSwatches.appendChild(btn);
    });
  }

  function setCustomColor(hex) {
    const cleanHex = hex.toLowerCase();
    state.customColorHex = cleanHex;
    state.customColorRgb = hexToRgb(cleanHex);
    dom.customColorPicker.value = cleanHex;
    dom.studioSwatches.querySelectorAll('.swatch-btn').forEach((el) => {
      el.classList.toggle('active', el.dataset.hex === cleanHex);
    });
    if (state.activeTool === 'eraser') setActiveTool('draw');
    SoundFX.colorClick(1);
    drawCursor();
  }

  function selectColor(idx) {
    if (state.gameMode === 'custom') return;
    if (idx < 0 || idx >= state.activePalette.length) return;
    if (state.activeTool === 'eraser') setActiveTool('draw');
    if (state.colorIndex !== idx) {
      state.colorIndex = idx;
      SoundFX.colorClick(idx);
      dom.paletteSwatches.querySelectorAll('.swatch-btn').forEach((el, i) => el.classList.toggle('active', i === idx));
      drawCursor();
    }
  }

  function getActiveStyle() {
    if (state.gameMode === 'custom' || state.activeAllowProBrushes) return state.activeBrushStyle || 'pixel';
    return 'pixel';
  }

  function getActiveShape() {
    if (state.gameMode === 'custom' || state.activeAllowProBrushes) return state.activeBrushShape || 'round';
    return 'round';
  }

  function getActiveRadius() {
    if (state.gameMode === 'custom') return state.customRadius;
    if (state.activeTinyBrush) return TINY_RADIUS;
    if (state.activeAllowProBrushes) return state.proRadius;
    return BRUSH_RADII[state.brushIndex];
  }

  function getActiveRgb() {
    if (state.gameMode === 'custom') return state.customColorRgb;
    return state.activeRgbPalette[state.colorIndex] || [20, 20, 20];
  }

  function updateUndoUI() {
    if (dom.undoCount) dom.undoCount.textContent = String(state.undoStack.length);
    if (dom.btnToolUndo) dom.btnToolUndo.disabled = !state.activeAllowUndo || state.undoStack.length === 0;
  }

  function pushUndoSnapshot() {
    if (!state.activeAllowUndo || !state.playerImageData) return;
    state.undoStack.push(new Uint8ClampedArray(state.playerImageData.data));
    if (state.undoStack.length > MAX_UNDO) state.undoStack.shift();
    updateUndoUI();
  }

  function performUndo() {
    if (!state.activeAllowUndo) {
      SoundFX.blocked();
      if (dom.rulesStamp && !dom.rulesStamp.classList.contains('hidden')) {
        dom.rulesStamp.classList.remove('shake');
        void dom.rulesStamp.offsetWidth;
        dom.rulesStamp.classList.add('shake');
        setTimeout(() => dom.rulesStamp.classList.remove('shake'), 340);
      }
      showToast(t('toastNoUndo'), true);
      return;
    }
    if (state.undoStack.length === 0 || !state.playerImageData) {
      showToast(t('toastNoUndoLeft'));
      return;
    }
    const prev = state.undoStack.pop();
    state.playerImageData.data.set(prev);
    paintCtx.putImageData(state.playerImageData, 0, 0);
    state.dirty = false;
    state.dirtySinceLive = true;
    updateUndoUI();
    SoundFX.brushClick(0);
    if (state.gameMode !== 'word') computeAndUpdateScore(true, false);
    showToast(t('toastUndoDone'));
  }

  function updateRulesStamp() {
    if (!dom.rulesStamp) return;
    const parts = [];
    if (!state.activeAllowUndo) parts.push(t('noUndoChip'));
    if (!state.activeAllowFill) parts.push(t('noFillChip'));
    if (!state.activeAllowEraser) parts.push(t('noEraserChip'));
    if (parts.length === 0) {
      dom.rulesStamp.classList.add('hidden');
    } else {
      dom.rulesStamp.classList.remove('hidden');
      dom.rulesStamp.textContent = parts.join(' • ');
    }
  }

  function setActiveTool(tool) {
    if (tool === 'fill' && !state.activeAllowFill) return;
    if (tool === 'eraser' && !state.activeAllowEraser) return;
    state.activeTool = tool;
    if (state.eyedropperActive) {
      state.eyedropperActive = false;
      if (dom.btnEyedropper) dom.btnEyedropper.classList.remove('active');
    }
    if (dom.btnToolDraw) dom.btnToolDraw.classList.toggle('active', tool === 'draw');
    if (dom.btnToolFill) dom.btnToolFill.classList.toggle('active', tool === 'fill');
    if (dom.btnToolEraser) dom.btnToolEraser.classList.toggle('active', tool === 'eraser');
    syncStudioLabels();
    drawCursor();
  }

  function cycleBrushShape() {
    if (!(state.gameMode === 'custom' || state.activeAllowProBrushes)) return;
    const idx = SHAPE_ORDER.indexOf(state.activeBrushShape);
    state.activeBrushShape = SHAPE_ORDER[(idx + 1) % SHAPE_ORDER.length];
    SoundFX.brushClick(2);
    syncProToolsBar();
    drawCursor();
  }

  function syncProToolsBar() {
    const hasAnyOptTool = state.activeAllowUndo || state.activeAllowFill || state.activeAllowEraser;
    const showProBrushes = state.gameMode === 'custom' || state.activeAllowProBrushes;
    const showBar = hasAnyOptTool || showProBrushes;

    if (dom.proToolsBar) dom.proToolsBar.classList.toggle('hidden', !showBar);
    if (views.game) views.game.classList.toggle('has-pro-bar', showBar);
    if (dom.proToolBtns) dom.proToolBtns.classList.toggle('hidden', !hasAnyOptTool);
    if (dom.btnToolDraw) dom.btnToolDraw.classList.toggle('hidden', !(state.activeAllowFill || state.activeAllowEraser));
    if (dom.btnToolFill) dom.btnToolFill.classList.toggle('hidden', !state.activeAllowFill);
    if (dom.btnToolEraser) dom.btnToolEraser.classList.toggle('hidden', !state.activeAllowEraser);
    if (dom.btnToolUndo) dom.btnToolUndo.classList.toggle('hidden', !state.activeAllowUndo);
    if (dom.proBrushesGroup) dom.proBrushesGroup.classList.toggle('hidden', !showProBrushes);

    if (dom.btnToolDraw) dom.btnToolDraw.classList.toggle('active', state.activeTool === 'draw');
    if (dom.btnToolFill) dom.btnToolFill.classList.toggle('active', state.activeTool === 'fill');
    if (dom.btnToolEraser) dom.btnToolEraser.classList.toggle('active', state.activeTool === 'eraser');
    updateUndoUI();

    if (dom.proBrushStyle) {
      dom.proBrushStyle.innerHTML = '';
      for (const st of BRUSH_STYLES) {
        if (st.id === 'random') continue;
        const opt = document.createElement('option');
        opt.value = st.id;
        opt.textContent = `${st.icon || ''} ${state.lang === 'ku' ? st.ku : st.en}`.trim();
        dom.proBrushStyle.appendChild(opt);
      }
      dom.proBrushStyle.value = state.activeBrushStyle || 'pixel';
    }

    if (dom.proShapeBtns) {
      dom.proShapeBtns.querySelectorAll('.shape-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.shape === state.activeBrushShape);
      });
    }

    const activeR = getActiveRadius();
    const sizeLocked = state.activeTinyBrush && state.gameMode !== 'custom';
    if (dom.proSizeSlider) {
      dom.proSizeSlider.value = String(Math.max(1, Math.min(40, activeR)));
      dom.proSizeSlider.disabled = sizeLocked;
    }
    if (dom.proSizeVal) dom.proSizeVal.textContent = `${activeR}px`;
    updateRulesStamp();
  }

  function syncBrushUI() {
    const locked = state.activeTinyBrush && state.gameMode !== 'custom';
    dom.brushControls.querySelectorAll('.brush-btn').forEach((b, i) => {
      b.classList.toggle('hidden', locked);
      b.classList.toggle('active', !locked && !state.activeAllowProBrushes && i === state.brushIndex);
    });
    dom.tinyLockBadge.classList.toggle('hidden', !locked);
    if (dom.proSizeSlider && !locked) dom.proSizeSlider.value = String(Math.max(1, Math.min(40, getActiveRadius())));
    if (dom.proSizeVal) dom.proSizeVal.textContent = `${getActiveRadius()}px`;
    drawCursor();
  }

  function selectBrush(idx) {
    if (state.gameMode === 'custom') {
      const sizeBtns = Array.from(dom.studioSizeBtns.querySelectorAll('.size-btn'));
      const cur = sizeBtns.findIndex((b) => Number(b.dataset.radius) === state.customRadius);
      const next = Math.max(0, Math.min(sizeBtns.length - 1, idx));
      if (next !== cur && sizeBtns[next]) sizeBtns[next].click();
      return;
    }
    if (state.activeTinyBrush) { SoundFX.blocked(); showToast(t('toastTinyLock')); return; }
    const clamped = Math.max(0, Math.min(BRUSH_RADII.length - 1, idx));
    state.brushIndex = clamped;
    state.proRadius = BRUSH_RADII[clamped];
    SoundFX.brushClick(clamped);
    syncBrushUI();
  }

  function stepBrush(delta) {
    if (state.gameMode === 'custom') {
      const nextR = Math.max(1, Math.min(40, state.customRadius + delta * 2));
      state.customRadius = nextR;
      dom.studioSizeBtns.querySelectorAll('.size-btn').forEach((el) => el.classList.toggle('active', Number(el.dataset.radius) === nextR));
      if (dom.proSizeSlider) dom.proSizeSlider.value = String(nextR);
      if (dom.proSizeVal) dom.proSizeVal.textContent = `${nextR}px`;
      SoundFX.brushClick(1);
      drawCursor();
      return;
    }
    if (state.activeAllowProBrushes && !state.activeTinyBrush) {
      const nextR = Math.max(1, Math.min(40, state.proRadius + delta * 2));
      state.proRadius = nextR;
      if (dom.proSizeSlider) dom.proSizeSlider.value = String(nextR);
      if (dom.proSizeVal) dom.proSizeVal.textContent = `${nextR}px`;
      SoundFX.brushClick(1);
      drawCursor();
      return;
    }
    selectBrush(state.brushIndex + delta);
  }

  function traceCursorShape(ctx, cx, cy, r, shape) {
    ctx.beginPath();
    if (shape === 'square') {
      ctx.rect(cx - r, cy - r, r * 2, r * 2);
    } else if (shape === 'pointy') {
      const half = Math.max(1.5, r * 0.5);
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + half, cy);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - half, cy);
      ctx.closePath();
    } else if (shape === 'flat') {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-Math.PI / 4);
      const thick = Math.max(2, r * 0.65);
      ctx.rect(-thick * 0.5, -r, thick, r * 2);
      ctx.restore();
    } else if (shape === 'star') {
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? r : Math.max(1.2, r * 0.44);
        const ang = (i * Math.PI) / 5 - Math.PI / 2;
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    } else {
      ctx.arc(cx, cy, Math.max(1.5, r), 0, Math.PI * 2);
    }
  }

  function drawCursor() {
    cursorCtx.clearRect(0, 0, SIZE, SIZE);
    if (!state.hoverPt || state.phase !== 'playing') return;
    const { x, y } = state.hoverPt;
    if (state.eyedropperActive || state.activeTool === 'fill') {
      cursorCtx.save();
      cursorCtx.strokeStyle = '#111';
      cursorCtx.lineWidth = 2;
      cursorCtx.beginPath();
      cursorCtx.moveTo(x - 6, y); cursorCtx.lineTo(x + 6, y);
      cursorCtx.moveTo(x, y - 6); cursorCtx.lineTo(x, y + 6);
      cursorCtx.stroke();
      cursorCtx.strokeStyle = state.activeTool === 'fill' ? '#2563eb' : '#fff';
      cursorCtx.lineWidth = 1;
      cursorCtx.beginPath();
      cursorCtx.arc(x, y, 3.5, 0, Math.PI * 2);
      cursorCtx.stroke();
      cursorCtx.restore();
      return;
    }

    const r = Math.max(1.5, getActiveRadius());
    const style = getActiveStyle();
    const shape = style === 'pointy_ink' && getActiveShape() === 'round'
      ? 'pointy'
      : style === 'marker' && getActiveShape() === 'round'
        ? 'flat'
        : getActiveShape();
    const isEraser = state.activeTool === 'eraser' && state.activeAllowEraser;
    const hex = state.gameMode === 'custom' ? state.customColorHex : state.activePalette[state.colorIndex];

    cursorCtx.save();
    if (isEraser) {
      cursorCtx.setLineDash([3, 2]);
    } else if (style === 'spray') {
      cursorCtx.setLineDash([2, 2]);
    }
    cursorCtx.strokeStyle = '#111';
    cursorCtx.lineWidth = 1.6;
    traceCursorShape(cursorCtx, x + 0.5, y + 0.5, r, shape);
    cursorCtx.stroke();

    cursorCtx.strokeStyle = isEraser ? '#ef4444' : '#fff';
    cursorCtx.lineWidth = 1;
    traceCursorShape(cursorCtx, x + 0.5, y + 0.5, Math.max(1, r - 0.8), shape);
    cursorCtx.stroke();
    cursorCtx.setLineDash([]);

    if (!isEraser && r >= 4 && hex) {
      cursorCtx.fillStyle = hex;
      cursorCtx.globalAlpha = style === 'spray' ? 0.16 : 0.28;
      traceCursorShape(cursorCtx, x + 0.5, y + 0.5, Math.max(1, r - 1), shape);
      cursorCtx.fill();
    }
    cursorCtx.restore();
  }

  function toggleEyedropper(forceVal) {
    if (state.gameMode !== 'custom') return;
    state.eyedropperActive = typeof forceVal === 'boolean' ? forceVal : !state.eyedropperActive;
    if (state.eyedropperActive) state.activeTool = 'draw';
    dom.btnEyedropper.classList.toggle('active', state.eyedropperActive);
    syncStudioLabels();
    drawCursor();
  }

  function sampleFromCanvas(canvasEl, e) {
    const rect = canvasEl.getBoundingClientRect();
    const x = Math.max(0, Math.min(SIZE - 1, Math.floor(((e.clientX - rect.left) / rect.width) * SIZE)));
    const y = Math.max(0, Math.min(SIZE - 1, Math.floor(((e.clientY - rect.top) / rect.height) * SIZE)));
    const px = canvasEl === dom.targetCanvas
      ? targetCtx.getImageData(x, y, 1, 1).data
      : paintCtx.getImageData(x, y, 1, 1).data;
    const bg = GRADE_BG_RGB;
    const a = px[3] / 255;
    const r = Math.round(px[0] * a + bg[0] * (1 - a));
    const g = Math.round(px[1] * a + bg[1] * (1 - a));
    const b = Math.round(px[2] * a + bg[2] * (1 - a));
    setCustomColor(rgbToHex(r, g, b));
    toggleEyedropper(false);
    showToast(t('toastSampled'));
  }

  function addExtraTime() {
    if (state.phase !== 'playing') return;
    if (state.mode === 'multi') {
      if (!state.isHost) return;
      sendWs({ type: 'extend_time', seconds: 30 });
      return;
    }
    const rem = MAX_EXTEND_PER_ROUND - state.extendedSeconds;
    if (rem <= 0) {
      showToast(t('toastTimeCap'), true);
      return;
    }
    const actual = Math.min(30, rem);
    state.roundEndsAt += actual * 1000;
    state.activeDuration += actual;
    state.extendedSeconds += actual;
    if (dom.btnAddTime) dom.btnAddTime.disabled = state.extendedSeconds >= MAX_EXTEND_PER_ROUND;
    SoundFX.gridChime();
    showToast(`+${actual}s!`);
  }

  // =========================================================================
  // Painting Engine (uses SHARA_BRUSHES v5)
  // =========================================================================
  function stampAt(cx, cy, dx = 1, dy = 0) {
    if (!state.playerImageData) return;
    state.strokeSeed = (state.strokeSeed + 1) & 0xffff;
    if (state.activeTool === 'eraser' && state.activeAllowEraser) {
      eraseBrush({
        data: state.playerImageData.data,
        size: SIZE,
        cx,
        cy,
        dx,
        dy,
        radius: getActiveRadius(),
        shape: getActiveShape(),
      });
    } else {
      stampBrush({
        data: state.playerImageData.data,
        size: SIZE,
        cx,
        cy,
        dx,
        dy,
        radius: getActiveRadius(),
        rgb: getActiveRgb(),
        opacity: state.gameMode === 'custom' ? state.brushOpacity : 1,
        style: getActiveStyle(),
        shape: getActiveShape(),
        seed: state.strokeSeed,
        strokePhase: state.strokePhase,
        strokeMask: state.strokeMask,
      });
    }
    if (!state.hasPaintedStroke) {
      state.hasPaintedStroke = true;
      if (dom.btnFinishEarly && state.mode === 'solo') dom.btnFinishEarly.disabled = false;
    }
    state.dirty = true;
    state.dirtySinceLive = true;
  }

  function stampLine(x0, y0, x1, y1) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dist = Math.hypot(dx, dy);
    const activeStyle = getActiveStyle();
    const step = Math.max(1, getActiveRadius() * (activeStyle === 'watercolor' ? 0.5 : activeStyle === 'spray' ? 0.65 : 0.4));
    const steps = Math.max(1, Math.ceil(dist / step));
    for (let s = 0; s <= steps; s++) {
      const ratio = s / steps;
      stampAt(Math.round(x0 + dx * ratio), Math.round(y0 + dy * ratio), dx, dy);
    }
  }

  function getCoords(canvasEl, e) {
    const rect = canvasEl.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(SIZE - 1, Math.floor(((e.clientX - rect.left) / rect.width) * SIZE))),
      y: Math.max(0, Math.min(SIZE - 1, Math.floor(((e.clientY - rect.top) / rect.height) * SIZE))),
    };
  }

  function onPointerDown(e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (state.phase !== 'playing') return;
    e.preventDefault();
    SoundFX.ensure();
    if (state.eyedropperActive) {
      sampleFromCanvas(dom.paintCanvas, e);
      return;
    }
    const pt = getCoords(dom.paintCanvas, e);
    if (state.activeTool === 'fill' && state.activeAllowFill && state.playerImageData) {
      const preSnap = state.activeAllowUndo ? new Uint8ClampedArray(state.playerImageData.data) : null;
      const changed = floodFill({
        data: state.playerImageData.data,
        size: SIZE,
        x: pt.x,
        y: pt.y,
        rgb: getActiveRgb(),
        tolerance: 14,
      });
      if (changed) {
        if (preSnap) {
          state.undoStack.push(preSnap);
          if (state.undoStack.length > MAX_UNDO) state.undoStack.shift();
          updateUndoUI();
        }
        if (!state.hasPaintedStroke) {
          state.hasPaintedStroke = true;
          if (dom.btnFinishEarly && state.mode === 'solo') dom.btnFinishEarly.disabled = false;
        }
        paintCtx.putImageData(state.playerImageData, 0, 0);
        state.dirty = false;
        state.dirtySinceLive = true;
        SoundFX.colorClick(3);
        if (state.gameMode !== 'word') computeAndUpdateScore(true, false);
      }
      return;
    }

    if (state.drawing && state.activePointerId !== null && state.activePointerId !== e.pointerId) return;
    try { dom.paintCanvas.setPointerCapture(e.pointerId); } catch {}
    pushUndoSnapshot();
    state.drawing = true;
    state.activePointerId = e.pointerId;
    state.lastPt = pt;
    state.hoverPt = pt;
    state.strokePhase = Math.random() * 6.28318;
    state.strokeMask = beginStroke(SIZE);
    stampAt(pt.x, pt.y, 1, 0);
    drawCursor();
  }

  function onPointerMove(e) {
    if (state.drawing && state.activePointerId !== null && e.pointerId !== state.activePointerId) return;
    if (state.drawing && state.phase === 'playing' && !state.activePointillism) {
      const coalesced = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : null;
      const list = coalesced && coalesced.length > 0 ? coalesced : [e];
      for (const ev of list) {
        const p = getCoords(dom.paintCanvas, ev);
        state.hoverPt = p;
        if (state.lastPt) stampLine(state.lastPt.x, state.lastPt.y, p.x, p.y);
        else stampAt(p.x, p.y, 1, 0);
        state.lastPt = p;
      }
      drawCursor();
      return;
    }
    const pt = getCoords(dom.paintCanvas, e);
    state.hoverPt = pt;
    drawCursor();
  }

  function onPointerUp(e) {
    if (!state.drawing) return;
    if (state.activePointerId !== null && e.pointerId !== state.activePointerId) return;
    state.drawing = false;
    state.activePointerId = null;
    state.lastPt = null;
    if (e.pointerType === 'touch') {
      state.hoverPt = null;
      drawCursor();
    }
    try { if (dom.paintCanvas.hasPointerCapture(e.pointerId)) dom.paintCanvas.releasePointerCapture(e.pointerId); } catch {}
    if (state.phase === 'playing') {
      if (state.dirty) {
        paintCtx.putImageData(state.playerImageData, 0, 0);
        state.dirty = false;
      }
      if (state.gameMode !== 'word') computeAndUpdateScore(true, false);
    }
  }

  // =========================================================================
  // Scoring (SHARA_GRADER v5 Perceptual Similarity + Word Critique Engine)
  // =========================================================================
  function renderScoreHud(score) {
    if (score === state.lastRenderedScore) return;
    state.lastRenderedScore = score;
    const g = getGrade(score);
    dom.accuracyValue.textContent = `${score.toFixed(1)}`;
    dom.accuracyFill.style.width = `${Math.min(100, Math.max(0, score))}%`;
    dom.accuracyFill.style.backgroundColor = g.color;
    dom.accuracyGrade.textContent = score === 0 ? '--' : g.label;
  }

  function computeAndUpdateScore(force = false, fastOnly = false) {
    if (!state.activeTargetImageData || !state.playerImageData) return;
    const now = performance.now();
    if (!force && now - state.lastScoreCalcAt < SCORE_THROTTLE_MS) return;
    state.lastScoreCalcAt = now;
    const res = gradeArtwork(state.playerImageData, state.activeTargetImageData, GRADE_BG_RGB, fastOnly);
    state.currentGrade = res;
    renderScoreHud(res.score);
  }

  function renderMetricBars(container, metrics) {
    if (!container) return;
    container.innerHTML = '';
    if (!metrics) return;
    const items = [
      [t('metricColor'), metrics.color],
      [t('metricLayout'), metrics.layout],
      [t('metricStructure'), metrics.structure],
      [t('metricPalette'), metrics.palette],
    ];
    if (metrics.detail !== undefined) {
      items.push([t('metricDetail'), metrics.detail]);
    }
    for (const [label, val] of items) {
      const row = document.createElement('div');
      row.className = 'metric-row';
      row.innerHTML = `
        <div class="metric-row-head"><span>${label}</span><span class="keys-ltr">${Number(val || 0).toFixed(0)}</span></div>
        <div class="metric-bar-bg"><div class="metric-bar-fill" style="width:${Math.min(100, Math.max(0, Number(val || 0)))}%"></div></div>
      `;
      container.appendChild(row);
    }
  }

  function renderWordMetricBars(container, stats) {
    if (!container) return;
    container.innerHTML = '';
    if (!stats) return;
    const items = [
      [t('metricForm'), stats.form],
      [t('metricLinework'), stats.detail],
      [t('metricPromptFit'), stats.colorFit],
      [t('metricComposition'), stats.composition],
    ];
    for (const [label, val] of items) {
      const row = document.createElement('div');
      row.className = 'metric-row';
      row.innerHTML = `
        <div class="metric-row-head"><span>${label}</span><span class="keys-ltr">${Number(val || 0).toFixed(0)}</span></div>
        <div class="metric-bar-bg"><div class="metric-bar-fill" style="width:${Math.min(100, Math.max(0, Number(val || 0)))}%"></div></div>
      `;
      container.appendChild(row);
    }
  }

  // =========================================================================
  // Round Lifecycle
  // =========================================================================
  function stopRoundTimers() {
    if (state.rafId) { cancelAnimationFrame(state.rafId); state.rafId = 0; }
    if (state.tickInterval) { clearInterval(state.tickInterval); state.tickInterval = null; }
    if (state.scorePushInterval) { clearInterval(state.scorePushInterval); state.scorePushInterval = null; }
    if (state.liveFrameInterval) { clearInterval(state.liveFrameInterval); state.liveFrameInterval = null; }
    if (state.voteInterval) { clearInterval(state.voteInterval); state.voteInterval = null; }
    state.drawing = false;
    state.activePointerId = null;
    state.lastPt = null;
    if (dom.referenceEasel) dom.referenceEasel.classList.remove('ref-expanded');
  }

  function renderLoop() {
    if (state.phase === 'idle' || state.phase === 'voting') { state.rafId = 0; return; }
    if (state.dirty && state.playerImageData) {
      paintCtx.putImageData(state.playerImageData, 0, 0);
      state.dirty = false;
      if (state.gameMode !== 'word') computeAndUpdateScore(false, false);
    }
    state.rafId = requestAnimationFrame(renderLoop);
  }

  function composeSnapshot() {
    exportCtx.fillStyle = currentBgHex();
    exportCtx.fillRect(0, 0, SIZE, SIZE);
    exportCtx.drawImage(dom.paintCanvas, 0, 0);
    let url = exportCanvas.toDataURL('image/png');
    if (url.length > MAX_SNAPSHOT_LEN) url = exportCanvas.toDataURL('image/webp', 0.84);
    if (url.length > MAX_SNAPSHOT_LEN) url = exportCanvas.toDataURL('image/webp', 0.68);
    if (url.length > MAX_SNAPSHOT_LEN) url = exportCanvas.toDataURL('image/jpeg', 0.78);
    return url;
  }

  function composeLiveFrame() {
    liveCtx.fillStyle = currentBgHex();
    liveCtx.fillRect(0, 0, 80, 80);
    liveCtx.drawImage(dom.paintCanvas, 0, 0, 80, 80);
    return liveCanvas.toDataURL('image/webp', 0.58);
  }

  function syncStudioLabels() {
    const isWord = state.gameMode === 'word';
    const isCustom = state.gameMode === 'custom';
    const isDuelLive = state.mode === 'multi' && state.activeLiveReveal && state.roomPlayers.length === 2;

    dom.studioStage.classList.toggle('word-layout', isWord && !isDuelLive);
    dom.studioStage.classList.toggle('triple-easel', !isWord && isDuelLive);
    dom.referenceEasel.classList.toggle('hidden', isWord);
    dom.opponentEasel.classList.toggle('hidden', !isDuelLive);
    dom.opponentScore.classList.toggle('hidden', isWord);
    dom.livePeekStrip.classList.toggle('hidden', !(state.mode === 'multi' && state.activeLiveReveal && state.roomPlayers.length > 2));
    dom.accuracyHud.classList.toggle('hidden', isWord);
    dom.wordPromptBanner.classList.toggle('hidden', !isWord);
    dom.toolDock.classList.toggle('hidden', isCustom);
    dom.customToolDock.classList.toggle('hidden', !isCustom);
    if (dom.btnFinishEarly) {
      dom.btnFinishEarly.classList.toggle('hidden', state.mode !== 'solo');
      dom.btnFinishEarly.disabled = !state.hasPaintedStroke;
    }
    if (dom.btnAddTime) {
      const canExtend = state.mode === 'solo' || (state.mode === 'multi' && state.isHost);
      dom.btnAddTime.classList.toggle('hidden', !canExtend);
      dom.btnAddTime.disabled = state.phase !== 'playing' || state.extendedSeconds >= MAX_EXTEND_PER_ROUND;
    }

    if (isDuelLive) {
      const opp = state.roomPlayers.find((p) => p.id !== state.playerId);
      dom.opponentName.textContent = opp ? opp.name : 'Opponent';
    }

    if (isWord && state.activeWord) {
      dom.gameTitle.textContent = t('modeWord');
      dom.gameArtist.textContent = state.playerName || t('brand');
      dom.wordPromptEmoji.textContent = state.activeWord.emoji || '✏️';
      dom.wordPromptMain.textContent = wordMain(state.activeWord);
      dom.wordPromptSub.textContent = wordSub(state.activeWord);
      dom.canvasHint.textContent = state.activePointillism ? t('hintWordDots') : t('hintWordDrag');
    } else if (isCustom && state.activeCustomImage) {
      dom.gameTitle.textContent = state.activeCustomImage.label || t('modeCustom');
      dom.gameArtist.textContent = styleLabel(state.activeBrushStyle);
      dom.targetTitle.textContent = state.activeCustomImage.label || t('originalLabel');
      dom.targetArtist.textContent = styleLabel(state.activeBrushStyle);
      dom.activeStylePill.textContent = styleLabel(state.activeBrushStyle);
      dom.canvasHint.textContent = state.eyedropperActive ? t('hintEyedrop') : t('hintCustom');
    } else if (state.activePainting) {
      dom.gameTitle.textContent = paintingTitle(state.activePainting);
      dom.gameArtist.textContent = paintingArtist(state.activePainting);
      dom.targetTitle.textContent = paintingTitle(state.activePainting);
      dom.targetArtist.textContent = paintingArtist(state.activePainting);
      dom.canvasHint.textContent = state.activePointillism ? t('hintCopyDots') : t('hintCopyDrag');
    }

    if (!state.eyedropperActive) {
      if (state.activeTool === 'fill' && state.activeAllowFill) dom.canvasHint.textContent = t('hintFill');
      else if (state.activeTool === 'eraser' && state.activeAllowEraser) dom.canvasHint.textContent = t('hintEraser');
    }

    dom.gameModifiers.innerHTML = '';
    if (state.mode === 'multi' && !state.activeLiveReveal) {
      dom.gameModifiers.innerHTML += `<span class="mod-chip">${t('blindBadge')}</span>`;
    }
    if (state.activeTinyBrush && !isCustom) {
      dom.gameModifiers.innerHTML += `<span class="mod-chip">${t('modTiny')}</span>`;
    }
    if (state.activePointillism && !isCustom) {
      dom.gameModifiers.innerHTML += `<span class="mod-chip">${t('modPoint')}</span>`;
    }
  }

  function pickLocalWord(category) {
    const pool = category && category !== 'all' ? WORDS.filter((w) => w.category === category) : WORDS;
    const cands = pool.length > 1 ? pool.filter((w) => w.id !== state.lastWordId) : pool;
    const chosen = cands[Math.floor(Math.random() * cands.length)] || WORDS[0];
    state.lastWordId = chosen.id;
    return chosen;
  }

  async function startRound(cfg) {
    const mySeq = ++state.roundSeq;
    stopRoundTimers();
    clearGrids();
    state.opponentFrames.clear();
    state.hasPaintedStroke = false;
    if (dom.btnFinishEarly) dom.btnFinishEarly.disabled = true;
    dom.opponentImg.removeAttribute('src');
    dom.opponentWaiting.classList.remove('hidden');
    dom.opponentScore.textContent = '0.0';
    state.eyedropperActive = false;
    dom.btnEyedropper.classList.remove('active');

    state.mode = cfg.mode;
    state.gameMode = cfg.gameMode || 'forgery';
    state.activeDuration = cfg.duration;
    state.extendedSeconds = 0;
    state.activeTinyBrush = Boolean(cfg.tinyBrush) && state.gameMode !== 'custom';
    state.activePointillism = Boolean(cfg.pointillism) && state.gameMode !== 'custom';
    state.activeAllowUndo = Boolean(cfg.allowUndo);
    state.activeAllowFill = Boolean(cfg.allowFill);
    state.activeAllowEraser = Boolean(cfg.allowEraser);
    state.activeAllowProBrushes = state.gameMode === 'custom' ? true : Boolean(cfg.allowProBrushes);
    state.activeLiveReveal = Boolean(cfg.liveReveal);
    state.activeBrushStyle = state.gameMode === 'custom'
      ? (cfg.brushStyle === 'random' ? CONCRETE_STYLES[Math.floor(Math.random() * CONCRETE_STYLES.length)] : (cfg.brushStyle || 'oil'))
      : 'pixel';
    state.activeBrushShape = 'round';
    state.activeTool = 'draw';
    state.undoStack = [];
    state.proRadius = BRUSH_RADII[0];

    state.colorIndex = 0;
    state.brushIndex = 0;
    state.currentGrade = { score: 0, color: 0, layout: 0, structure: 0, palette: 0, detail: 0, coverage: 0 };
    state.lastRenderedScore = -1;
    state.lastScoreCalcAt = 0;
    state.lastTickSecond = -1;
    state.gridActiveUntil = 0;
    state.gridCooldownUntil = 0;
    state.roundStartsAt = cfg.startsAt;
    state.roundEndsAt = cfg.endsAt;

    if (state.gameMode === 'word') {
      state.activePainting = null;
      state.activeCustomImage = null;
      state.activeTargetImageData = null;
      state.activeWord = cfg.word || pickLocalWord(state.soloConfig.wordCategory);
      state.activePalette = FREE_PALETTE;
      state.activeRgbPalette = FREE_RGB;
    } else if (state.gameMode === 'custom') {
      state.activePainting = null;
      state.activeWord = null;
      const customObj = cfg.customImage || state.soloCustomImage;
      if (!customObj || !customObj.dataUrl) {
        showToast(t('toastNeedCustomImg'), true);
        return;
      }
      state.activeCustomImage = customObj;
      try {
        const imgData = customObj.imageData || await loadImageDataFromSrc(customObj.dataUrl);
        if (mySeq !== state.roundSeq) return;
        state.activeTargetImageData = imgData;
        targetCtx.putImageData(imgData, 0, 0);
        const extracted = customObj.dominantColors || extractDominantColors(imgData, 8);
        renderStudioSwatches(extracted);
        setCustomColor(extracted[0] || '#241d17');
      } catch {
        if (mySeq !== state.roundSeq) return;
        showToast(t('toastImgErr'), true);
        return;
      }
      state.lastSoloRefDataUrl = customObj.dataUrl;
    } else {
      const p = PAINTINGS[cfg.paintingId] || PAINTINGS[0];
      state.activePainting = p;
      state.activeCustomImage = null;
      state.activeWord = null;
      state.activePalette = p.palette;
      state.activeRgbPalette = p.palette.map(hexToRgb);
      try {
        const imgData = await ensurePaintingImageData(p);
        if (mySeq !== state.roundSeq) return;
        state.activeTargetImageData = imgData;
        targetCtx.putImageData(imgData, 0, 0);
      } catch {
        if (mySeq !== state.roundSeq) return;
        showToast(t('toastImgErr'), true);
        return;
      }
      state.lastSoloRefDataUrl = p.src;
    }

    if (mySeq !== state.roundSeq) return;

    state.playerImageData = paintCtx.createImageData(SIZE, SIZE);
    paintCtx.putImageData(state.playerImageData, 0, 0);
    state.dirty = false;
    state.dirtySinceLive = false;
    state.phase = 'countdown';

    syncStudioLabels();
    syncProToolsBar();
    dom.liveStandings.classList.toggle('hidden', !(state.mode === 'multi' && state.gameMode !== 'word' && !state.activeLiveReveal));
    if (state.mode === 'multi' && state.gameMode !== 'word' && !state.activeLiveReveal) {
      renderStandings(state.roomPlayers.map((p) => ({ id: p.id, name: p.name, score: 0 })));
    }
    if (state.mode === 'multi' && state.activeLiveReveal && state.roomPlayers.length > 2) {
      renderMultiPeekStrip();
    }

    if (state.gameMode !== 'custom') {
      renderPaletteButtons();
      syncBrushUI();
      updateGridHud(Date.now());
    }
    renderScoreHud(0);
    dom.timerHud.classList.remove('urgent');
    dom.timerDisplay.textContent = formatTime(state.activeDuration);
    dom.countdownOverlay.classList.remove('hidden');
    dom.countdownText.textContent = '3';
    SoundFX.countdown(3);

    showView('game');
    state.rafId = requestAnimationFrame(renderLoop);

    let lastNum = 3;
    const syncClock = () => {
      const now = Date.now() + (state.mode === 'multi' ? state.serverOffsetMs : 0);
      if (state.phase === 'countdown') {
        const left = state.roundStartsAt - now;
        if (left <= 0) {
          state.phase = 'playing';
          if (dom.btnAddTime && !dom.btnAddTime.classList.contains('hidden')) {
            dom.btnAddTime.disabled = state.extendedSeconds >= MAX_EXTEND_PER_ROUND;
          }
          dom.countdownText.textContent = t('paintGo');
          SoundFX.countdown(0);
          setTimeout(() => { if (state.phase === 'playing') dom.countdownOverlay.classList.add('hidden'); }, 420);
          if (state.mode === 'multi') {
            if (state.gameMode !== 'word') {
              state.scorePushInterval = setInterval(() => {
                if (state.phase === 'playing') sendWs({ type: 'score', score: state.currentGrade.score });
              }, 900);
            }
            if (state.activeLiveReveal) {
              state.liveFrameInterval = setInterval(() => {
                if (state.phase === 'playing' && state.dirtySinceLive) {
                  state.dirtySinceLive = false;
                  sendWs({ type: 'live_frame', frame: composeLiveFrame() });
                }
              }, LIVE_FRAME_INTERVAL_MS);
            }
          }
          drawCursor();
        } else {
          const n = Math.ceil(left / 1000);
          if (n !== lastNum) { lastNum = n; dom.countdownText.textContent = String(n); SoundFX.countdown(n); }
        }
        return;
      }
      if (state.phase === 'playing') {
        const msLeft = Math.max(0, state.roundEndsAt - now);
        const secLeft = Math.ceil(msLeft / 1000);
        dom.timerDisplay.textContent = formatTime(msLeft / 1000);
        updateGridHud(Date.now());
        if (secLeft <= 10 && secLeft > 0) {
          dom.timerHud.classList.add('urgent');
          if (secLeft !== state.lastTickSecond) { state.lastTickSecond = secLeft; SoundFX.tick(secLeft <= 3); }
        } else {
          dom.timerHud.classList.remove('urgent');
        }
        if (msLeft <= 0) {
          if (state.mode === 'solo') {
            if (state.gameMode === 'word') finishSoloWordRound();
            else finishSoloScoredRound();
          } else {
            submitMultiRound();
          }
        }
      }
    };
    state.tickInterval = setInterval(syncClock, 100);
    syncClock();
  }

  function renderSoloScoredMeta() {
    const isCustom = state.gameMode === 'custom';
    const grade = getGrade(state.currentGrade.score);
    dom.resultsHeading.textContent = t('resultsHeading');
    if (isCustom && state.activeCustomImage) {
      dom.resultsMeta.textContent = `${state.activeCustomImage.label} • ${styleLabel(state.activeBrushStyle)} • ${state.activeDuration}s`;
      dom.resultOrigCaption.textContent = state.activeCustomImage.label;
    } else if (state.activePainting) {
      dom.resultsMeta.textContent = `${paintingTitle(state.activePainting)} (${paintingArtist(state.activePainting)}) • ${state.activeDuration}s`;
      dom.resultOrigCaption.textContent = paintingTitle(state.activePainting);
    }
    dom.resultGradeStamp.textContent = grade.label;
    dom.btnToggleHeatmap.textContent = state.showingHeatmap ? t('heatmapHide') : t('heatmapToggle');
    dom.btnSoloNext.classList.toggle('hidden', isCustom);
    renderMetricBars(dom.resultMetrics, state.currentGrade);
  }

  function finishSoloScoredRound() {
    if (state.phase === 'idle') return;
    if (state.dirty) { paintCtx.putImageData(state.playerImageData, 0, 0); state.dirty = false; }
    computeAndUpdateScore(true, false);
    state.lastExportDataUrl = composeSnapshot();
    state.lastHeatmapDataUrl = buildHeatmapDataUrl(state.playerImageData, state.activeTargetImageData, GRADE_BG_RGB);
    state.showingHeatmap = false;

    state.phase = 'idle';
    stopRoundTimers();
    clearGrids();
    SoundFX.timeUpChord();

    const finalScore = state.currentGrade.score;
    const g = getGrade(finalScore);
    dom.resultsSolo.classList.remove('hidden');
    dom.resultsSoloWord.classList.add('hidden');
    dom.resultsMulti.classList.add('hidden');

    dom.resultOrigImg.src = state.lastSoloRefDataUrl;
    dom.resultPlayerImg.src = state.lastExportDataUrl;
    dom.resultPlayerCaption.textContent = `${finalScore.toFixed(1)} / 100`;
    dom.resultScoreBig.textContent = finalScore.toFixed(1);
    dom.resultScoreBig.style.color = g.color;

    if (state.gameMode === 'forgery' && state.activePainting) {
      const rec = saveBestScore(`p${state.activePainting.id}`, finalScore);
      if (rec.isNew && finalScore >= 15) setTimeout(() => SoundFX.newBest(), 650);
      dom.resultBestBadge.textContent = rec.isNew ? `${t('newBest')} ${rec.best.toFixed(1)}` : `${t('personalBest')}: ${rec.best.toFixed(1)}`;
      dom.resultBestBadge.classList.toggle('new-best', rec.isNew);
    } else {
      dom.resultBestBadge.textContent = styleLabel(state.activeBrushStyle);
      dom.resultBestBadge.classList.remove('new-best');
    }

    renderSoloScoredMeta();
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
    renderWordMetricBars(dom.swMetrics, stats);
  }

  function finishSoloWordRound() {
    if (state.phase === 'idle') return;
    if (state.dirty) { paintCtx.putImageData(state.playerImageData, 0, 0); state.dirty = false; }
    const stats = gradeWordDrawing(state.playerImageData, state.activeWord);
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
    if (state.dirty) { paintCtx.putImageData(state.playerImageData, 0, 0); state.dirty = false; }
    let score = 0;
    let metrics = null;
    if (state.gameMode === 'word') {
      const wStats = gradeWordDrawing(state.playerImageData, state.activeWord);
      score = wStats.score;
      metrics = {
        color: 0,
        layout: 0,
        structure: 0,
        palette: 0,
        form: wStats.form,
        detail: wStats.detail,
        colorFit: wStats.colorFit,
        composition: wStats.composition,
      };
    } else {
      computeAndUpdateScore(true, false);
      score = state.currentGrade.score;
      metrics = {
        color: state.currentGrade.color,
        layout: state.currentGrade.layout,
        structure: state.currentGrade.structure,
        palette: state.currentGrade.palette,
        detail: state.currentGrade.detail,
      };
    }
    const snapshot = composeSnapshot();
    state.lastExportDataUrl = snapshot;
    stopRoundTimers();
    clearGrids();
    SoundFX.timeUpChord();
    dom.countdownOverlay.classList.remove('hidden');
    dom.countdownText.textContent = t('timesUp');
    sendWs({ type: 'submit', score, metrics, snapshot });
  }

  // =========================================================================
  // Voting UI (Word Mode)
  // =========================================================================
  function renderVoteHeader() {
    if (state.activeWord) {
      dom.voteWordEmoji.textContent = state.activeWord.emoji || '✏️';
      dom.voteWordText.textContent = wordMain(state.activeWord);
      dom.voteWordSub.textContent = wordSub(state.activeWord);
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
    if (typeof msg.serverNow === 'number') state.serverOffsetMs = msg.serverNow - Date.now();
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
    const tick = () => {
      const now = Date.now() + state.serverOffsetMs;
      dom.voteTimer.textContent = formatTime(Math.max(0, state.votingEndsAt - now) / 1000);
    };
    tick();
    state.voteInterval = setInterval(tick, 200);
  }

  // =========================================================================
  // Multiplayer Results (Winner Banner + 4-Metric Mini Bars + PNG Download)
  // =========================================================================
  function renderMultiResults(msg) {
    state.lastMultiResults = msg;
    const isWord = msg.gameMode === 'word';
    const isCustom = msg.gameMode === 'custom';
    const settings = msg.settings || {};
    const ranks = msg.rankings || [];

    dom.resultsSolo.classList.add('hidden');
    dom.resultsSoloWord.classList.add('hidden');
    dom.resultsMulti.classList.remove('hidden');

    dom.resultsHeading.textContent = t('resultsShowdown');
    dom.multiWordBanner.classList.toggle('hidden', !isWord);
    dom.multiOrigCard.classList.toggle('hidden', isWord);
    dom.multiResultsLayout.classList.toggle('no-orig', isWord);

    // Winner Crown Banner (RTL-safe isolated LTR scores)
    if (ranks.length >= 2) {
      dom.winnerBanner.classList.remove('hidden');
      const r0 = ranks[0];
      const r1 = ranks[1];
      if (isWord) {
        if (r0.points === r1.points) {
          dom.winnerBanner.textContent = t('tieBanner');
        } else {
          dom.winnerBanner.textContent = '';
          const lead = document.createElement('span');
          lead.textContent = `🏆 ${r0.name} ${t('winsBy')} — `;
          const nums = document.createElement('span');
          nums.className = 'keys-ltr';
          nums.textContent = `${r0.points} ${t('vsWord')} ${r1.points} ${t('ptsUnit')}`;
          dom.winnerBanner.appendChild(lead);
          dom.winnerBanner.appendChild(nums);
        }
      } else {
        if (r0.score === r1.score) {
          dom.winnerBanner.textContent = t('tieBanner');
        } else {
          dom.winnerBanner.textContent = '';
          const lead = document.createElement('span');
          lead.textContent = `🏆 ${r0.name} ${t('winsBy')} — `;
          const nums = document.createElement('span');
          nums.className = 'keys-ltr';
          nums.textContent = `${Number(r0.score).toFixed(1)} ${t('vsWord')} ${Number(r1.score).toFixed(1)} (+${Number(msg.winnerMargin || 0).toFixed(1)})`;
          dom.winnerBanner.appendChild(lead);
          dom.winnerBanner.appendChild(nums);
        }
      }
    } else {
      dom.winnerBanner.classList.add('hidden');
    }

    let fileLabel = 'sharaart';
    if (isWord) {
      const w = msg.word || state.activeWord;
      dom.mwEmoji.textContent = (w && w.emoji) || '✏️';
      dom.mwWord.textContent = wordMain(w);
      dom.mwWordSub.textContent = wordSub(w);
      dom.resultsMeta.textContent = `${wordMain(w)} • ${settings.duration || state.activeDuration}s`;
      fileLabel = slugify(w ? w.en : 'word');
    } else if (isCustom && msg.customImage) {
      dom.multiOrigImg.src = msg.customImage.dataUrl;
      dom.multiOrigCaption.textContent = `${msg.customImage.label}`;
      dom.resultsMeta.textContent = `${msg.customImage.label} • ${styleLabel(msg.brushStyle)} • ${settings.duration || state.activeDuration}s`;
      fileLabel = slugify(msg.customImage.label);
    } else {
      const p = PAINTINGS[msg.paintingId] || state.activePainting || PAINTINGS[0];
      dom.multiOrigImg.src = p.src;
      dom.multiOrigCaption.textContent = paintingTitle(p);
      dom.resultsMeta.textContent = `${paintingTitle(p)} (${paintingArtist(p)}) • ${settings.duration || state.activeDuration}s`;
      fileLabel = slugify(p.title);
    }

    dom.resultsGallery.innerHTML = '';
    for (const entry of ranks) {
      const card = document.createElement('div');
      card.className = 'rank-card' + (entry.rank <= 3 ? ` rank-${entry.rank}` : '');

      const head = document.createElement('div');
      head.className = 'rank-head';
      const medal = document.createElement('span');
      medal.className = 'rank-medal';
      medal.textContent = entry.rank === 1 ? '👑 #1' : `#${entry.rank}`;
      const score = document.createElement('span');
      score.className = 'rank-score';
      score.textContent = isWord ? `${entry.points || 0} ${t('ptsUnit')}` : `${Number(entry.score || 0).toFixed(1)} / 100`;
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

      card.appendChild(head);
      card.appendChild(imgWrap);

      if (!isWord && entry.metrics) {
        const mini = document.createElement('div');
        mini.className = 'card-metrics-mini';
        const detailHtml = entry.metrics.detail !== undefined
          ? `<span>${t('metricDetail')}<b>${Number(entry.metrics.detail).toFixed(0)}</b></span>`
          : '';
        mini.innerHTML = `
          <span>${t('metricColor')}<b>${Number(entry.metrics.color).toFixed(0)}</b></span>
          <span>${t('metricLayout')}<b>${Number(entry.metrics.layout).toFixed(0)}</b></span>
          <span>${t('metricStructure')}<b>${Number(entry.metrics.structure).toFixed(0)}</b></span>
          <span>${t('metricPalette')}<b>${Number(entry.metrics.palette).toFixed(0)}</b></span>
          ${detailHtml}
        `;
        card.appendChild(mini);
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
        dlBtn.addEventListener('click', () => {
          downloadPixelPng(entry.snapshot, `sharaart-${fileLabel}-${slugify(entry.name)}.png`);
        });
        foot.appendChild(dlBtn);
      }
      card.appendChild(foot);
      dom.resultsGallery.appendChild(card);
    }

    dom.btnMultiLobby.classList.toggle('hidden', !state.isHost);
    dom.multiWaitNote.classList.toggle('hidden', state.isHost);
  }

  // =========================================================================
  // Keyboard Shortcuts
  // =========================================================================
  function onKeyDown(e) {
    if (e.key === 'Escape' && !dom.nameModal.classList.contains('hidden') && state.playerName) {
      closeNameModal();
      return;
    }
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (state.phase !== 'playing' && state.phase !== 'countdown') return;

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      performUndo();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      if (!state.activeAllowUndo) {
        SoundFX.blocked();
        if (dom.rulesStamp && !dom.rulesStamp.classList.contains('hidden')) {
          dom.rulesStamp.classList.remove('shake');
          void dom.rulesStamp.offsetWidth;
          dom.rulesStamp.classList.add('shake');
          setTimeout(() => dom.rulesStamp.classList.remove('shake'), 340);
        }
        showToast(t('toastNoUndo'), true);
      }
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const key = e.key.toLowerCase();
    if (state.gameMode === 'custom') {
      if (key >= '1' && key <= '8') {
        const idx = parseInt(key, 10) - 1;
        if (state.studioSwatchesList[idx]) setCustomColor(state.studioSwatchesList[idx]);
        return;
      }
      if (key === 'q') { selectBrush(0); return; }
      if (key === 'w') { selectBrush(2); return; }
      if (key === 'e') { selectBrush(4); return; }
    } else {
      if (key >= '1' && key <= '9') { selectColor(parseInt(key, 10) - 1); return; }
      if (key === '0') { selectColor(9); return; }
      if (key === 'q') { selectBrush(0); return; }
      if (key === 'w') { selectBrush(1); return; }
      if (key === 'e') { selectBrush(2); return; }
    }
    if (key === '[') stepBrush(-1);
    else if (key === ']') stepBrush(1);
    else if (key === 'g') activateGridAssist();
    else if (key === 'i' && state.gameMode === 'custom') toggleEyedropper();
    else if (key === 'b' && (state.activeAllowFill || state.activeAllowEraser)) setActiveTool('draw');
    else if (key === 'f' && state.activeAllowFill) setActiveTool('fill');
    else if (key === 'x' && state.activeAllowEraser) setActiveTool('eraser');
    else if (key === 's') cycleBrushShape();
  }

  // =========================================================================
  // WebSocket Client with Exponential Backoff Reconnect
  // =========================================================================
  function buildWsUrl() {
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const basePath = location.pathname.endsWith('/') ? location.pathname : location.pathname.replace(/[^/]*$/, '');
    return `${proto}//${location.host}${basePath}ws`;
  }

  function clearReconnectTimer() {
    if (state.reconnectTimer) {
      clearTimeout(state.reconnectTimer);
      state.reconnectTimer = null;
    }
  }

  function scheduleReconnect() {
    if (state.manualClose || document.hidden || state.wsConnected) return;
    if (state.reconnectTimer) return;
    const delay = RECONNECT_BACKOFF_MS[Math.min(state.reconnectAttempts, RECONNECT_BACKOFF_MS.length - 1)];
    state.reconnectAttempts++;
    state.wsReconnecting = true;
    updateWsBadge();
    state.reconnectTimer = setTimeout(() => {
      state.reconnectTimer = null;
      if (!document.hidden && !state.wsConnected) connectWs();
    }, delay);
  }

  function connectWs(onReady) {
    if (state.ws && state.ws.readyState === WebSocket.OPEN) { if (onReady) onReady(); return; }
    if (state.ws && state.ws.readyState === WebSocket.CONNECTING) { if (onReady) state.pendingAction = onReady; return; }
    if (onReady) state.pendingAction = onReady;
    clearReconnectTimer();

    try {
      const ws = new WebSocket(buildWsUrl());
      state.ws = ws;
      ws.addEventListener('open', () => {
        state.wsConnected = true;
        state.wsReconnecting = false;
        state.reconnectAttempts = 0;
        clearReconnectTimer();
        updateWsBadge();
        if (state.pendingAction) { const fn = state.pendingAction; state.pendingAction = null; fn(); }
      });
      ws.addEventListener('message', (ev) => {
        let msg;
        try { msg = JSON.parse(ev.data); } catch { return; }
        handleServerMessage(msg);
      });
      ws.addEventListener('close', () => {
        state.wsConnected = false;
        state.ws = null;
        if (state.roomCode) {
          showToast(t('toastDisconnected'), true);
          resetMultiplayerState();
          if (state.mode === 'multi') { stopRoundTimers(); clearGrids(); state.phase = 'idle'; showView('home'); }
        }
        updateWsBadge();
        scheduleReconnect();
      });
      ws.addEventListener('error', () => {
        state.wsConnected = false;
        if (state.pendingAction) { state.pendingAction = null; showToast(t('toastOffline'), true); }
        updateWsBadge();
      });
    } catch {
      state.wsConnected = false;
      updateWsBadge();
      scheduleReconnect();
    }
  }

  function sendWs(payload) {
    if (state.ws && state.ws.readyState === WebSocket.OPEN) state.ws.send(JSON.stringify(payload));
  }

  function resetMultiplayerState() {
    state.roomCode = null;
    state.playerId = null;
    state.isHost = false;
    state.roomPlayers = [];
    state.roomCustomImage = null;
    state.opponentFrames.clear();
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
        state.roomMaxPlayers = msg.maxPlayers || 8;
        state.roomSettings = { ...msg.settings };
        state.roomCustomImage = msg.customImage || null;
        state.roomPlayers = msg.players || [];
        if (typeof msg.serverNow === 'number') state.serverOffsetMs = msg.serverNow - Date.now();
        if (msg.state === 'lobby') {
          if (state.phase === 'idle') showView('lobby');
          renderLobby();
        } else if (state.currentView === 'lobby') {
          renderLobby();
        } else if (msg.state === 'results' && state.currentView === 'results') {
          dom.btnMultiLobby.classList.toggle('hidden', !state.isHost);
          dom.multiWaitNote.classList.toggle('hidden', state.isHost);
        }
        break;
      case 'custom_image_updated':
        state.roomCustomImage = msg.customImage || null;
        syncCustomPreviews();
        break;
      case 'round_start':
        if (typeof msg.serverNow === 'number') state.serverOffsetMs = msg.serverNow - Date.now();
        startRound({
          mode: 'multi',
          gameMode: msg.gameMode,
          paintingId: msg.paintingId,
          word: msg.word,
          customImage: msg.customImage,
          brushStyle: msg.brushStyle,
          liveReveal: msg.liveReveal,
          duration: msg.duration,
          tinyBrush: msg.tinyBrush,
          pointillism: msg.pointillism,
          allowUndo: msg.allowUndo,
          allowFill: msg.allowFill,
          allowEraser: msg.allowEraser,
          allowProBrushes: msg.allowProBrushes,
          startsAt: msg.startsAt,
          endsAt: msg.endsAt,
        });
        break;
      case 'time_extended':
        if (typeof msg.serverNow === 'number') state.serverOffsetMs = msg.serverNow - Date.now();
        state.roundEndsAt = msg.endsAt;
        state.activeDuration = msg.duration;
        state.extendedSeconds += msg.addedSeconds || 30;
        if (dom.btnAddTime) dom.btnAddTime.disabled = state.extendedSeconds >= MAX_EXTEND_PER_ROUND;
        SoundFX.gridChime();
        showToast(`+${msg.addedSeconds || 30}s!`);
        break;
      case 'scores':
        if (Array.isArray(msg.scores)) {
          if (!state.activeLiveReveal) renderStandings(msg.scores);
          for (const s of msg.scores) {
            if (s.id !== state.playerId) {
              const prev = state.opponentFrames.get(s.id) || {};
              state.opponentFrames.set(s.id, { ...prev, score: s.score, name: s.name });
              if (state.roomPlayers.length === 2) {
                dom.opponentScore.textContent = `${Number(s.score || 0).toFixed(1)}`;
              }
            }
          }
        }
        break;
      case 'opponent_frame':
        if (!state.activeLiveReveal) return;
        state.opponentFrames.set(msg.playerId, { frame: msg.frame, score: msg.score, name: msg.name });
        if (state.roomPlayers.length === 2) {
          dom.opponentImg.src = msg.frame;
          dom.opponentWaiting.classList.add('hidden');
          dom.opponentName.textContent = msg.name;
          dom.opponentScore.classList.toggle('hidden', state.gameMode === 'word');
          dom.opponentScore.textContent = `${Number(msg.score || 0).toFixed(1)}`;
        } else {
          renderMultiPeekStrip();
        }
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
        state.phase = 'idle';
        stopRoundTimers();
        clearGrids();
        dom.countdownOverlay.classList.add('hidden');
        renderMultiResults(msg);
        showView('results');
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
      navigator.clipboard.writeText(text).then(() => showToast(successMsg), () => fallbackCopy(text, successMsg));
    } else fallbackCopy(text, successMsg);
  }
  function fallbackCopy(text, successMsg) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.left = '-9999px';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); showToast(successMsg); } catch { showToast(text); }
    document.body.removeChild(ta);
  }

  // =========================================================================
  // Event Wiring
  // =========================================================================
  function wireEvents() {
    document.querySelectorAll('.lang-btn').forEach((b) => b.addEventListener('click', () => {
      SoundFX.colorClick(b.dataset.lang === 'ku' ? 4 : 1);
      applyLanguage(b.dataset.lang);
    }));
    document.querySelectorAll('.btn-sound-sync').forEach((b) => b.addEventListener('click', toggleSound));
    document.querySelectorAll('.btn-player-pill').forEach((b) => b.addEventListener('click', openNameModal));

    dom.welcomeNameInput.addEventListener('input', () => applyThemeForName(dom.welcomeNameInput.value, true));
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
      if (!val) { showToast(t('toastEnterName'), true); dom.welcomeNameInput.focus(); return; }
      const wasNma = state.isNma;
      setPlayerName(val, { save: true, syncServer: true, announce: true });
      if (isNmaName(val) && Date.now() - state.lastNmaCelebratedAt > 2500) {
        state.lastNmaCelebratedAt = Date.now();
        launchNmaCelebration();
        SoundFX.purpleSparkle();
        showToast(t('nmaUnlocked'));
      } else if (!wasNma && !isNmaName(val)) {
        showToast(t('toastNameUpdated'));
      }
      closeNameModal();
    });
    dom.btnCloseNameModal.addEventListener('click', () => {
      if (state.playerName) closeNameModal();
    });
    dom.nameModal.addEventListener('click', (e) => {
      if (e.target === dom.nameModal && state.playerName) closeNameModal();
    });

    // Solo Setup
    if (dom.soloGallerySearch) {
      dom.soloGallerySearch.addEventListener('input', () => {
        state.soloSearchQuery = dom.soloGallerySearch.value;
        renderSoloGallery();
      });
    }
    if (dom.soloDiffFilter) {
      dom.soloDiffFilter.querySelectorAll('.pill').forEach((b) => b.addEventListener('click', () => {
        state.soloDifficultyFilter = b.dataset.diff || 'all';
        SoundFX.colorClick(1);
        renderSoloGallery();
      }));
    }
    dom.soloModeTabs.querySelectorAll('.mode-tab').forEach((b) => b.addEventListener('click', () => {
      state.soloConfig.gameMode = b.dataset.mode;
      SoundFX.colorClick(2);
      syncSoloModeUI();
    }));
    dom.soloWordCats.querySelectorAll('.cat-btn').forEach((b) => b.addEventListener('click', () => {
      state.soloConfig.wordCategory = b.dataset.cat;
      SoundFX.colorClick(2);
      syncSoloModeUI();
    }));
    dom.soloStylePicker.querySelectorAll('.style-btn').forEach((b) => b.addEventListener('click', () => {
      state.soloConfig.brushStyle = b.dataset.style;
      SoundFX.colorClick(3);
      syncSoloModeUI();
    }));
    dom.soloCustomFile.addEventListener('change', (e) => {
      handleCustomFileInput(e.target.files[0], 'solo');
      e.target.value = '';
    });
    dom.btnSoloFetchUrl.addEventListener('click', () => handleFetchUrl(dom.soloCustomUrl.value, 'solo'));
    dom.soloCustomUrl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); handleFetchUrl(dom.soloCustomUrl.value, 'solo'); }
    });
    dom.btnSoloCustomRand.addEventListener('click', () => pickRandomClassicForCustom('solo'));
    dom.soloTimers.querySelectorAll('.pill').forEach((b) => b.addEventListener('click', () => {
      const dur = clampDuration(b.dataset.duration);
      state.soloConfig.duration = dur;
      if (dom.soloCustomDuration) dom.soloCustomDuration.value = String(dur);
      dom.soloTimers.querySelectorAll('.pill').forEach((el) => el.classList.toggle('active', el === b));
      SoundFX.colorClick(1);
    }));
    if (dom.soloCustomDuration) {
      dom.soloCustomDuration.addEventListener('input', () => {
        const raw = Number(dom.soloCustomDuration.value);
        if (Number.isFinite(raw) && raw >= MIN_DURATION && raw <= MAX_DURATION) {
          state.soloConfig.duration = Math.round(raw);
          dom.soloTimers.querySelectorAll('.pill').forEach((el) => {
            el.classList.toggle('active', Number(el.dataset.duration) === state.soloConfig.duration);
          });
        }
      });
      dom.soloCustomDuration.addEventListener('change', () => {
        const dur = clampDuration(dom.soloCustomDuration.value);
        state.soloConfig.duration = dur;
        dom.soloCustomDuration.value = String(dur);
        dom.soloTimers.querySelectorAll('.pill').forEach((el) => {
          el.classList.toggle('active', Number(el.dataset.duration) === dur);
        });
      });
    }
    if (dom.soloOptUndo) dom.soloOptUndo.addEventListener('change', () => { state.soloConfig.allowUndo = dom.soloOptUndo.checked; });
    if (dom.soloOptFill) dom.soloOptFill.addEventListener('change', () => { state.soloConfig.allowFill = dom.soloOptFill.checked; });
    if (dom.soloOptEraser) dom.soloOptEraser.addEventListener('change', () => { state.soloConfig.allowEraser = dom.soloOptEraser.checked; });
    if (dom.soloOptPro) dom.soloOptPro.addEventListener('change', () => { state.soloConfig.allowProBrushes = dom.soloOptPro.checked; });
    dom.soloModTiny.addEventListener('change', () => { state.soloConfig.tinyBrush = dom.soloModTiny.checked; });
    dom.soloModPoint.addEventListener('change', () => { state.soloConfig.pointillism = dom.soloModPoint.checked; });

    dom.btnSoloStart.addEventListener('click', () => {
      SoundFX.ensure();
      const dur = clampDuration(dom.soloCustomDuration ? dom.soloCustomDuration.value : state.soloConfig.duration);
      state.soloConfig.duration = dur;
      const now = Date.now();
      startRound({
        mode: 'solo',
        gameMode: state.soloConfig.gameMode,
        paintingId: state.soloConfig.paintingId,
        word: state.soloConfig.gameMode === 'word' ? pickLocalWord(state.soloConfig.wordCategory) : null,
        customImage: state.soloConfig.gameMode === 'custom' ? state.soloCustomImage : null,
        brushStyle: state.soloConfig.brushStyle,
        liveReveal: false,
        duration: dur,
        tinyBrush: state.soloConfig.tinyBrush,
        pointillism: state.soloConfig.pointillism,
        allowUndo: state.soloConfig.allowUndo,
        allowFill: state.soloConfig.allowFill,
        allowEraser: state.soloConfig.allowEraser,
        allowProBrushes: state.soloConfig.allowProBrushes,
        startsAt: now + 3000,
        endsAt: now + 3000 + dur * 1000,
      });
    });

    // Multiplayer Create / Join
    dom.inputName.addEventListener('input', () => setPlayerName(dom.inputName.value, { save: true, syncServer: false, announce: true }));
    dom.inputRoomCode.addEventListener('input', () => {
      dom.inputRoomCode.value = dom.inputRoomCode.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
    });
    dom.btnCreateDuel.addEventListener('click', () => {
      SoundFX.ensure();
      setPlayerName(dom.inputName.value.trim(), { save: true, syncServer: false, announce: false });
      connectWs(() => sendWs({ type: 'create_room', name: state.playerName, duelMode: true, liveReveal: true }));
    });
    dom.btnCreateRoom.addEventListener('click', () => {
      SoundFX.ensure();
      setPlayerName(dom.inputName.value.trim(), { save: true, syncServer: false, announce: false });
      connectWs(() => sendWs({ type: 'create_room', name: state.playerName, duelMode: false, liveReveal: true }));
    });
    dom.joinForm.addEventListener('submit', (e) => {
      e.preventDefault();
      SoundFX.ensure();
      const code = dom.inputRoomCode.value.trim().toUpperCase();
      if (code.length !== 4) { showToast(t('toastCodeErr'), true); dom.inputRoomCode.focus(); return; }
      setPlayerName(dom.inputName.value.trim(), { save: true, syncServer: false, announce: false });
      connectWs(() => sendWs({ type: 'join_room', code, name: state.playerName }));
    });

    // Lobby controls
    dom.btnLobbyLeave.addEventListener('click', () => sendWs({ type: 'leave_room' }));
    dom.btnCopyCode.addEventListener('click', () => { if (state.roomCode) copyText(state.roomCode, `${t('toastCopiedCode')}: ${state.roomCode}`); });
    dom.btnCopyLink.addEventListener('click', () => {
      if (!state.roomCode) return;
      const url = new URL(location.href); url.searchParams.set('room', state.roomCode);
      copyText(url.toString(), t('toastCopiedLink'));
    });
    dom.lobbyFormatPills.querySelectorAll('.pill').forEach((b) => b.addEventListener('click', () => {
      if (state.isHost) sendWs({ type: 'update_settings', duelMode: b.dataset.duel === 'true' });
    }));
    dom.lobbyRevealPills.querySelectorAll('.pill').forEach((b) => b.addEventListener('click', () => {
      if (state.isHost) sendWs({ type: 'update_settings', liveReveal: b.dataset.reveal === 'true' });
    }));
    dom.lobbyModeTabs.querySelectorAll('.mode-tab').forEach((b) => b.addEventListener('click', () => {
      if (state.isHost) sendWs({ type: 'update_settings', gameMode: b.dataset.mode });
    }));
    dom.lobbyWordCats.querySelectorAll('.cat-btn').forEach((b) => b.addEventListener('click', () => {
      if (state.isHost) sendWs({ type: 'update_settings', wordCategory: b.dataset.cat });
    }));
    let wordTimer = null;
    dom.lobbyCustomWord.addEventListener('input', () => {
      if (!state.isHost) return;
      clearTimeout(wordTimer);
      wordTimer = setTimeout(() => sendWs({ type: 'update_settings', customWord: dom.lobbyCustomWord.value.trim() }), 280);
    });
    dom.lobbyStylePicker.querySelectorAll('.style-btn').forEach((b) => b.addEventListener('click', () => {
      if (state.isHost) sendWs({ type: 'update_settings', brushStyle: b.dataset.style });
    }));
    dom.lobbyCustomFile.addEventListener('change', (e) => {
      handleCustomFileInput(e.target.files[0], 'lobby');
      e.target.value = '';
    });
    dom.btnLobbyFetchUrl.addEventListener('click', () => handleFetchUrl(dom.lobbyCustomUrl.value, 'lobby'));
    dom.lobbyCustomUrl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); handleFetchUrl(dom.lobbyCustomUrl.value, 'lobby'); }
    });
    dom.btnLobbyCustomRand.addEventListener('click', () => pickRandomClassicForCustom('lobby'));
    dom.lobbyTimers.querySelectorAll('.pill').forEach((b) => b.addEventListener('click', () => {
      if (state.isHost) sendWs({ type: 'update_settings', duration: clampDuration(b.dataset.duration) });
    }));
    if (dom.lobbyCustomDuration) {
      let durTimer = null;
      dom.lobbyCustomDuration.addEventListener('input', () => {
        if (!state.isHost) return;
        const raw = Number(dom.lobbyCustomDuration.value);
        if (!Number.isFinite(raw) || raw < MIN_DURATION || raw > MAX_DURATION) return;
        clearTimeout(durTimer);
        durTimer = setTimeout(() => sendWs({ type: 'update_settings', duration: Math.round(raw) }), 260);
      });
      dom.lobbyCustomDuration.addEventListener('change', () => {
        if (!state.isHost) return;
        const dur = clampDuration(dom.lobbyCustomDuration.value);
        dom.lobbyCustomDuration.value = String(dur);
        sendWs({ type: 'update_settings', duration: dur });
      });
    }
    if (dom.lobbyOptUndo) dom.lobbyOptUndo.addEventListener('change', () => { if (state.isHost) sendWs({ type: 'update_settings', allowUndo: dom.lobbyOptUndo.checked }); });
    if (dom.lobbyOptFill) dom.lobbyOptFill.addEventListener('change', () => { if (state.isHost) sendWs({ type: 'update_settings', allowFill: dom.lobbyOptFill.checked }); });
    if (dom.lobbyOptEraser) dom.lobbyOptEraser.addEventListener('change', () => { if (state.isHost) sendWs({ type: 'update_settings', allowEraser: dom.lobbyOptEraser.checked }); });
    if (dom.lobbyOptPro) dom.lobbyOptPro.addEventListener('change', () => { if (state.isHost) sendWs({ type: 'update_settings', allowProBrushes: dom.lobbyOptPro.checked }); });
    dom.lobbyModTiny.addEventListener('change', () => { if (state.isHost) sendWs({ type: 'update_settings', tinyBrush: dom.lobbyModTiny.checked }); });
    dom.lobbyModPoint.addEventListener('change', () => { if (state.isHost) sendWs({ type: 'update_settings', pointillism: dom.lobbyModPoint.checked }); });
    dom.btnLobbyStart.addEventListener('click', () => { if (state.isHost) { SoundFX.ensure(); sendWs({ type: 'start_game' }); } });

    // One-time iOS Safari hardware AudioContext unlock on first user touch/pointer
    const unlockOnce = () => SoundFX.unlock();
    window.addEventListener('touchstart', unlockOnce, { once: true, passive: true });
    window.addEventListener('pointerdown', unlockOnce, { once: true, passive: true });

    // Studio canvas & Eyedropper
    dom.paintCanvas.addEventListener('pointerdown', onPointerDown);
    dom.paintCanvas.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    dom.paintCanvas.addEventListener('pointerleave', () => { state.hoverPt = null; drawCursor(); });
    dom.paintCanvas.addEventListener('contextmenu', (e) => e.preventDefault());
    // Required on iOS Safari to stop page scroll, bounce, pinch-zoom & magnifier loupe while painting
    const preventCanvasTouch = (e) => { if (state.phase === 'playing') e.preventDefault(); };
    dom.paintCanvas.addEventListener('touchstart', preventCanvasTouch, { passive: false });
    dom.paintCanvas.addEventListener('touchmove', preventCanvasTouch, { passive: false });
    dom.paintCanvas.addEventListener('gesturestart', preventCanvasTouch, { passive: false });
    dom.paintCanvas.addEventListener('gesturechange', preventCanvasTouch, { passive: false });

    dom.targetCanvas.addEventListener('pointerdown', (e) => {
      if (state.phase === 'playing' && state.eyedropperActive) sampleFromCanvas(dom.targetCanvas, e);
    });
    dom.targetCanvas.addEventListener('touchstart', (e) => {
      if (state.phase === 'playing' && state.eyedropperActive) e.preventDefault();
    }, { passive: false });

    // Mobile tap-to-zoom on reference easel frame
    const refFrame = dom.referenceEasel ? dom.referenceEasel.querySelector('.frame') : null;
    if (refFrame) {
      refFrame.addEventListener('click', () => {
        if (window.innerWidth <= 760 && state.phase === 'playing' && !state.eyedropperActive) {
          dom.referenceEasel.classList.toggle('ref-expanded');
        }
      });
    }

    // Classic, Optional Pro Tools & Custom Studio controls
    if (dom.btnAddTime) dom.btnAddTime.addEventListener('click', addExtraTime);
    if (dom.btnToolDraw) dom.btnToolDraw.addEventListener('click', () => setActiveTool('draw'));
    if (dom.btnToolFill) dom.btnToolFill.addEventListener('click', () => setActiveTool('fill'));
    if (dom.btnToolEraser) dom.btnToolEraser.addEventListener('click', () => setActiveTool('eraser'));
    if (dom.btnToolUndo) dom.btnToolUndo.addEventListener('click', performUndo);
    if (dom.proBrushStyle) {
      dom.proBrushStyle.addEventListener('change', () => {
        state.activeBrushStyle = dom.proBrushStyle.value;
        if (state.gameMode === 'custom') {
          dom.gameArtist.textContent = styleLabel(state.activeBrushStyle);
          dom.targetArtist.textContent = styleLabel(state.activeBrushStyle);
          dom.activeStylePill.textContent = styleLabel(state.activeBrushStyle);
        }
        SoundFX.brushClick(2);
        drawCursor();
      });
    }
    if (dom.proShapeBtns) {
      dom.proShapeBtns.querySelectorAll('.shape-btn').forEach((b) => b.addEventListener('click', () => {
        state.activeBrushShape = b.dataset.shape;
        dom.proShapeBtns.querySelectorAll('.shape-btn').forEach((el) => el.classList.toggle('active', el === b));
        SoundFX.brushClick(2);
        drawCursor();
      }));
    }
    if (dom.proSizeSlider) {
      dom.proSizeSlider.addEventListener('input', () => {
        const val = Math.max(1, Math.min(40, Number(dom.proSizeSlider.value) || 5));
        if (state.gameMode === 'custom') {
          state.customRadius = val;
          dom.studioSizeBtns.querySelectorAll('.size-btn').forEach((el) => el.classList.toggle('active', Number(el.dataset.radius) === val));
        } else {
          state.proRadius = val;
        }
        if (dom.proSizeVal) dom.proSizeVal.textContent = `${val}px`;
        drawCursor();
      });
    }

    dom.brushControls.querySelectorAll('.brush-btn').forEach((b) => b.addEventListener('click', () => selectBrush(Number(b.dataset.brush))));
    dom.btnGrid.addEventListener('click', activateGridAssist);
    dom.btnGridCustom.addEventListener('click', activateGridAssist);
    dom.customColorPicker.addEventListener('input', () => setCustomColor(dom.customColorPicker.value));
    dom.btnEyedropper.addEventListener('click', () => toggleEyedropper());
    dom.studioSizeBtns.querySelectorAll('.size-btn').forEach((b) => b.addEventListener('click', () => {
      state.customRadius = Number(b.dataset.radius);
      dom.studioSizeBtns.querySelectorAll('.size-btn').forEach((el) => el.classList.toggle('active', el === b));
      if (dom.proSizeSlider) dom.proSizeSlider.value = String(state.customRadius);
      if (dom.proSizeVal) dom.proSizeVal.textContent = `${state.customRadius}px`;
      SoundFX.brushClick(1);
      drawCursor();
    }));
    dom.brushOpacity.addEventListener('input', () => {
      state.brushOpacity = Number(dom.brushOpacity.value) / 100;
      dom.opacityVal.textContent = `${dom.brushOpacity.value}%`;
    });

    if (dom.btnFinishEarly) {
      dom.btnFinishEarly.addEventListener('click', () => {
        if (state.mode !== 'solo' || state.phase !== 'playing' || !state.hasPaintedStroke) return;
        SoundFX.ensure();
        if (state.gameMode === 'word') finishSoloWordRound();
        else finishSoloScoredRound();
      });
    }

    dom.btnQuitGame.addEventListener('click', () => {
      state.roundSeq++;
      stopRoundTimers();
      clearGrids();
      state.phase = 'idle';
      dom.countdownOverlay.classList.add('hidden');
      if (state.mode === 'multi' && state.roomCode) sendWs({ type: 'leave_room' });
      else showView('home');
    });

    window.addEventListener('online', () => {
      if (!state.wsConnected) {
        state.reconnectAttempts = 0;
        connectWs();
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !state.wsConnected && !state.manualClose) {
        state.reconnectAttempts = 0;
        connectWs();
      }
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

    // Results buttons
    dom.btnToggleHeatmap.addEventListener('click', () => {
      state.showingHeatmap = !state.showingHeatmap;
      dom.resultPlayerImg.src = state.showingHeatmap ? state.lastHeatmapDataUrl : state.lastExportDataUrl;
      dom.btnToggleHeatmap.classList.toggle('active', state.showingHeatmap);
      dom.btnToggleHeatmap.textContent = state.showingHeatmap ? t('heatmapHide') : t('heatmapToggle');
    });
    dom.btnSoloReplay.addEventListener('click', () => {
      const now = Date.now();
      startRound({
        mode: 'solo',
        gameMode: state.gameMode,
        paintingId: state.soloConfig.paintingId,
        customImage: state.soloCustomImage,
        brushStyle: state.soloConfig.brushStyle,
        duration: state.soloConfig.duration,
        tinyBrush: state.soloConfig.tinyBrush,
        pointillism: state.soloConfig.pointillism,
        allowUndo: state.soloConfig.allowUndo,
        allowFill: state.soloConfig.allowFill,
        allowEraser: state.soloConfig.allowEraser,
        allowProBrushes: state.soloConfig.allowProBrushes,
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
        allowUndo: state.soloConfig.allowUndo,
        allowFill: state.soloConfig.allowFill,
        allowEraser: state.soloConfig.allowEraser,
        allowProBrushes: state.soloConfig.allowProBrushes,
        startsAt: now + 3000,
        endsAt: now + 3000 + state.soloConfig.duration * 1000,
      });
    });
    dom.btnSoloDownload.addEventListener('click', () => {
      const slug = state.gameMode === 'custom' && state.activeCustomImage
        ? slugify(state.activeCustomImage.label)
        : (state.activePainting ? slugify(state.activePainting.title) : 'painting');
      downloadPixelPng(state.lastExportDataUrl, `sharaart-${slug}-${slugify(state.playerName || 'artist')}.png`);
    });
    dom.btnSoloHome.addEventListener('click', () => { renderSoloGallery(); showView('home'); });

    dom.btnSwNew.addEventListener('click', () => {
      const now = Date.now();
      startRound({
        mode: 'solo',
        gameMode: 'word',
        word: pickLocalWord(state.soloConfig.wordCategory),
        duration: state.soloConfig.duration,
        tinyBrush: state.soloConfig.tinyBrush,
        pointillism: state.soloConfig.pointillism,
        allowUndo: state.soloConfig.allowUndo,
        allowFill: state.soloConfig.allowFill,
        allowEraser: state.soloConfig.allowEraser,
        allowProBrushes: state.soloConfig.allowProBrushes,
        startsAt: now + 3000,
        endsAt: now + 3000 + state.soloConfig.duration * 1000,
      });
    });
    dom.btnSwDownload.addEventListener('click', () => {
      downloadPixelPng(state.lastExportDataUrl, `sharaart-word-${slugify(state.activeWord ? state.activeWord.en : 'word')}.png`);
    });
    dom.btnSwHome.addEventListener('click', () => { renderSoloGallery(); showView('home'); });

    dom.btnMultiLobby.addEventListener('click', () => { if (state.isHost) sendWs({ type: 'return_lobby' }); });
    dom.btnMultiLeave.addEventListener('click', () => sendWs({ type: 'leave_room' }));
    window.addEventListener('keydown', onKeyDown);
  }

  function init() {
    wireEvents();
    applyLanguage(state.lang);
    dom.inputName.value = state.playerName;
    applyThemeForName(state.playerName, false);
    const params = new URLSearchParams(location.search);
    const invite = params.get('room');
    if (invite) {
      const clean = invite.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
      if (clean.length === 4) { dom.inputRoomCode.value = clean; showToast(`${t('toastInviteLoaded')} (${clean})`); }
    }
    if (!state.playerName) openNameModal();
    connectWs();
  }

  init();
})();

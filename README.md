# SharaArt — شەڕە ئاڕت (v5)

A lightweight, fast, playful multiplayer and single-player speed-painting studio built with vanilla HTML5/CSS3/JS (`200×200` 2D `<canvas>` pixel buffers scaled crisply with `image-rendering: pixelated`) and a hardened, stateless in-memory Node.js + `ws` server.

## Features

- **60 Real Museum Paintings (`200×200`, 4–6 Perceptual Colors):** Actual public-domain masterpieces from Wikimedia Commons — including **30 new easier classics** (`30`–`59`, `★`) — filtered with **CIELAB bilateral edge-preserving smoothing**, **saliency- & chroma-weighted K-Means++ quantization**, and **edge-protected `4×4` Bayer micro-shading** (`public/paintings/00.png`–`59.png`), with gallery **search** and **difficulty filtering (`★`–`★★★`)**.
- **Custom Timers (`15–3600s`) & Live `+30s` Extension:** Choose preset pills (`45s`, `60s`, `90s`, `180s`, `300s`, `600s`) or type any custom duration before starting. During a round, Solo players and Multiplayer hosts can click **`+30s`** right on the clock HUD to extend time live (broadcast to all players).
- **Optional Pre-Game Drawing Tools (`Undo`, `Fill`, `Eraser`, `Pro Brushes`):** Classic Copy & Word modes stay strict (`NO UNDO • NO FILL • NO ERASER`) by default, or enable any combination before starting:
  - **↩️ Undo (`Ctrl+Z`)** — bounded 20-step history stack
  - **🪣 Fill (`F`)** — iterative scanline flood-fill bucket
  - **🧽 Eraser (`X`)** — shape-aware pixel eraser
  - **🎨 Pro Brushes (`S` to cycle shapes)** — 5 brush shapes (`●` Round, `■` Square, `◆` Pointy, `╱` Flat, `★` Star), continuous `1–40px` size slider, and 9 styles: **Classic Pixel**, **Pointy Ink**, **Spray Can**, **Marker**, **Oil Paint**, **Watercolor**, **Acrylic**, **Chalk**, and **Scatter Dabs**
- **1v1 Duels — Live Peek OR Blind Mode:** Host picks **1v1 Duel** (2-player cap) or **Party** (up to 8), and chooses **👀 Live Peek** (watch opponents paint live!) or **🙈 Blind** (keep canvases hidden until final reveal).
- **Custom Image Studio Duel:** Upload any photo from your device (`<= 12 MB`), paste an internet image URL (proxied through a hardened, rate-limited SSRF-safe `/api/fetch-image` endpoint), or click **Random Classic**! Unlocks a **full color picker**, **eyedropper (`I`)**, **8 auto-extracted dominant colors (`1`–`8`)**, **size presets (`2–32px`) + `1–40px` slider**, **opacity slider**, all **5 brush shapes**, and all **10 style options** (including `Random`).
- **v5 Perceptual Similarity Grader & Smart Word Critique:** Grades artworks out of **100** using **auto global shift alignment** (up to `±16px`), **Color** (neighborhood-tolerant CIELAB ΔE), **Layout** (multi-scale `5×5`/`10×10`/`20×20` pyramid), **Structure** (`40×40` patch SSIM + 512-dim HOG orientation cosine similarity), **Palette** (soft trilinear `4×4×4` histogram + contrast range), and **Subject** (saliency-weighted focal accuracy), plus the **🔍 Accuracy Heatmap** toggle on Solo results! Word mode scores drawings with 4 smart critique bars: **Form**, **Linework**, **Prompt Fit**, and **Composition** (with fair monochrome sketch credit).
- **Draw the Word (`154` Bilingual Prompts):** Fun prompts across 7 categories (**Animals**, **Food**, **Objects**, **Nature**, **Fantasy**, **Culture**, **Funny**) — from *Duck / مراوی* and *Erbil Citadel / قەڵای هەولێر* to *Flying Pig / بەرازی باڵدار* and *Pizza Monster / دێوی پیتزا* — plus host custom words and **1–5★** multiplayer star voting!
- **Full Kurdish (Sorani) + RTL & Secret Theme Celebration:** Instant `EN` / `کوردی` toggle (`Fredoka` + `Nunito` / `Vazirmatn` with seamless cursive joining), plus a hidden royal-purple theme with a particle confetti & radial wave celebration when unlocked.
- **Mobile Phone Support (iOS Safari & Chrome):** Touch-native canvas drawing with scroll/zoom/loupe lock, multi-touch palm guard, tap-to-zoom reference preview, safe-area inset layout, `>= 16px` mobile inputs (no iOS auto-zoom), and iOS Safari audio unlock + Blob PNG downloads.
- **Crisp `600×600` PNG Downloads** + **WebSocket Auto-Reconnect** with exponential backoff.

## Controls

| Key | Action |
| --- | --- |
| `1`–`9`, `0` | Switch palette color (Copy & Word modes) / `1`–`8` extracted colors (Custom Studio) |
| `Q` / `W` / `E` or `[` / `]` | Brush sizes (3 sizes in Classic; continuous ±2px with Pro Brushes / Custom Studio) |
| `G` | Grid overlay assist (cooldown in Copy/Word; free toggle in Custom Studio) |
| `I` | Eyedropper (Custom Studio mode) |
| `B` / `F` / `X` | Switch tool: Draw / Fill / Eraser (when enabled before round) |
| `Ctrl+Z` | Undo last stroke (when Undo is enabled before round) |
| `S` | Cycle brush shape (`●`, `■`, `◆`, `╱`, `★`) when Pro Brushes / Custom Studio is active |
| `Esc` | Close artist name dialog (when name is already set) |

Classic **Copy** & **Word** modes default to strict rules (`NO UNDO • NO FILL • NO ERASER`) unless optional tools are enabled before starting.

## Run Locally

Requires **Node.js `>=18.0.0`**.

```bash
npm install
npm run check
npm start
```

Open `http://localhost:3000`. Health endpoint: `GET /health`.

## Production Hosting on Hostinger VPS (Zero Risk to Existing Apps)

SharaArt runs in its own isolated folder on `127.0.0.1:3050` with **in-memory gzip + ETag caching**, **security headers (CSP, X-Frame-Options, nosniff, Referrer-Policy)**, and **per-IP rate limiting**.

### Option A: Hostinger Docker Manager (`docker-compose.yml`)
[`docker-compose.yml`](docker-compose.yml) uses the prebuilt official `node:22-alpine` image (no `build:` section), pulls `you98by/SharaArt` `main`, enforces a `192 MB` memory limit, and binds **only to `127.0.0.1:3050`** (override with `SHARAART_PORT` if `3050` is busy) so existing `*.astang.krd` services stay untouched.

A standard [`Dockerfile`](Dockerfile) and [`.dockerignore`](.dockerignore) are also included if you prefer building a container image manually.

### Option B: Direct Node.js + PM2
```bash
# 1. Confirm port 3050 is free (pick another free port if needed)
ss -tulpn | grep LISTEN

# 2. Clone into an isolated directory
git clone https://github.com/you98by/SharaArt.git /var/www/shara-art
cd /var/www/shara-art
npm ci --omit=dev

# 3. Start bound to localhost under PM2 (max 150 MB RAM restart guard)
pm2 start ecosystem.config.cjs
pm2 save

# 4. Verify locally on the VPS
curl -s http://127.0.0.1:3050/health
```

### Routing via Nginx + Cloudflare (`sharaart.mziri.me`)
- **Cloudflare DNS (`mziri.me`):** Add an `A` record for `sharaart` pointing to your VPS IPv4 address (WebSockets work with Cloudflare Proxied enabled; `server.js` honors `CF-Connecting-IP` when `TRUST_PROXY=1`).
- **Standalone Nginx config:** Copy [`deploy/nginx-sharaart.mziri.me.conf`](deploy/nginx-sharaart.mziri.me.conf) (or generic [`deploy/nginx-subdomain.conf`](deploy/nginx-subdomain.conf)) to `/etc/nginx/sites-available/sharaart.mziri.me.conf`, symlink into `/etc/nginx/sites-enabled/`, then run:
  ```bash
  sudo nginx -t && sudo systemctl reload nginx
  sudo certbot --nginx -d sharaart.mziri.me
  ```
- **Subpath on existing domain** (`yourdomain.com/sharaart/`): paste the two `location` blocks from [`deploy/nginx-subpath.conf`](deploy/nginx-subpath.conf) inside your existing `server { ... }` block, then run `sudo nginx -t && sudo systemctl reload nginx`.
- **Alternative to PM2:** [`deploy/shara-art.service`](deploy/shara-art.service) is provided for systemd.

### Updating Later

```bash
cd /var/www/shara-art
git pull origin main
npm ci --omit=dev
pm2 reload shara-art
```

See [`.env.example`](.env.example) for optional environment variables (`HOST`, `PORT`, `TRUST_PROXY`, `RATE_LIMIT_FETCH_PER_MIN`, `RATE_LIMIT_ROOMS_PER_MIN`, `MAX_WS_PER_IP`).

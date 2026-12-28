# SharaArt — شەڕە ئاڕت (v4)

A lightweight, fast, playful multiplayer and single-player speed-painting studio built with vanilla HTML5/CSS3/JS (`200×200` 2D `<canvas>` pixel buffers scaled crisply with `image-rendering: pixelated`) and a hardened, stateless in-memory Node.js + `ws` server.

## Features

- **30 Real Museum Paintings (`200×200`, 5–6 Perceptual Colors):** Actual public-domain masterpieces from Wikimedia Commons filtered with **CIELAB bilateral edge-preserving smoothing**, **saliency- & chroma-weighted K-Means++ quantization**, and **edge-protected `4×4` Bayer micro-shading** (`public/paintings/00.png`–`29.png`), with gallery **search** and **difficulty filtering (`★`–`★★★`)**.
- **1v1 Duels — Live Peek OR Blind Mode:** Host picks **1v1 Duel** (2-player cap) or **Party** (up to 8), and chooses **👀 Live Peek** (watch opponents paint live!) or **🙈 Blind** (keep canvases hidden until final reveal).
- **Custom Image Studio Duel:** Upload any photo from your device (`<= 12 MB`), paste an internet image URL (proxied through a hardened, rate-limited SSRF-safe `/api/fetch-image` endpoint), or click **Random Classic**! Unlocks a **full color picker**, **eyedropper (`I`)**, **8 auto-extracted dominant colors (`1`–`8`)**, **6 brush sizes (`2–32px`, `[` / `]`)**, **opacity slider**, and **procedural brush-texture styles**:
  - **Oil Paint (`oil`)** — cohesive directional impasto ridges + wet-on-wet pigment blending
  - **Watercolor (`watercolor`)** — smooth stroke-masked translucent wet wash + edge pooling rings
  - **Acrylic (`acrylic`)** — bold opaque strokes with canvas-weave tooth
  - **Chalk (`chalk`)** — dry-media pastel grain locked to paper coordinates
  - **Random (`random`)** — picks a surprise style for both competitors
- **Upgraded 4-Metric Perceptual Grader + Accuracy Heatmap:** Grades every painting out of **100** in real time (~2–3ms) using **Color** (Redmean perceptual distance), **Layout** (`20×20` block match), **Structure** (`40×40` patch SSIM + Gaussian-smoothed Sobel edges), and **Palette** (soft trilinear `4×4×4` histogram intersection — no hard bin cliffs!). Toggle the **🔍 Accuracy Heatmap** on Solo results, finish solo rounds early when done, and celebrate winners with the Crown Banner & margin in Multiplayer!
- **Draw the Word (`154` Bilingual Prompts):** Fun prompts across 7 categories (**Animals**, **Food**, **Objects**, **Nature**, **Fantasy**, **Culture**, **Funny**) — from *Duck / مراوی* and *Erbil Citadel / قەڵای هەولێر* to *Flying Pig / بەرازی باڵدار* and *Pizza Monster / دێوی پیتزا* — plus host custom words and **1–5★** multiplayer star voting!
- **Full Kurdish (Sorani) + RTL & Secret NMA Purple Theme:** Instant `EN` / `کوردی` toggle (`Fredoka` + `Nunito` / `Vazirmatn` with seamless cursive joining). Entering `NMA`, `nma`, `Nma`, or `نما` unlocks the royal purple studio theme!
- **Crisp `600×600` PNG Downloads** + **WebSocket Auto-Reconnect** with exponential backoff.

## Controls

| Key | Action |
| --- | --- |
| `1`–`9`, `0` | Switch palette color (Copy & Word modes) / `1`–`8` extracted colors (Custom Studio) |
| `Q` / `W` / `E` or `[` / `]` | Brush sizes (3 sizes in Copy/Word; 6 sizes in Custom Studio) |
| `G` | Grid overlay assist (cooldown in Copy/Word; free toggle in Custom Studio) |
| `I` | Eyedropper (Custom Studio mode) |
| `Esc` | Close artist name dialog (when name is already set) |

Classic **Copy** & **Word** modes keep strict rules (`NO UNDO • NO FILL • NO ERASER`).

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

# SharaArt — شەڕە ئاڕت (v3)

A lightweight, fast, playful multiplayer and single-player speed-painting studio built with vanilla HTML5/CSS3/JS (`160×160` 2D `<canvas>` pixel buffers scaled crisply with `image-rendering: pixelated`) and a stateless in-memory Node.js + `ws` server.

## Features

- **30 Real Museum Paintings (Filtered to 5–6 Colors):** Actual public-domain masterpieces from Wikimedia Commons filtered with painterly median simplification + MAXCOVERAGE quantization (`public/paintings/00.png`–`29.png`), including *The Starry Night*, *Mona Lisa*, *The Scream*, *Girl with a Pearl Earring*, *The Great Wave*, *Sunflowers*, *The Kiss*, *Composition II*, *Impression, Sunrise*, *Water Lilies & Bridge*, *The Birth of Venus*, *American Gothic*, *Wanderer above Fog*, *La Grande Jatte*, *Café Terrace at Night*, *Creation of Adam*, *Bedroom in Arles*, *The Swing*, *Liberty Leading the People*, *The Fighting Temeraire*, *Van Gogh Self-Portrait*, *The Milkmaid*, *The Night Watch*, *The Last Supper*, *The School of Athens*, *The Sleeping Gypsy*, *Whistler's Mother*, *The Card Players*, *The Gleaners*, and *Red Fuji*.
- **1v1 Duels — Live Peek OR Blind Mode:** Host picks **1v1 Duel** (2-player cap) or **Party** (up to 8), and chooses **👀 Live Peek** (see your opponent's canvas update live while painting!) or **🙈 Blind** (keep canvases hidden until the final reveal).
- **Custom Image Studio Duel:** Upload any photo from your device, paste an internet image URL (proxied through an SSRF-safe `/api/fetch-image` endpoint), or click **Random Classic**! Unlocks a **full color picker**, **eyedropper (`I`)**, **8 auto-extracted image colors**, **6 brush sizes (`2–26px`)**, **opacity slider**, and **procedural brush-texture styles**:
  - **Oil Paint (`oil`)** — directional impasto ridges + wet-on-wet pigment blending
  - **Watercolor (`watercolor`)** — translucent paper-tooth washes + pooling rims
  - **Acrylic (`acrylic`)** — bold opaque strokes with bristled edges
  - **Chalk (`chalk`)** — dry-media pastel grain tied to the canvas paper tooth
  - **Random (`random`)** — picks a surprise style for both competitors
- **Upgraded 4-Metric Perceptual Grader + Accuracy Heatmap:** Grades every painting out of **100** using **Color** (Redmean perceptual distance), **Layout** (`20×20` block match), **Structure** (`40×40` patch SSIM + Sobel edge similarity), and **Palette** (`64`-bin histogram intersection). Toggle the **🔍 Accuracy Heatmap** on Solo results, and see the Winner Crown Banner + score margin in Multiplayer!
- **Draw the Word (`154` Bilingual Prompts):** Expanded fun prompts across 7 categories (**Animals**, **Food**, **Objects**, **Nature**, **Fantasy**, **Culture**, **Funny**) — from *Duck / مراوی* and *Erbil Citadel / قەڵای هەولێر* to *Flying Pig / بەرازی باڵدار* and *Pizza Monster / دێوی پیتزا* — plus host custom words and **1–5★** multiplayer star voting!
- **Full Kurdish (Sorani) + RTL & Secret NMA Purple Theme:** Instant `EN` / `کوردی` toggle (`Fredoka` + `Nunito` / `Vazirmatn` with seamless cursive letter joining). Entering `NMA`, `nma`, `Nma`, or `نما` unlocks the royal purple studio theme!
- **Crisp `480×480` PNG Downloads:** Download your own or any competitor's finished artwork from Results.

## Controls

| Key | Action |
| --- | --- |
| `1`–`9`, `0` | Switch palette color (Copy & Word modes) |
| `Q` / `W` / `E` or `[` / `]` | Brush sizes |
| `G` | Grid overlay assist (cooldown in Copy/Word; free toggle in Custom Studio) |
| `I` | Eyedropper (Custom Studio mode) |

Classic **Copy** & **Word** modes keep strict rules (`NO UNDO • NO FILL • NO ERASER`).

## Run Locally

Requires **Node.js `>=18.0.0`**.

```bash
npm install
npm start
```

Open `http://localhost:3000`. Health endpoint: `GET /health`.

## Safe Hostinger VPS Deployment

```bash
# 1. Pick a free internal port (e.g. 3050)
ss -tulpn | grep LISTEN

# 2. Clone (or pull update) into an isolated directory
git clone https://github.com/you98by/sloppy-forgeries.git /var/www/shara-art
cd /var/www/shara-art
npm ci --omit=dev

# 3. Run bound to localhost only under PM2
HOST=127.0.0.1 PORT=3050 pm2 start server.js --name shara-art --max-memory-restart 128M
pm2 save
```

Always validate Nginx configs with `sudo nginx -t` before `sudo systemctl reload nginx`.

# Sloppy Forgeries

A lightweight, fast, browser-based multiplayer and single-player speed-painting game inspired by *Sloppy Forgeries*. Built with vanilla HTML5/CSS3/JS (`160×160` 2D `<canvas>` buffers scaled crisply with `image-rendering: pixelated`) and a stateless in-memory Node.js + `ws` server.

## Features

- **Low-Resource Architecture:** Zero heavy frontend frameworks, zero external image/audio assets, and a single backend dependency (`ws`).
- **Real-Time Scoring:** Fast pixel-by-pixel RGB Euclidean distance comparison against cached `ImageData` every `200ms` and on pointer-up.
- **10 Built-In Procedural Masterpieces** (5–6 exact fixed colors each):
  1. *The Starry Swirl* (After Van Gogh)
  2. *The Shouting Bridge* (After Munch)
  3. *The Enigmatic Smile* (After Da Vinci)
  4. *Pearl & Turban* (After Vermeer)
  5. *The Great Pixel Wave* (After Hokusai)
  6. *Composition in Primary* (After Mondrian)
  7. *Midnight Sunflowers* (After Van Gogh)
  8. *Floating Bowler* (After Magritte)
  9. *Melting Clocks Desert* (After Dalí)
  10. *Pop Soup Can* (After Warhol)
- **Single Player:** Choose any masterpiece and timer (`60s`, `90s`, or `180s`), with personal best scores saved in `localStorage`.
- **Online Multiplayer (Private Lobbies):** Create a room for a 4-letter code, invite up to 8 artists (`?room=XXXX` links supported), paint simultaneously with live 1-second score broadcasts, and view a side-by-side ranked results gallery with final canvas snapshots.
- **Optional Modifiers:** **Tiny Brush Only** and **Pointillism** (dots only, no dragging).
- **Procedural Audio:** Zero-asset Web Audio API SFX (color/brush clicks, grid chime, 3-2-1 countdown, last-10-second ticking, time's-up chord, new-best fanfare).

## Controls & Rules

| Key | Action |
| --- | --- |
| `1`–`6` | Switch fixed palette color |
| `Q` / `W` / `E` or `[` / `]` | Switch brush size (`Medium`, `Big`, `Too Big`) |
| `G` | Toggle faint grid overlay assist (`4s` active, `10s` cooldown) |

**Strict Limitations:** No Undo (`Ctrl+Z`/`Cmd+Z` is blocked), No Fill, No Eraser.

## Run Locally

Requires **Node.js `>=18.0.0`**.

```bash
npm install
npm start
```

Open `http://localhost:3000`. Configure the listening address or port with environment variables:

```bash
HOST=127.0.0.1 PORT=3005 npm start
```

Health endpoint: `GET /health` returns JSON `{ ok, rooms, players, uptime }`.

## Safe Hostinger VPS Deployment

Deploy alongside existing services without touching or colliding with them:

```bash
# 1. Check currently used ports and pick a free internal port (e.g. 3050)
ss -tulpn | grep LISTEN

# 2. Clone into an isolated directory and install production deps
git clone https://github.com/you98by/sloppy-forgeries.git /var/www/sloppy-forgeries
cd /var/www/sloppy-forgeries
npm ci --omit=dev

# 3. Run bound to localhost only under its own PM2 process
HOST=127.0.0.1 PORT=3050 pm2 start server.js --name sloppy-forgeries --max-memory-restart 128M
pm2 save
curl http://127.0.0.1:3050/health
```

### Nginx Reverse Proxy

**Option A — Dedicated subdomain** (`/etc/nginx/sites-available/sloppy-forgeries`):

```nginx
server {
    listen 80;
    server_name forgeries.yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:3050;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_read_timeout 120s;
    }
}
```

Enable, validate before reloading, and add HTTPS:

```bash
sudo ln -s /etc/nginx/sites-available/sloppy-forgeries /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d forgeries.yourdomain.com
```

**Option B — Subpath (`/forgeries/`)** inside an existing server block (the app uses relative asset paths and matches `/ws` suffixes):

```nginx
location /forgeries/ {
    proxy_pass http://127.0.0.1:3050/;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header Host $host;
    proxy_read_timeout 120s;
}
```

Always run `sudo nginx -t` before `sudo systemctl reload nginx` so existing sites stay untouched if there is a typo.

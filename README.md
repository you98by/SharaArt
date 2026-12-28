# SharaArt — شەڕە ئاڕت

A lightweight, fast, playful multiplayer and single-player speed-painting and **Draw the Word** game. Built with vanilla HTML5/CSS3/JS (`160×160` 2D `<canvas>` pixel buffers scaled crisply with `image-rendering: pixelated`) and a minimal stateless in-memory Node.js + `ws` server.

## Features

- **Bilingual English & Kurdish (Sorani / کوردی):** Full RTL support with playful `Fredoka` + `Nunito` fonts for English and `Vazirmatn` for Kurdish. Switch anytime from any screen.
- **Two Exciting Game Modes:**
  - **Masterpiece Copy (Forgery):** Recreate **16 realistic, painterly procedural classics** (5–6 exact colors each) with live pixel-by-pixel RGB Euclidean accuracy scoring:
    1. *The Starry Night* / شەوی ئەستێرەدار (Van Gogh)
    2. *The Scream* / هاوار (Munch)
    3. *Mona Lisa* / مۆنا لیزا (Da Vinci)
    4. *Girl with a Pearl Earring* / کچەکەی گوارە مرواری (Vermeer)
    5. *The Great Wave* / شەپۆلی گەورەی کاناگاوا (Hokusai)
    6. *Composition in Primary* / پێکهاتەی ڕەنگە سەرەکییەکان (Mondrian)
    7. *Sunflowers* / گوڵەبەڕۆژەکان (Van Gogh)
    8. *The Son of Man* / کوڕی مرۆڤ (Magritte)
    9. *The Persistence of Memory* / بەردەوامیی یادەوەری (Dalí)
    10. *Campbell's Soup Can* / قوتووی شۆربا (Warhol)
    11. *The Kiss* / ماچەکە (Klimt)
    12. *American Gothic* / گۆتیکی ئەمریکی (Grant Wood)
    13. *Impression, Sunrise* / تێڕوانین، خۆرهەڵاتن (Monet)
    14. *Nighthawks* / باڵندەکانی شەو (Hopper)
    15. *Water Lilies & Bridge* / گوڵەنیلوفەر و پردەکە (Monet)
    16. *The Birth of Venus* / لەدایکبوونی ڤینوس (Botticelli)
  - **Draw the Word (وێنەکێشانی وشە):** Everyone gets the same bilingual prompt from **64 words** (Animals, Food, Objects, Nature — including Duck/مراوی, Pomegranate/هەنار, Kebab/کەباب, Dragon/ئەژدیها) or a host custom word, draws using **10 bright colors**, then rates every other artist with **1–5 stars** (1 star = 10 pts) to crown the winner!
- **Artist Names & Welcome Modal:** Choose or randomize your name right away, or click your name pill in the header to rename anytime (synced live in lobbies).
- **Secret NMA Purple Theme:** Joining or entering the name `NMA`, `nma`, `Nma`, or `نما` unlocks a royal purple studio theme across the entire UI!
- **Download Artwork as PNG:** Crisp `480×480` nearest-neighbor upscaled PNG downloads in Solo and on **every** player's card in Multiplayer results.
- **Modifiers & Audio:** Toggleable **Tiny Brush Only** and **Pointillism** (dots only, no dragging), `45s / 60s / 90s / 180s` timers, `G` Grid Assist with cooldown, and zero-asset Web Audio API SFX.

## Controls & Rules

| Key | Action |
| --- | --- |
| `1`–`9`, `0` | Switch palette color (`1–6` in Copy mode, `1–9, 0` in Word mode) |
| `Q` / `W` / `E` or `[` / `]` | Switch brush size (`Medium`, `Big`, `Too Big`) |
| `G` | Toggle faint grid overlay assist (`4s` active, `10s` cooldown) |

**Strict Limitations:** No Undo (`Ctrl+Z`/`Cmd+Z` is blocked), No Fill, No Eraser.

## Run Locally

Requires **Node.js `>=18.0.0`**.

```bash
npm install
npm start
```

Open `http://localhost:3000`. Configure the listening address/port with `HOST` and `PORT` env vars. Health endpoint: `GET /health`.

## Safe Hostinger VPS Deployment

```bash
# 1. Pick an unused internal port (e.g. 3050)
ss -tulpn | grep LISTEN

# 2. Clone into an isolated directory and install production deps
git clone https://github.com/you98by/sloppy-forgeries.git /var/www/shara-art
cd /var/www/shara-art
npm ci --omit=dev

# 3. Start bound to localhost only via PM2
HOST=127.0.0.1 PORT=3050 pm2 start server.js --name shara-art --max-memory-restart 128M
pm2 save
curl http://127.0.0.1:3050/health
```

If updating an existing clone:

```bash
cd /var/www/shara-art && git pull && npm ci --omit=dev && pm2 restart shara-art
```

### Nginx Reverse Proxy

Use a separate site file for a subdomain (recommended) or a `/sharaart/` subpath block (relative asset paths + `/ws` suffix handling work out of the box), and always run `sudo nginx -t` before `sudo systemctl reload nginx`.

```nginx
server {
    listen 80;
    server_name sharaart.yourdomain.com;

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

# CampShare · 户外拼房

A mobile-first bilingual (EN / 中文) web app for **Climbing & Ski Airbnb Sharing** — with **🧗 Climbing** and **⛷️ Ski & Board** tabs in the same site.

## Live Links & QR Code

- **Short URL**: https://tinyurl.com/wecamp-go
- **Cloudflare Workers URL**: https://campshare.wecamp.workers.dev
- **GitHub Repo**: https://github.com/cheeseki/campshare

![CampShare QR Code](./public/qr-wecamp-go.png)

## Features

- **Dual Sport Tabs**: Climbing (22 crags + aliases) and Ski & Board (16 resorts + aliases), with automatic community location suggestions for custom places.
- **Privacy-First Landing Page**: Enter a passcode to check your own entry & matches, create a new Host ("Have Room") / Seeker ("Need Room") post, or browse all active posts split into Rooms Open & Looking for Room lists (filterable by location, date, and keyword).
- **Smart Auto-Matching**: Matches by sport, canonical location/aliases, overlapping dates, spots, budget, room setup, and vibe tags; skips expired check-out dates automatically.

## Run Locally (macOS — Zero Dependencies)

```bash
ruby server.rb
```

Open `http://localhost:3000` on your Mac (or `http://<your-mac-ip>:3000` on your phone on the same Wi-Fi).

## Deployment (GitHub + Cloudflare Workers & D1)

Connected to Cloudflare Workers Builds with D1 database binding `DB` (`campshare-db`) configured in `wrangler.jsonc`. Every push to `main` automatically deploys to production.

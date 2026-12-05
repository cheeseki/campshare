# CampShare · 户外拼房

A mobile-first bilingual (EN / 中文) web app for **Climbing & Ski Airbnb Sharing** — with **🧗 Climbing** and **⛷️ Ski & Board** tabs in the same site.

## Features

- **Dual Sport Tabs**: Climbing (22 crags + aliases) and Ski & Board (16 resorts + aliases), with automatic community location suggestions for custom places.
- **Privacy-First Landing Page**: Enter a passcode to check your own entry & matches, or create a new Host ("Have Room") / Seeker ("Need Room") post.
- **Smart Auto-Matching**: Matches by sport, canonical location/aliases, overlapping dates, spots, budget, room setup, and vibe tags; displays free-text contact info with one-tap copy.

## Run Locally (macOS — Zero Dependencies)

```bash
ruby server.rb
```

Open `http://localhost:3000` on your Mac (or `http://<your-mac-ip>:3000` on your phone on the same Wi-Fi).

## Deploy Free via GitHub + Cloudflare Workers & D1 (Auto-Deploy)

1. Push this repo to GitHub.
2. In Cloudflare Dashboard -> **Workers & Pages** -> **Create** -> **Import a repository**, select this GitHub repo and deploy (every future `git push` auto-deploys!).
3. In the Worker's **Settings -> Bindings -> Add**, create/attach a **D1 Database** with variable name **`DB`**.
4. Visit your live `https://<worker-name>.<subdomain>.workers.dev` URL — the database table and demo listings initialize automatically on the first visit!

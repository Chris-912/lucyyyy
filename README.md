# Lucy — Turning-page gift book

A full-screen **page-turn** storybook for Lucy: heart → song & lyrics → **memory wall** → apology → promises → rock-paper-scissors (secret scrapbook) → universe → **treasure chest of love coupons** → summary & *The End*.

## Quick start

```bash
npm install
npm start
```

Open **http://localhost:3000**

## Add music

| File | Purpose |
|------|---------|
| `audio/page2.mp3` | Page 2 dedicated song |
| `audio/page2.lrc` | Synced lyrics `[mm:ss.xx]Line` |
| `audio/random/*.mp3` | Random tracks on other pages |

List random files in **`audio/manifest.json`**. See **`audio/README.md`**.

## Edit your words

**`js/config.js`** — apology, promises, treasure intro, and **love coupons** (page 9).

## Photos

`images/photo01.jpg` … `photo19.jpg` — replace anytime.

## Deploy on Render

1. Push to GitHub  
2. New **Web Service** → connect repo  
3. Build: `npm install` · Start: `npm start`  

No payment APIs — static site + simple Node static server.

## Pages

| # | Content |
|---|---------|
| 1 | Heart → flip to start |
| 2 | Song + cascading lyrics |
| 3 | **Memory wall** — hero photo, masonry grid, tap to enlarge |
| 4 | Apology |
| 5 | Promises |
| 6 | Rock paper scissors → secret page |
| 7 | **Secret cork-board** scrapbook |
| 8 | Our universe (stars + orbiting photos) |
| 9 | **Treasure chest** — flip love coupons |
| 10 | Summary + The End |

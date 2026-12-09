# Daily Gate: Circuit Defusal (Reddit’s Game of the Day)

A zero-dependency, UTC-seeded **5×5 daily circuit-defusal puzzle** built for **Reddit Devvit Web Interactive Posts** (`devvit.json` + `webroot/`) and playable live on GitHub Pages.

- **Play Live:** https://eyeoverthink.github.io/reddit-daily-gate/
- **How to Play:**
  1. Every UTC day (`YYYY-MM-DD`) generates the exact same 5×5 circuit puzzle for all players, guaranteed solvable in **Par (5–7) moves**.
  2. Tap any tile to flip it and its 4 orthogonal neighbors (`ERR` ↔ `OK`).
  3. Clear all red `ERR` nodes in as few moves as possible, use the **GF(2) Hint** (follows a known solution; par is an upper bound, not a proven optimum) if stuck, and click **Copy Reddit Share Grid** to post your spoiler-free emoji grid + `SHA-256` run proof in the subreddit comments.

## Local Test

```bash
npm test
```

## Deploy Privately to Reddit Devvit (Hackathon Playtest — Do NOT Submit for Public App Review)

```bash
npx devvit login
npx devvit upload
npx devvit playtest r/<your-test-subreddit>
```

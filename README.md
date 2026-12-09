# Daily Word Game

A daily word-guessing game inspired by Wordle, with 4, 5 and 6-letter modes, player accounts and saved stats.

**Play it:** https://wordle-8500e.web.app

- Six tries to guess the day's word, with colour-coded feedback (correct letter and place, right letter in the wrong place, not in the word) that handles repeated letters correctly
- On-screen keyboard that tracks which letters you've used, plus physical keyboard support
- Everyone gets the same word each day for each length, based on the player's local date
- Optional account: sign up to keep games played, wins, win rate and streaks across devices

## How it's built

| Part | Stack | Hosted on |
|---|---|---|
| Game (this folder) | React 19, Vite, React Router | Firebase Hosting |
| Backend ([`wordle-backend/`](wordle-backend)) | Payload CMS 3 on Next.js 15, TypeScript | Google Cloud Run (Docker) |
| Database | MongoDB | MongoDB Atlas |

Firebase Hosting serves the game and forwards every `/api/**` request to the Cloud Run backend (see `firebase.json`), so the game and its API share one domain and need no CORS setup.

Logging in returns a token that the game keeps in `localStorage` and sends as an `Authorization: JWT …` header (`src/lib/auth.js`). A cookie won't work here: Firebase Hosting removes every cookie except `__session` before forwarding a request to Cloud Run.

Each player can only read and change their own account and stats; only the admin account can open the Payload admin panel. See [`wordle-backend/README.md`](wordle-backend/README.md).

## Run it locally

You need Node.js 20+ and pnpm.

1. Start the backend (see [`wordle-backend/README.md`](wordle-backend/README.md)) on port 3000.
2. In this folder:

   ```bash
   pnpm install
   pnpm dev
   ```

   The game opens at http://localhost:3001. Vite forwards `/api` to the backend on port 3000.

The game works without the backend too: you can play, but logging in and stats won't.

## Deploy

**Game:**

```bash
pnpm build
firebase deploy --only hosting
```

**Backend:** see [Deploy](wordle-backend/README.md#deploy) in the backend README.

## Project layout

```
src/
  components/   Game, board, keyboard, login and stats screens; word lists
  lib/          Guess scoring (evaluate.js), daily-word encoding, auth and stats API calls
wordle-backend/ Payload CMS backend (users, stats, access rules)
firebase.json   Hosting config and the /api rewrite to Cloud Run
```

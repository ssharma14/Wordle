# Wordle backend

The API behind the [Wordle game](../README.md): player accounts and game stats, built with Payload CMS 3 on Next.js 15, with MongoDB.

## What it does

- **Users** (`src/collections/Users.ts`): anyone can sign up from the game. A player can read and update only their own account; deleting accounts is admin-only.
- **Stats** (`src/collections/Stats.ts`): one document per player with games played, wins, current and best streak, and how many guesses each win took. Players can read and change only their own stats, and can't create stats for anyone else.
- **Admin panel** at `/admin`: open only to the account whose email matches `ADMIN_EMAIL`. That account can see and manage all players.

The access rules live in `src/access.ts` and are covered by tests in `tests/int/access.int.spec.ts`.

The game authenticates with an `Authorization: JWT <token>` header rather than a cookie, because Firebase Hosting strips cookies before forwarding requests to Cloud Run.

## Environment variables

Copy `.env.example` to `.env` for local development.

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | MongoDB connection string |
| `PAYLOAD_SECRET` | Signs login tokens. Use a long random value; the server won't start without it |
| `ADMIN_EMAIL` | The only account allowed into `/admin` |
| `CSRF_ORIGINS`, `CORS_ORIGINS` | Comma-separated sites allowed to use cookie logins: the game's domain(s) and the backend's own URL (for `/admin`) |

## Run it locally

You need Node.js 20+, pnpm and a MongoDB database (for example `docker run -d -p 27017:27017 mongo:7`).

```bash
cp .env.example .env   # then fill in the values
pnpm install
pnpm dev
```

The API runs at http://localhost:3000/api and the admin panel at http://localhost:3000/admin.

## Tests

```bash
pnpm test:int   # access-rule and API tests (need MongoDB)
pnpm test:e2e   # Playwright browser tests
```

## Deploy

Production runs on Google Cloud Run (region `us-central1`) from the Docker image in this folder. `DATABASE_URL` and `PAYLOAD_SECRET` come from Google Secret Manager; the other variables are set on the service.

```bash
IMAGE=us-central1-docker.pkg.dev/<project>/wordle/wordle-backend:<version>
docker build -t $IMAGE .
docker push $IMAGE
gcloud run deploy wordle-backend --image=$IMAGE --region=us-central1
```

The service scales to zero when idle and is capped at two instances. The game reaches it through Firebase Hosting's `/api/**` rewrite (see `../firebase.json`).

# Video Platform Monorepo

Minimal vertical slice for a creator-focused platform.

## Layout
- `apps/web` React + Vite + TypeScript UI
- `apps/api` FastAPI backend (auth, uploads, feed, search, watch metadata)
- `apps/worker` Redis worker running ffmpeg HLS + thumbnail pipeline
- `infra` local Postgres + Redis + MinIO

## Quickstart
1. Start infra:
```bash
cd infra
docker-compose up -d
```

2. Start API:
```bash
cd apps/api
cp .env.example .env
pip install -e .[dev]
uvicorn app.main:app --reload --port 8000
```

3. Start worker:
```bash
cd apps/worker
cp .env.example .env
pip install -e .
python -m worker.main
```

4. Start web:
```bash
cd apps/web
cp .env.example .env
npm install
npm run dev
```

Open:
- Web: `http://localhost:5173`
- API health: `http://localhost:8000/api/health`
- MinIO Console: `http://localhost:9001`

## Auth Flow
- `POST /api/auth/register` creates account and returns JWT: `{ accessToken, tokenType }`
- `POST /api/auth/login` returns JWT
- `POST /api/auth/logout` requires auth and returns `{ ok: true }` (JWT is stateless; client clears token)
- `GET /api/me` requires auth and restores session user

Protected route behavior:
- `/upload` is protected in frontend and redirects to `/login` when logged out.
- Feed/watch/search remain public.

## Session Storage
- Token is stored in local storage key `vp_token`.
- On app load, frontend calls `/api/me` if token exists.
- If `/api/me` fails, token is cleared and user is treated as logged out.

## API Contract (UI-facing)
- `POST /api/uploads/init` -> `{ videoId, uploadUrl, objectKey }`
- `POST /api/uploads/complete` body `{ videoId, objectKey, title, description, visibility }` -> `{ ok: true }`
- `GET /api/videos/{id}`
  - `READY`: `{ id, title, description, status, channelId, views, createdAt, hlsMasterUrl, thumbnailUrl }`
  - otherwise: `{ id, title, description, status, channelId, views, createdAt }`
- `GET /api/feed` -> `{ items, nextCursor }`
- `GET /api/search?q=` -> `{ items }`

## Env Variables
### API (`apps/api/.env`)
- `JWT_SECRET`
- `JWT_ALGORITHM`
- `ACCESS_TOKEN_MINUTES`
- `DATABASE_URL`
- `REDIS_URL`
- `REDIS_QUEUE_KEY`
- `S3_ENDPOINT_URL`
- `S3_REGION`
- `S3_ACCESS_KEY`
- `S3_SECRET_KEY`
- `S3_BUCKET`
- `S3_PUBLIC_BASE_URL`
- `S3_PRESIGN_EXPIRES_SECONDS`
- `CORS_ORIGINS`

### Worker (`apps/worker/.env`)
- `DATABASE_URL`
- `REDIS_URL`
- `REDIS_QUEUE_KEY`
- `S3_ENDPOINT_URL`
- `S3_REGION`
- `S3_ACCESS_KEY`
- `S3_SECRET_KEY`
- `S3_BUCKET`
- `FFMPEG_BIN`
- `FFPROBE_BIN`

### Web (`apps/web/.env`)
- `VITE_API_BASE_URL`

## Tests
API tests:
```bash
cd apps/api
pip install -e .[dev]
pytest
```

Worker sanity test:
```bash
cd apps/worker
pip install -e .
pytest tests/test_jobs.py -q
```
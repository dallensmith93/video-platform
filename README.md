# Video Platform Monorepo

Minimal vertical slice for a YouTube-like platform.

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

2. Start API (new terminal):
```bash
cd apps/api
cp .env.example .env
pip install -e .[dev]
uvicorn app.main:app --reload --port 8000
```

3. Start worker (new terminal):
```bash
cd apps/worker
cp .env.example .env
pip install -e .
python -m worker.main
```

4. Start web (new terminal):
```bash
cd apps/web
cp .env.example .env
npm install
npm run dev
```

Open:
- Web: `http://localhost:5173`
- API: `http://localhost:8000/api/health`
- MinIO Console: `http://localhost:9001` (minioadmin / minioadmin)

## End-to-End Flow
1. Upload page calls `POST /api/uploads/init` and gets `{ videoId, uploadUrl, objectKey }`.
2. Browser uploads file directly to MinIO via `PUT uploadUrl`.
3. UI calls `POST /api/uploads/complete` with metadata.
4. API sets video to `PROCESSING` and enqueues Redis job `{ videoId, objectKey }`.
5. Worker downloads original, runs ffmpeg to HLS + thumbnail, uploads `processed/{videoId}/...`, updates DB to `READY`.
6. Watch page `GET /api/videos/{id}` receives `hlsMasterUrl` and plays with `hls.js`.

## API Contract (UI-facing)
- `POST /api/uploads/init` -> `{ "videoId": "...", "uploadUrl": "...", "objectKey": "originals/{videoId}/{filename}" }`
- `POST /api/uploads/complete` body `{ videoId, objectKey, title, description, visibility }` -> `{ "ok": true }`
- `GET /api/videos/{id}`
  - `READY`: `{ id, title, description, status, channelId, views, createdAt, hlsMasterUrl, thumbnailUrl }`
  - otherwise: `{ id, title, description, status, channelId, views, createdAt }`
- `GET /api/feed?cursor=&limit=` -> `{ "items": Video[], "nextCursor": "..." | null }`
- `GET /api/search?q=` -> `{ "items": Video[] }`

## Env Vars
### API (`apps/api/.env`)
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
- `JWT_SECRET`
- `JWT_ALGORITHM`
- `ACCESS_TOKEN_MINUTES`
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
- `VITE_API_BASE_URL` (default `http://localhost:8000`)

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

## Troubleshooting
- `ffmpeg` not found: install ffmpeg and set `FFMPEG_BIN` / `FFPROBE_BIN`.
- MinIO auth or bucket errors: verify `minioadmin/minioadmin` and that `videos` bucket exists (docker compose creates it).
- Redis connection refused: ensure `docker-compose up -d` is running and `REDIS_URL` is `redis://localhost:6379/0`.
- HLS playback fails: check worker uploaded `processed/{videoId}/master.m3u8` and API returns `hlsMasterUrl` for `READY` videos.

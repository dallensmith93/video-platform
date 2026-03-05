# Video Platform Monorepo

Minimal vertical slice for a creator-focused platform.

## Layout
- `apps/web` React + Vite + TypeScript UI
- `apps/api` FastAPI backend (auth, uploads, feed, shorts, search, watch metadata)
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

## Phase 1 Auth
- Register/Login/Logout + `/api/me`
- `/upload` protected in frontend
- token restore on refresh via `/api/me`

## Phase 2 Shorts
- Route: `/shorts`
- API: `GET /api/shorts`
- Video types: `LONG | SHORT`
- Upload short with `/upload?type=short`
- Long feed remains `/api/feed`

## Tests
```bash
cd apps/api
python -m pytest -q
```

```bash
cd apps/web
npm run typecheck
```
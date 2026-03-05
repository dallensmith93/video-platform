from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.db import init_db
from app.deps import get_current_user
from app.models import User
from app.routes import auth, feed, shorts, uploads, videos
from app.schemas import MeOut
from app.services.storage import get_storage
from app.settings import get_settings

settings = get_settings()
app = FastAPI(title=settings.app_name)
app.add_middleware(CORSMiddleware, allow_origins=[o.strip() for o in settings.cors_origins.split(",") if o.strip()], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

@app.on_event("startup")
def startup() -> None:
    init_db()
    if settings.app_env != "test":
        get_storage().ensure_bucket()

@app.get('/api/health')
def health() -> dict[str, bool]:
    return {"ok": True}

@app.get('/api/me', response_model=MeOut)
def me(current_user: User = Depends(get_current_user)) -> MeOut:
    return MeOut(id=current_user.id, email=current_user.email)

app.include_router(auth.router, prefix='/api')
app.include_router(uploads.router, prefix='/api')
app.include_router(videos.router, prefix='/api')
app.include_router(feed.router, prefix='/api')
app.include_router(shorts.router, prefix='/api')
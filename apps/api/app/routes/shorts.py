from datetime import datetime
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.db import get_db
from app.models import Video, VideoAsset, VideoStatus, VideoType
from app.schemas import FeedOut, VideoItem
from app.services.storage import StorageService, get_storage

router = APIRouter(prefix="/shorts", tags=["shorts"])

def _item(video: Video, asset: VideoAsset | None, storage: StorageService) -> VideoItem:
    return VideoItem(id=video.id, title=video.title, description=video.description, status=video.status, videoType=video.video_type, channelId=video.user_id, views=video.views, createdAt=video.created_at.isoformat(), hlsMasterUrl=storage.public_url(asset.hls_master_key) if asset else None, thumbnailUrl=storage.public_url(asset.thumb_key) if asset else None)

@router.get("", response_model=FeedOut)
def get_shorts(cursor: str | None = None, limit: int = Query(default=8, ge=1, le=20), db: Session = Depends(get_db), storage: StorageService = Depends(get_storage)) -> FeedOut:
    q = db.query(Video).filter(Video.status == VideoStatus.READY, Video.video_type == VideoType.SHORT)
    if cursor:
        try:
            dt = datetime.fromisoformat(cursor)
            q = q.filter(Video.created_at < dt)
        except ValueError:
            pass
    rows = q.order_by(Video.created_at.desc()).limit(limit + 1).all()
    has_next = len(rows) > limit
    rows = rows[:limit]
    items = []
    for video in rows:
        asset = db.query(VideoAsset).filter(VideoAsset.video_id == video.id).first()
        items.append(_item(video, asset, storage))
    next_cursor = rows[-1].created_at.isoformat() if has_next and rows else None
    return FeedOut(items=items, nextCursor=next_cursor)
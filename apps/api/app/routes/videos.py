from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import Video, VideoAsset, VideoStatus, ViewAgg
from app.schemas import SearchOut, VideoItem
from app.services.storage import StorageService, get_storage

router = APIRouter(tags=["videos"])

_view_throttle: dict[str, datetime] = {}


def _as_video_item(video: Video, asset: VideoAsset | None, storage: StorageService) -> VideoItem:
    hls_url = storage.public_url(asset.hls_master_key) if asset and video.status == VideoStatus.READY else None
    thumb_url = storage.public_url(asset.thumb_key) if asset and video.status == VideoStatus.READY else None
    return VideoItem(
        id=video.id,
        title=video.title,
        description=video.description,
        status=video.status,
        channelId=video.user_id,
        views=video.views,
        createdAt=video.created_at.isoformat(),
        hlsMasterUrl=hls_url,
        thumbnailUrl=thumb_url,
    )


@router.get("/videos/{video_id}")
def get_video(video_id: str, db: Session = Depends(get_db), storage: StorageService = Depends(get_storage)):
    video = db.query(Video).filter(Video.id == video_id).first()
    if not video:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Video not found")

    asset = db.query(VideoAsset).filter(VideoAsset.video_id == video.id).first()

    item = _as_video_item(video, asset, storage)
    if video.status == VideoStatus.READY:
        return item.model_dump()

    return {
        "id": item.id,
        "status": item.status,
        "title": item.title,
        "description": item.description,
        "channelId": item.channelId,
        "views": item.views,
        "createdAt": item.createdAt,
    }


@router.get("/search", response_model=SearchOut)
def search_videos(q: str, db: Session = Depends(get_db), storage: StorageService = Depends(get_storage)) -> SearchOut:
    query = (
        db.query(Video)
        .filter(Video.status == VideoStatus.READY)
        .filter(or_(Video.title.ilike(f"%{q}%"), Video.description.ilike(f"%{q}%")))
        .order_by(Video.created_at.desc())
        .limit(50)
        .all()
    )

    items = []
    for video in query:
        asset = db.query(VideoAsset).filter(VideoAsset.video_id == video.id).first()
        items.append(_as_video_item(video, asset, storage))

    return SearchOut(items=items)


@router.post("/videos/{video_id}/view")
def add_view(video_id: str, request: Request, db: Session = Depends(get_db)):
    video = db.query(Video).filter(Video.id == video_id).first()
    if not video:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Video not found")

    ip = request.client.host if request.client else "unknown"
    key = f"{video_id}:{ip}"
    now = datetime.now(timezone.utc)
    last = _view_throttle.get(key)
    if last and now - last < timedelta(seconds=30):
        return {"ok": True, "throttled": True, "views": video.views}

    _view_throttle[key] = now
    video.views += 1

    agg = db.query(ViewAgg).filter(ViewAgg.video_id == video_id).first()
    if not agg:
        agg = ViewAgg(video_id=video_id, view_count=1)
        db.add(agg)
    else:
        agg.view_count += 1
        agg.updated_at = now

    db.commit()
    return {"ok": True, "throttled": False, "views": video.views}

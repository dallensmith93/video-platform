import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db import get_db
from app.deps import get_current_user
from app.models import User, Video, VideoStatus
from app.schemas import UploadCompleteIn, UploadCompleteOut, UploadInitIn, UploadInitOut
from app.services.queue import QueueService, get_queue
from app.services.storage import StorageService, get_storage

router = APIRouter(prefix="/uploads", tags=["uploads"])


@router.post("/init", response_model=UploadInitOut)
def init_upload(
    payload: UploadInitIn,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    storage: StorageService = Depends(get_storage),
) -> UploadInitOut:
    video_id = str(uuid.uuid4())
    filename = payload.filename.replace("\\", "_").replace("/", "_")
    object_key = f"originals/{video_id}/{filename}"

    video = Video(
        id=video_id,
        user_id=current_user.id,
        object_key=object_key,
        status=VideoStatus.UPLOADING,
        created_at=datetime.now(timezone.utc),
    )
    db.add(video)
    db.commit()

    upload_url = storage.presign_put(object_key)
    return UploadInitOut(videoId=video_id, uploadUrl=upload_url, objectKey=object_key)


@router.post("/complete", response_model=UploadCompleteOut)
def complete_upload(
    payload: UploadCompleteIn,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    queue: QueueService = Depends(get_queue),
) -> UploadCompleteOut:
    video = db.query(Video).filter(Video.id == payload.videoId, Video.user_id == current_user.id).first()
    if not video:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Video not found")

    video.object_key = payload.objectKey
    video.title = payload.title
    video.description = payload.description
    video.visibility = payload.visibility
    video.status = VideoStatus.PROCESSING
    video.error = None
    db.commit()

    queue.enqueue_video_job({"videoId": payload.videoId, "objectKey": payload.objectKey})
    return UploadCompleteOut(ok=True)

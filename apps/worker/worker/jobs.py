import json
import tempfile
from pathlib import Path

from worker.db import mark_failed, mark_ready
from worker.ffmpeg import FFmpegPipeline
from worker.storage import Storage


def parse_job(raw: str) -> dict[str, str]:
    payload = json.loads(raw)
    if not isinstance(payload, dict):
        raise ValueError("Job must be an object")
    video_id = payload.get("videoId")
    object_key = payload.get("objectKey")
    if not isinstance(video_id, str) or not isinstance(object_key, str):
        raise ValueError("Missing videoId/objectKey")
    return {"videoId": video_id, "objectKey": object_key}


def process_job(raw_job: str) -> None:
    job = parse_job(raw_job)
    video_id = job["videoId"]
    object_key = job["objectKey"]

    storage = Storage()
    pipeline = FFmpegPipeline()

    try:
        with tempfile.TemporaryDirectory(prefix=f"video-{video_id}-") as tmp:
            tmpdir = Path(tmp)
            source = tmpdir / "input.mp4"
            out_dir = tmpdir / "out"

            storage.download(object_key, source)
            master, thumb, duration_seconds, resolution = pipeline.make_hls_and_thumbnail(source, out_dir)

            # Upload playlists and segments under processed/{videoId}/
            for file_path in out_dir.glob("*"):
                key = f"processed/{video_id}/{file_path.name}"
                content_type = None
                if file_path.suffix == ".m3u8":
                    content_type = "application/vnd.apple.mpegurl"
                elif file_path.suffix == ".ts":
                    content_type = "video/mp2t"
                elif file_path.suffix == ".jpg":
                    content_type = "image/jpeg"
                storage.upload(file_path, key, content_type)

            hls_master_key = f"processed/{video_id}/{master.name}"
            thumb_key = f"processed/{video_id}/{thumb.name}"
            mark_ready(video_id, duration_seconds, resolution, hls_master_key, thumb_key)
    except Exception as exc:
        mark_failed(video_id, str(exc))
        raise

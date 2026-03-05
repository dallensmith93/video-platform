from datetime import datetime, timezone

from sqlalchemy import create_engine, text

from worker.settings import get_settings

engine = create_engine(get_settings().database_url, future=True)


def mark_ready(video_id: str, duration_seconds: int | None, resolution: str | None, hls_master_key: str, thumb_key: str) -> None:
    now = datetime.now(timezone.utc)
    with engine.begin() as conn:
        conn.execute(
            text(
                """
                UPDATE videos
                SET status = 'READY', duration_seconds = :duration_seconds, resolution = :resolution, error = NULL
                WHERE id = :video_id
                """
            ),
            {
                "video_id": video_id,
                "duration_seconds": duration_seconds,
                "resolution": resolution,
            },
        )
        conn.execute(
            text(
                """
                INSERT INTO video_assets(video_id, hls_master_key, thumb_key, updated_at)
                VALUES(:video_id, :hls_master_key, :thumb_key, :updated_at)
                ON CONFLICT(video_id)
                DO UPDATE SET hls_master_key=excluded.hls_master_key, thumb_key=excluded.thumb_key, updated_at=excluded.updated_at
                """
            ),
            {
                "video_id": video_id,
                "hls_master_key": hls_master_key,
                "thumb_key": thumb_key,
                "updated_at": now,
            },
        )


def mark_failed(video_id: str, error: str) -> None:
    with engine.begin() as conn:
        conn.execute(
            text("UPDATE videos SET status='FAILED', error=:error WHERE id=:video_id"),
            {"video_id": video_id, "error": error[:2000]},
        )

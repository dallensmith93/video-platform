import json

import redis

from app.settings import get_settings


class QueueService:
    def __init__(self) -> None:
        settings = get_settings()
        self._redis = redis.Redis.from_url(settings.redis_url, decode_responses=True)
        self._queue_key = settings.redis_queue_key

    def enqueue_video_job(self, payload: dict[str, str]) -> None:
        self._redis.lpush(self._queue_key, json.dumps(payload))


_queue: QueueService | None = None


def get_queue() -> QueueService:
    global _queue
    if _queue is None:
        _queue = QueueService()
    return _queue

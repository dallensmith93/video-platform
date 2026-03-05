import redis

from worker.jobs import process_job
from worker.settings import get_settings


def run() -> None:
    settings = get_settings()
    client = redis.Redis.from_url(settings.redis_url, decode_responses=True)
    print(f"worker listening on queue={settings.redis_queue_key}")

    while True:
        message = client.brpop(settings.redis_queue_key, timeout=0)
        if not message:
            continue
        _, raw_job = message
        process_job(raw_job)


if __name__ == "__main__":
    run()

import os
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

TEST_DB = Path(__file__).parent / "test.db"
os.environ["DATABASE_URL"] = f"sqlite+pysqlite:///{TEST_DB.as_posix()}"
os.environ["S3_BUCKET"] = "test-videos"
os.environ["S3_PUBLIC_BASE_URL"] = "http://localhost:9000/test-videos"
os.environ["APP_ENV"] = "test"

from app.db import Base, engine  # noqa: E402
from app.main import app  # noqa: E402
from app.services.queue import get_queue  # noqa: E402
from app.services.storage import get_storage  # noqa: E402


class FakeStorage:
    def ensure_bucket(self) -> None:
        return None

    def presign_put(self, object_key: str, content_type: str = "application/octet-stream") -> str:
        return f"http://localhost:9000/upload/{object_key}"

    def public_url(self, object_key: str) -> str:
        return f"http://localhost:9000/test-videos/{object_key}"


class FakeQueue:
    def __init__(self) -> None:
        self.jobs: list[dict[str, str]] = []

    def enqueue_video_job(self, payload: dict[str, str]) -> None:
        self.jobs.append(payload)


@pytest.fixture(autouse=True)
def reset_db():
    if TEST_DB.exists():
        TEST_DB.unlink()
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture()
def fake_queue() -> FakeQueue:
    return FakeQueue()


@pytest.fixture()
def client(fake_queue: FakeQueue):
    app.dependency_overrides[get_storage] = lambda: FakeStorage()
    app.dependency_overrides[get_queue] = lambda: fake_queue
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()

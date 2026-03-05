from app.db import SessionLocal
from app.models import Video, VideoStatus


def register_and_get_token(client, email: str = "dev@example.com", password: str = "secret123") -> str:
    res = client.post("/api/auth/register", json={"email": email, "password": password})
    assert res.status_code == 200
    return res.json()["accessToken"]


def test_health(client):
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json() == {"ok": True}


def test_register_login_logout_me_auth_flow(client):
    token = register_and_get_token(client)

    login = client.post("/api/auth/login", json={"email": "dev@example.com", "password": "secret123"})
    assert login.status_code == 200
    assert "accessToken" in login.json()

    me = client.get("/api/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["email"] == "dev@example.com"

    logout = client.post("/api/auth/logout", headers={"Authorization": f"Bearer {token}"})
    assert logout.status_code == 200
    assert logout.json() == {"ok": True}


def test_me_requires_token(client):
    res = client.get("/api/me")
    assert res.status_code == 401


def test_uploads_require_auth(client):
    init = client.post("/api/uploads/init", json={"filename": "clip.mp4"})
    assert init.status_code == 401

    complete = client.post(
        "/api/uploads/complete",
        json={
            "videoId": "x",
            "objectKey": "originals/x/clip.mp4",
            "title": "t",
            "description": "",
            "visibility": "PUBLIC",
        },
    )
    assert complete.status_code == 401


def test_uploads_init_and_complete_enqueue(client, fake_queue):
    token = register_and_get_token(client)
    headers = {"Authorization": f"Bearer {token}"}

    init = client.post("/api/uploads/init", json={"filename": "clip.mp4"}, headers=headers)
    assert init.status_code == 200
    payload = init.json()
    assert set(payload.keys()) == {"videoId", "uploadUrl", "objectKey"}
    assert payload["objectKey"].startswith(f"originals/{payload['videoId']}/")

    complete = client.post(
        "/api/uploads/complete",
        json={
            "videoId": payload["videoId"],
            "objectKey": payload["objectKey"],
            "title": "My Clip",
            "description": "desc",
            "visibility": "PUBLIC",
        },
        headers=headers,
    )
    assert complete.status_code == 200
    assert complete.json() == {"ok": True}
    assert fake_queue.jobs[-1] == {"videoId": payload["videoId"], "objectKey": payload["objectKey"]}


def test_public_endpoints_remain_public(client):
    feed = client.get("/api/feed")
    assert feed.status_code == 200

    search = client.get("/api/search?q=test")
    assert search.status_code == 200

    video = client.get("/api/videos/non-existent-id")
    assert video.status_code in (200, 404)


def test_video_status_shape(client):
    token = register_and_get_token(client)
    headers = {"Authorization": f"Bearer {token}"}
    init = client.post("/api/uploads/init", json={"filename": "state.mp4"}, headers=headers).json()

    read_before = client.get(f"/api/videos/{init['videoId']}")
    assert read_before.status_code == 200
    body = read_before.json()
    assert body["status"] == "UPLOADING"
    assert "hlsMasterUrl" not in body

    db = SessionLocal()
    try:
        v = db.query(Video).filter(Video.id == init["videoId"]).first()
        v.status = VideoStatus.READY
        db.commit()
    finally:
        db.close()

    read_after = client.get(f"/api/videos/{init['videoId']}")
    assert read_after.status_code == 200
    ready_body = read_after.json()
    assert ready_body["status"] == "READY"
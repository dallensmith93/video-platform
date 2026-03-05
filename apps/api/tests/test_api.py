from app.db import SessionLocal
from app.models import Video, VideoStatus, VideoType

def register_and_get_token(client, email: str = "dev@example.com", password: str = "secret123") -> str:
    res = client.post('/api/auth/register', json={"email": email, "password": password})
    assert res.status_code == 200
    return res.json()['accessToken']

def test_health(client):
    assert client.get('/api/health').status_code == 200

def test_register_login_logout_me_auth_flow(client):
    token = register_and_get_token(client)
    assert client.post('/api/auth/login', json={"email": "dev@example.com", "password": "secret123"}).status_code == 200
    assert client.get('/api/me', headers={"Authorization": f"Bearer {token}"}).status_code == 200
    assert client.post('/api/auth/logout', headers={"Authorization": f"Bearer {token}"}).status_code == 200

def test_me_requires_token(client):
    assert client.get('/api/me').status_code == 401

def test_uploads_require_auth(client):
    assert client.post('/api/uploads/init', json={"filename": "clip.mp4", "videoType": "SHORT"}).status_code == 401

def test_uploads_init_supports_short_type(client):
    token = register_and_get_token(client)
    headers = {"Authorization": f"Bearer {token}"}
    init = client.post('/api/uploads/init', json={"filename": "clip.mp4", "videoType": "SHORT"}, headers=headers)
    assert init.status_code == 200
    payload = init.json()
    db = SessionLocal()
    try:
        row = db.query(Video).filter(Video.id == payload['videoId']).first()
        assert row.video_type == VideoType.SHORT
    finally:
        db.close()

def test_public_endpoints_remain_public(client):
    assert client.get('/api/feed').status_code == 200
    assert client.get('/api/search?q=test').status_code == 200
    assert client.get('/api/shorts').status_code == 200

def test_video_status_shape(client):
    token = register_and_get_token(client)
    headers = {"Authorization": f"Bearer {token}"}
    init = client.post('/api/uploads/init', json={"filename": "state.mp4", "videoType": "LONG"}, headers=headers).json()
    assert client.get(f"/api/videos/{init['videoId']}").status_code == 200
    db = SessionLocal()
    try:
        v = db.query(Video).filter(Video.id == init['videoId']).first()
        v.status = VideoStatus.READY
        db.commit()
    finally:
        db.close()
    assert client.get(f"/api/videos/{init['videoId']}").status_code == 200
from pydantic import BaseModel, EmailStr, Field
from app.models import VideoStatus, VideoType

class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)

class LoginIn(BaseModel):
    email: EmailStr
    password: str

class AuthOut(BaseModel):
    accessToken: str
    tokenType: str = "bearer"

class LogoutOut(BaseModel):
    ok: bool = True

class MeOut(BaseModel):
    id: int
    email: EmailStr

class UploadInitIn(BaseModel):
    filename: str
    videoType: VideoType = VideoType.LONG

class UploadInitOut(BaseModel):
    videoId: str
    uploadUrl: str
    objectKey: str

class UploadCompleteIn(BaseModel):
    videoId: str
    objectKey: str
    title: str
    description: str = ""
    visibility: str = "PUBLIC"

class UploadCompleteOut(BaseModel):
    ok: bool = True

class VideoItem(BaseModel):
    id: str
    title: str
    description: str
    status: VideoStatus
    videoType: VideoType
    channelId: int
    views: int
    createdAt: str
    hlsMasterUrl: str | None = None
    thumbnailUrl: str | None = None

class FeedOut(BaseModel):
    items: list[VideoItem]
    nextCursor: str | None

class SearchOut(BaseModel):
    items: list[VideoItem]
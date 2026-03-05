from pathlib import Path

import boto3

from worker.settings import get_settings


class Storage:
    def __init__(self) -> None:
        s = get_settings()
        self.bucket = s.s3_bucket
        self.client = boto3.client(
            "s3",
            endpoint_url=s.s3_endpoint_url,
            region_name=s.s3_region,
            aws_access_key_id=s.s3_access_key,
            aws_secret_access_key=s.s3_secret_key,
        )

    def download(self, object_key: str, local_path: Path) -> None:
        local_path.parent.mkdir(parents=True, exist_ok=True)
        self.client.download_file(self.bucket, object_key, str(local_path))

    def upload(self, local_path: Path, object_key: str, content_type: str | None = None) -> None:
        extra = {"ContentType": content_type} if content_type else None
        if extra:
            self.client.upload_file(str(local_path), self.bucket, object_key, ExtraArgs=extra)
        else:
            self.client.upload_file(str(local_path), self.bucket, object_key)

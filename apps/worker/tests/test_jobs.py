import pytest

from worker.jobs import parse_job


def test_parse_job_ok():
    parsed = parse_job('{"videoId":"abc","objectKey":"originals/abc/file.mp4"}')
    assert parsed["videoId"] == "abc"
    assert parsed["objectKey"] == "originals/abc/file.mp4"


def test_parse_job_invalid():
    with pytest.raises(ValueError):
        parse_job('{"videoId":"abc"}')

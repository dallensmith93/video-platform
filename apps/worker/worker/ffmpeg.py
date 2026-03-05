import json
import subprocess
from pathlib import Path

from worker.settings import get_settings


class FFmpegPipeline:
    def __init__(self) -> None:
        s = get_settings()
        self.ffmpeg_bin = s.ffmpeg_bin
        self.ffprobe_bin = s.ffprobe_bin

    def probe(self, input_file: Path) -> tuple[int | None, str | None]:
        cmd = [
            self.ffprobe_bin,
            "-v",
            "error",
            "-show_entries",
            "format=duration:stream=width,height",
            "-of",
            "json",
            str(input_file),
        ]
        out = subprocess.check_output(cmd, text=True)
        data = json.loads(out)

        duration_seconds = None
        try:
            duration_seconds = int(float(data.get("format", {}).get("duration", 0)))
        except Exception:
            duration_seconds = None

        width = None
        height = None
        for stream in data.get("streams", []):
            if "width" in stream and "height" in stream:
                width = stream["width"]
                height = stream["height"]
                break

        resolution = f"{width}x{height}" if width and height else None
        return duration_seconds, resolution

    def make_hls_and_thumbnail(self, input_file: Path, out_dir: Path) -> tuple[Path, Path, int | None, str | None]:
        out_dir.mkdir(parents=True, exist_ok=True)
        index = out_dir / "index.m3u8"

        # ffmpeg HLS command (single 720p rendition):
        # ffmpeg -i input.mp4 -vf scale=-2:720 -c:v h264 -c:a aac -ar 48000 -b:v 2800k -b:a 128k -g 48 -keyint_min 48
        #   -hls_time 4 -hls_playlist_type vod -hls_segment_filename seg_%03d.ts index.m3u8
        hls_cmd = [
            self.ffmpeg_bin,
            "-y",
            "-i",
            str(input_file),
            "-vf",
            "scale=-2:720",
            "-c:v",
            "h264",
            "-c:a",
            "aac",
            "-ar",
            "48000",
            "-b:v",
            "2800k",
            "-b:a",
            "128k",
            "-g",
            "48",
            "-keyint_min",
            "48",
            "-hls_time",
            "4",
            "-hls_playlist_type",
            "vod",
            "-hls_segment_filename",
            str(out_dir / "seg_%03d.ts"),
            str(index),
        ]
        subprocess.check_call(hls_cmd)

        master = out_dir / "master.m3u8"
        master.write_text(
            "#EXTM3U\n"
            "#EXT-X-VERSION:3\n"
            "#EXT-X-STREAM-INF:BANDWIDTH=3200000,RESOLUTION=1280x720\n"
            "index.m3u8\n",
            encoding="utf-8",
        )

        thumb = out_dir / "thumb.jpg"
        thumb_cmd = [
            self.ffmpeg_bin,
            "-y",
            "-i",
            str(input_file),
            "-ss",
            "00:00:01",
            "-vframes",
            "1",
            str(thumb),
        ]
        subprocess.check_call(thumb_cmd)

        duration_seconds, resolution = self.probe(input_file)
        return master, thumb, duration_seconds, resolution

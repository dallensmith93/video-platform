import { Link } from "react-router-dom";
import type { Video } from "../../lib/api";
import { formatRelative, formatViews } from "../../lib/format";
import { Card } from "../ui/Card";

export function VideoCard({ video }: { video: Video }) {
  return (
    <Link to={`/watch/${video.id}`} className="fade-in">
      <Card style={{ overflow: "hidden", padding: 0 }}>
        <div style={{ aspectRatio: "16/9", background: "#1a2740" }}>
          {video.thumbnailUrl ? (
            <img src={video.thumbnailUrl} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : null}
        </div>
        <div style={{ padding: 12 }}>
          <div style={{ fontWeight: 650, marginBottom: 6, lineHeight: 1.25 }}>{video.title}</div>
          <div style={{ color: "var(--muted)", fontSize: 13 }}>{formatViews(video.views)} views • {formatRelative(video.createdAt)}</div>
        </div>
      </Card>
    </Link>
  );
}

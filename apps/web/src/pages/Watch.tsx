import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { addView, getFeed, getVideo, type Video } from "../lib/api";
import { VideoPlayer } from "../components/video/VideoPlayer";
import { VideoCard } from "../components/video/VideoCard";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";

export function Watch() {
  const { id = "" } = useParams();
  const [video, setVideo] = useState<Video | null>(null);
  const [recommended, setRecommended] = useState<Video[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getVideo(id).then(setVideo).catch((e) => setError(String(e)));
    getFeed().then((r) => setRecommended(r.items.slice(0, 6))).catch(() => undefined);
    addView(id).catch(() => undefined);
  }, [id]);

  if (error) return <p>{error}</p>;
  if (!video) return <p>Loading video…</p>;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) 350px", gap: 16 }}>
      <section>
        {video.status === "READY" && video.hlsMasterUrl ? (
          <VideoPlayer src={video.hlsMasterUrl} />
        ) : (
          <Card style={{ padding: 22 }}>
            <h3 style={{ marginTop: 0 }}>Video is {video.status}</h3>
            <p style={{ color: "var(--muted)" }}>Refresh in a few moments. Processing starts right after upload is completed.</p>
          </Card>
        )}
        <h1 className="page-title" style={{ marginTop: 14 }}>{video.title}</h1>
        <Card style={{ padding: 12 }}>
          <p style={{ margin: 0, color: "var(--muted)" }}>{video.description || "No description"}</p>
          <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
            <Button variant="ghost">Like</Button>
            <Button variant="ghost">Share</Button>
            <Button variant="ghost">Save</Button>
          </div>
        </Card>
      </section>
      <aside style={{ display: "grid", gap: 10, alignContent: "start" }}>
        {recommended.map((v) => <VideoCard key={v.id} video={v} />)}
      </aside>
    </div>
  );
}

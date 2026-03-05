import { useEffect, useState } from "react";
import { getFeed, type Video } from "../lib/api";
import { VideoGrid } from "../components/video/VideoGrid";

const categories = ["All", "Gaming", "Music", "Sports", "News", "Coding", "Podcasts"];

export function Home() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getFeed().then((res) => setVideos(res.items)).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
        {categories.map((c) => (
          <span key={c} style={{ fontSize: 13, padding: "7px 12px", border: "1px solid var(--line)", borderRadius: 999, color: "var(--muted)" }}>{c}</span>
        ))}
      </div>
      <VideoGrid title="Recommended" videos={videos} loading={loading} />
    </div>
  );
}

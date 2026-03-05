import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { searchVideos, type Video } from "../lib/api";
import { VideoGrid } from "../components/video/VideoGrid";

export function Search() {
  const [params] = useSearchParams();
  const q = params.get("q") ?? "";
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    searchVideos(q).then((r) => setVideos(r.items)).finally(() => setLoading(false));
  }, [q]);

  return (
    <div>
      <div style={{ marginBottom: 14, padding: 10, border: "1px solid var(--line)", borderRadius: 10, color: "var(--muted)" }}>
        Filter: Most relevant (simple)
      </div>
      <VideoGrid title={`Search: ${q || "All"}`} videos={videos} loading={loading} />
    </div>
  );
}

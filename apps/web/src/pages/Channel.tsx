import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getFeed, type Video } from "../lib/api";
import { VideoGrid } from "../components/video/VideoGrid";

export function Channel() {
  const { id = "1" } = useParams();
  const [videos, setVideos] = useState<Video[]>([]);

  useEffect(() => {
    getFeed().then((r) => setVideos(r.items.filter((v) => String(v.channelId) === id)));
  }, [id]);

  return (
    <div>
      <div style={{ height: 140, borderRadius: 14, border: "1px solid var(--line)", background: "linear-gradient(120deg,#182845,#224268)" }} />
      <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "-26px 0 14px 14px" }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", border: "2px solid var(--line)", background: "#0e1829" }} />
        <div>
          <h1 className="page-title" style={{ margin: 0 }}>Channel {id}</h1>
          <p className="page-subtitle" style={{ margin: 0 }}>Creator profile</p>
        </div>
      </div>
      <VideoGrid title="Channel Videos" videos={videos} />
    </div>
  );
}

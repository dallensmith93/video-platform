import type { Video } from "../../lib/api";
import { VideoCard } from "./VideoCard";
import { Skeleton } from "../ui/Skeleton";

export function VideoGrid({ title, videos, loading }: { title: string; videos: Video[]; loading?: boolean }) {
  return (
    <section>
      <h1 className="page-title">{title}</h1>
      <div className="grid">
        {loading
          ? Array.from({ length: 8 }).map((_, i) => (
              <div key={i} style={{ border: "1px solid var(--line)", borderRadius: 14, padding: 12 }}>
                <Skeleton height={130} />
                <div style={{ marginTop: 10 }}><Skeleton height={14} /></div>
                <div style={{ marginTop: 8 }}><Skeleton height={12} width="60%" /></div>
              </div>
            ))
          : videos.map((video) => <VideoCard key={video.id} video={video} />)}
      </div>
    </section>
  );
}

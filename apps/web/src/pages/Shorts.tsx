import { useEffect, useMemo, useRef, useState } from "react";
import { getShorts, type Video } from "../lib/api";
import { formatViews } from "../lib/format";
import { Card } from "../components/ui/Card";

export function Shorts() {
  const [items, setItems] = useState<Video[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const wheelLock = useRef(false);

  useEffect(() => {
    getShorts().then((res) => { setItems(res.items); setCursor(res.nextCursor); }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowDown" || e.key === "PageDown") setIndex((v) => Math.min(items.length - 1, v + 1));
      if (e.key === "ArrowUp" || e.key === "PageUp") setIndex((v) => Math.max(0, v - 1));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [items.length]);

  useEffect(() => {
    async function maybeLoadMore() {
      if (index < items.length - 2 || !cursor) return;
      const res = await getShorts(cursor);
      setItems((prev) => [...prev, ...res.items]);
      setCursor(res.nextCursor);
    }
    maybeLoadMore();
  }, [index, items.length, cursor]);

  const active = items[index];
  const hint = useMemo(() => (!active ? "Loading shorts..." : `${index + 1} / ${items.length}`), [active, index, items.length]);

  if (loading) return <p>Loading shorts...</p>;
  if (!active) return <p>No shorts available yet.</p>;

  return (
    <section onWheel={(e) => { if (wheelLock.current) return; wheelLock.current = true; if (e.deltaY > 0) setIndex((v) => Math.min(items.length - 1, v + 1)); if (e.deltaY < 0) setIndex((v) => Math.max(0, v - 1)); setTimeout(() => { wheelLock.current = false; }, 180); }} style={{ minHeight: "calc(100vh - 120px)", display: "grid", placeItems: "center", background: "radial-gradient(900px 500px at 50% 40%, rgba(216,70,255,.12), transparent 60%)" }}>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(260px,420px) 280px", gap: 16, alignItems: "center" }}>
        <Card className="fade-in" style={{ position: "relative", borderRadius: 24, overflow: "hidden", aspectRatio: "9 / 16", background: "#07070a" }}>
          {active.hlsMasterUrl ? <video key={active.id} src={active.hlsMasterUrl} controls autoPlay style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div style={{ width: "100%", height: "100%", display: "grid", placeItems: "center", color: "var(--muted)" }}>Short is {active.status}</div>}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: 14, background: "linear-gradient(180deg, transparent, rgba(0,0,0,.74))" }}>
            <h3 style={{ margin: 0, fontSize: 18 }}>{active.title}</h3>
            <p style={{ margin: "4px 0 0", color: "#c7c2d8", fontSize: 13 }}>{active.description || "Short"}</p>
          </div>
        </Card>
        <div style={{ display: "grid", gap: 10 }}>
          <Card style={{ padding: 12 }}><strong>Shorts Feed</strong><p style={{ margin: "8px 0 0", color: "var(--muted)", fontSize: 13 }}>Use wheel or arrow keys to move.</p><p style={{ margin: "8px 0 0", color: "#f5dc9a" }}>{hint}</p></Card>
          <Card style={{ padding: 12 }}><div style={{ color: "var(--muted)", fontSize: 13 }}>Views</div><div style={{ fontSize: 22, fontWeight: 700 }}>{formatViews(active.views)}</div></Card>
          <Card style={{ padding: 12 }}><div style={{ color: "var(--muted)", fontSize: 13 }}>Tip</div><div style={{ fontSize: 14 }}>Upload via <code>/upload?type=short</code></div></Card>
        </div>
      </div>
    </section>
  );
}
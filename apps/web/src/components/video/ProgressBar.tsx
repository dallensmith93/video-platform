export function ProgressBar({ value }: { value: number }) {
  return (
    <div style={{ border: "1px solid var(--line)", borderRadius: 999, overflow: "hidden", height: 10 }}>
      <div style={{ height: "100%", width: `${Math.min(100, Math.max(0, value))}%`, background: "linear-gradient(90deg,#1f8f52,#3be07b)", transition: "width .2s" }} />
    </div>
  );
}

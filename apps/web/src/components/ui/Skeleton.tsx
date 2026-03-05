type Props = { height?: number; width?: string };

export function Skeleton({ height = 12, width = "100%" }: Props) {
  return (
    <div
      style={{
        height,
        width,
        borderRadius: 8,
        background: "linear-gradient(90deg,#1a2539 25%,#22314a 50%,#1a2539 75%)",
        backgroundSize: "240px 100%",
        animation: "pulse 1.2s infinite",
      }}
    />
  );
}

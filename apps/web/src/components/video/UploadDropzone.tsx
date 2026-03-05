import { useRef } from "react";
import { Card } from "../ui/Card";

export function UploadDropzone({ onSelect }: { onSelect: (file: File) => void }) {
  const input = useRef<HTMLInputElement | null>(null);

  return (
    <Card
      onClick={() => input.current?.click()}
      style={{ padding: 28, border: "2px dashed var(--line)", cursor: "pointer", textAlign: "center" }}
    >
      <input
        ref={input}
        type="file"
        accept="video/*"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onSelect(file);
        }}
      />
      <h3 style={{ margin: "0 0 6px" }}>Drop your video or click to browse</h3>
      <p style={{ margin: 0, color: "var(--muted)" }}>MP4 recommended for the first vertical slice</p>
    </Card>
  );
}

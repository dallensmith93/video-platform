import { useState } from "react";
import { completeUpload, initUpload, uploadToPresignedUrl } from "../lib/api";
import { UploadDropzone } from "../components/video/UploadDropzone";
import { ProgressBar } from "../components/video/ProgressBar";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Button } from "../components/ui/Button";

type Stage = "idle" | "uploading" | "uploaded" | "publishing" | "done" | "error";

export function Upload() {
  const [stage, setStage] = useState<Stage>("idle");
  const [progress, setProgress] = useState(0);
  const [videoId, setVideoId] = useState("");
  const [objectKey, setObjectKey] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function onFile(file: File) {
    try {
      setError(null);
      setStage("uploading");
      const init = await initUpload(file.name);
      setVideoId(init.videoId);
      setObjectKey(init.objectKey);
      await uploadToPresignedUrl(init.uploadUrl, file, setProgress);
      setStage("uploaded");
      setTitle(file.name.replace(/\.[^.]+$/, ""));
    } catch (e) {
      setStage("error");
      setError(String(e));
    }
  }

  async function publish() {
    try {
      setStage("publishing");
      await completeUpload({ videoId, objectKey, title, description, visibility: "PUBLIC" });
      setStage("done");
    } catch (e) {
      setStage("error");
      setError(String(e));
    }
  }

  return (
    <section style={{ maxWidth: 800 }}>
      <h1 className="page-title">Upload Video</h1>
      <UploadDropzone onSelect={onFile} />

      {stage === "uploading" ? (
        <Card style={{ marginTop: 12, padding: 12 }}>
          <p>Uploading to storage… {progress}%</p>
          <ProgressBar value={progress} />
        </Card>
      ) : null}

      {stage === "uploaded" || stage === "publishing" || stage === "done" ? (
        <Card style={{ marginTop: 12, padding: 12 }}>
          <h3 style={{ marginTop: 0 }}>Video details</h3>
          <div style={{ display: "grid", gap: 10 }}>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" />
            <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" />
            <Button onClick={publish} disabled={stage === "publishing" || !title}>Publish</Button>
          </div>
          {stage === "done" ? <p style={{ color: "var(--accent)" }}>Published. Processing has started.</p> : null}
        </Card>
      ) : null}

      {error ? <p style={{ color: "var(--danger)" }}>{error}</p> : null}
    </section>
  );
}

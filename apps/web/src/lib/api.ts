import { getToken } from "./auth";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

export type VideoStatus = "UPLOADING" | "PROCESSING" | "READY" | "FAILED";

export type Video = {
  id: string;
  title: string;
  description: string;
  status: VideoStatus;
  channelId: number;
  views: number;
  createdAt: string;
  hlsMasterUrl?: string;
  thumbnailUrl?: string;
};

export type FeedResponse = {
  items: Video[];
  nextCursor: string | null;
};

export type UploadInitResponse = {
  videoId: string;
  uploadUrl: string;
  objectKey: string;
};

type AuthResponse = { accessToken: string; tokenType: string };

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(init?.headers ? (init.headers as Record<string, string>) : {}),
  };

  if (init?.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `HTTP ${res.status}`);
  }

  if (res.status === 204) return {} as T;
  return res.json() as Promise<T>;
}

export async function health() {
  return request<{ ok: boolean }>("/api/health");
}

export async function register(email: string, password: string): Promise<AuthResponse> {
  return request<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  return request<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function logout() {
  return request<{ ok: boolean }>("/api/auth/logout", { method: "POST" });
}

export async function me() {
  return request<{ id: number; email: string }>("/api/me");
}

export async function getFeed(cursor?: string) {
  const q = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
  return request<FeedResponse>(`/api/feed${q}`);
}

export async function searchVideos(q: string) {
  return request<{ items: Video[] }>(`/api/search?q=${encodeURIComponent(q)}`);
}

export async function getVideo(id: string) {
  return request<Video>(`/api/videos/${id}`);
}

export async function addView(id: string) {
  return request<{ ok: boolean; throttled: boolean; views: number }>(`/api/videos/${id}/view`, { method: "POST" });
}

export async function initUpload(filename: string) {
  return request<UploadInitResponse>("/api/uploads/init", {
    method: "POST",
    body: JSON.stringify({ filename }),
  });
}

export async function uploadToPresignedUrl(url: string, file: File, onProgress: (percent: number) => void) {
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url, true);
    xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");
    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable) return;
      const pct = Math.round((event.loaded / event.total) * 100);
      onProgress(pct);
    };
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Upload failed ${xhr.status}`)));
    xhr.onerror = () => reject(new Error("Upload network error"));
    xhr.send(file);
  });
}

export async function completeUpload(payload: {
  videoId: string;
  objectKey: string;
  title: string;
  description: string;
  visibility: string;
}) {
  return request<{ ok: boolean }>("/api/uploads/complete", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
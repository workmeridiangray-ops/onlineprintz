"use client";

/** Uploads a file via a signed URL with progress. Returns the storage key. */
export async function uploadArtwork(file: File, onProgress?: (pct: number) => void): Promise<string> {
  const res = await fetch("/api/uploads/sign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: file.name, size: file.size, type: file.type || "application/octet-stream" }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Upload failed");

  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", data.url);
    xhr.setRequestHeader("Content-Type", data.contentType);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error("Upload failed — please try again")));
    xhr.onerror = () => reject(new Error("Upload failed — check your connection"));
    xhr.send(file);
  });
  return data.key as string;
}

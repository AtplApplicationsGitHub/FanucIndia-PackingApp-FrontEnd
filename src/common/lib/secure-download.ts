// frontend/src/common/lib/secure-download.ts
import { saveAs } from "file-saver";

export function secureDownload(blob: Blob, filename: string) {
  saveAs(blob, filename);
}

export function secureView(blob: Blob, filename: string) {
  const allowedTypes = [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/gif",
    "image/webp",
    "text/plain",
  ];

  const mimeType = blob.type.split(";")[0].trim().toLowerCase();

  if (!allowedTypes.includes(mimeType)) {
    secureDownload(blob, filename);
    return;
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.click();

  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

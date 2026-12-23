"use client";

import { useCallback, useState } from "react";
import { API, fetchWithAuth } from "@/common/lib/endpoints";
import { getBomAuditError } from "../../utils/shared/getBomAuditError";
import type { LocationAuditPreview } from "../../types/locationAudit";

export function usePreviewLocationAudit() {
  const [loading, setLoading] = useState(false);

  const previewLocationAudit = useCallback(
    async (file: File, plantCode: string) => {
      setLoading(true);
      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("plantCode", plantCode);

        const res = await fetchWithAuth(API.LOCATION_AUDIT.PREVIEW, {
          method: "POST",
          body: formData,
        });

        if (res.status === 413) {
          throw new Error(
            "The server or proxy rejected the upload. Please check its upload settings.",
          );
        }

        const json = await res.json().catch(() => ({}));
        if (!res.ok)
          throw new Error(
            getBomAuditError(json, "Unable to read the Excel file."),
          );

        return json.data as LocationAuditPreview;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return { previewLocationAudit, loading };
}

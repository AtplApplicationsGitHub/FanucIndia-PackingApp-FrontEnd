"use client";

import { useState } from "react";
import { API, fetchWithAuth } from "@/common/lib/endpoints";
import type {
  CreateLocationAuditInput,
  CreateLocationAuditResult,
} from "../../types/locationAudit";
import { getBomAuditError } from "../../utils/shared/getBomAuditError";
import { notifyAuditsUpdated } from "../../utils/shared/auditEvents";

export function useCreateLocationAudit() {
  const [loading, setLoading] = useState(false);

  const createLocationAudit = async (data: CreateLocationAuditInput) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", data.file);
      formData.append("auditName", data.auditName);
      formData.append("plantCode", data.plantCode);
      if (data.binOperators?.length) {
        formData.append("binOperators", JSON.stringify(data.binOperators));
      }

      const res = await fetchWithAuth(API.LOCATION_AUDIT.BASE, {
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
          getBomAuditError(json, "Failed to create Location audit."),
        );

      window.dispatchEvent(
        new CustomEvent("show-global-message", {
          detail: { message: json.message, severity: "success" },
        }),
      );
      notifyAuditsUpdated();
      return json.data as CreateLocationAuditResult;
    } finally {
      setLoading(false);
    }
  };

  return { createLocationAudit, loading };
}

"use client";

import { useState } from "react";
import { API, fetchWithAuth } from "@/common/lib/endpoints";
import { getBomAuditError } from "../../utils/getBomAuditError";

export function useDownloadBomReport(auditType: "bom" | "cycle_count" | "location" = "bom") {
  const [loading, setLoading] = useState(false);

  const downloadReport = async (auditId: number, auditNo: string) => {
    setLoading(true);
    try {
      const res = await fetchWithAuth(
        auditType === "cycle_count"
          ? API.CYCLE_COUNT.REPORT(auditId)
          : auditType === "location"
            ? API.AUDIT.RECONCILIATION.LOCATION_REPORT(auditId)
            : API.BOM_AUDIT.REPORT(auditId),
      );
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(
          getBomAuditError(json, "Failed to download the report."),
        );
      }

      const disposition = res.headers.get("Content-Disposition") ?? "";
      const match = /filename="?([^";]+)"?/i.exec(disposition);
      const fileName = match?.[1] ?? `${auditNo}_Report.xlsx`;

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      window.dispatchEvent(
        new CustomEvent("show-global-message", {
          detail: {
            message:
              err instanceof Error
                ? err.message
                : "Failed to download the report.",
            severity: "error",
          },
        }),
      );
    } finally {
      setLoading(false);
    }
  };

  return { downloadReport, loading };
}

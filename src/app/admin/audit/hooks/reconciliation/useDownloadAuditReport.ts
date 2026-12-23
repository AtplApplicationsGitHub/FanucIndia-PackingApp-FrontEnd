"use client";

import { useState } from "react";
import { API, fetchWithAuth } from "@/common/lib/endpoints";
import { getBomAuditError } from "../../utils/shared/getBomAuditError";
import type { AuditType } from "../../types/audit";
const REPORT_ENDPOINTS = {
  bom: API.BOM_AUDIT.REPORT,
  cycle_count: API.CYCLE_COUNT.REPORT,
  location: API.AUDIT.RECONCILIATION.LOCATION_REPORT,
  free_stock: API.AUDIT.RECONCILIATION.FOURTH_AXIS_REPORT,
} satisfies Record<AuditType, (id: number) => string>;

export function useDownloadAuditReport(auditType: AuditType = "bom") {
  const [loading, setLoading] = useState(false);

  const downloadReport = async (auditId: number, auditNo: string) => {
    setLoading(true);
    try {
      const res = await fetchWithAuth(REPORT_ENDPOINTS[auditType](auditId));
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

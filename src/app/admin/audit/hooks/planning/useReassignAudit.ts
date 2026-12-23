"use client";

import { API, fetchWithAuth } from "@/common/lib/endpoints";
import { getBomAuditError } from "../../utils/shared/getBomAuditError";
import type { AuditType } from "../../types/audit";

const REASSIGN_URL: Partial<Record<AuditType, (id: number) => string>> = {
  bom: API.BOM_AUDIT.REASSIGN,
  cycle_count: API.CYCLE_COUNT.REASSIGN,
  location: API.LOCATION_AUDIT.REASSIGN,
  free_stock: API.FOURTH_AXIS_AUDIT.REASSIGN,
};

export function useReassignAudit(auditType: AuditType) {
  const reassignAudit = async (
    id: number,
    operatorId: number,
  ): Promise<string> => {
    const url = REASSIGN_URL[auditType]?.(id);
    if (!url) throw new Error("This audit type cannot be reassigned yet.");

    const res = await fetchWithAuth(url, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ operatorId }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(getBomAuditError(json, "Failed to reassign the audit."));
    }
    return (json.message as string) ?? "Audit reassigned.";
  };

  return { reassignAudit };
}

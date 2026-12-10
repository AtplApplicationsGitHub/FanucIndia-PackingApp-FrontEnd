"use client";

import { useMemo } from "react";

import { cycleCountDetailToView } from "../../utils/cycleCountView";
import { useCycleCountDetail } from "../cycle-count/useCycleCountDetail";
import { bomDetailToView } from "../../utils/auditDetailView";
import { useBomAuditDetail } from "../bom/useBomAuditDetail";
import { locationDetailToView } from "../../utils/locationAuditView";
import { useLocationAuditDetail } from "../location-audit/useLocationAuditDetail";
import type { AuditType } from "../../types/audit";
import type { AuditDetailView } from "../../types/auditDetail";

export function useAuditDetailView(auditType: AuditType, auditId: number) {
  const bom = useBomAuditDetail(auditType === "bom" ? auditId : null);

  const cycleCount = useCycleCountDetail(
    auditType === "cycle_count" ? auditId : null,
  );
  const location = useLocationAuditDetail(
    auditType === "location" ? auditId : null,
  );
  const source =
    auditType === "bom"
      ? bom
      : auditType === "cycle_count"
        ? cycleCount
        : auditType === "location"
          ? location
          : null;

  const view = useMemo<AuditDetailView | null>(() => {
    if (auditType === "bom" && bom.detail) return bomDetailToView(bom.detail);
    if (auditType === "cycle_count" && cycleCount.detail)
      return cycleCountDetailToView(cycleCount.detail);
    if (auditType === "location" && location.detail)
      return locationDetailToView(location.detail);
    return null;
  }, [auditType, bom.detail, cycleCount.detail, location.detail]);

  return {
    view,
    loading: source?.loading ?? false,
    error: source
      ? source.error
      : "Detail view is not available for this audit type yet.",
  };
}

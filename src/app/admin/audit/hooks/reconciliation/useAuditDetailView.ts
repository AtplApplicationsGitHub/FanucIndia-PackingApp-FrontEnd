"use client";

import { useMemo } from "react";

import { cycleCountDetailToView } from "../../utils/cycle-count/cycleCountAuditView";
import { useCycleCountDetail } from "../cycle-count/useCycleCountDetail";
import { bomDetailToView } from "../../utils/bom/bomAuditView";
import { useBomAuditDetail } from "../bom/useBomDetail";
import { locationDetailToView } from "../../utils/location/locationAuditView";
import { useLocationAuditDetail } from "../location/useLocationDetail";
import type { AuditType } from "../../types/audit";
import type { AuditDetailView } from "../../types/auditDetail";
import { useFourthAxisAuditDetail } from "../fourth-axis/useFourthAxisDetail";
import { fourthAxisDetailToView } from "../../utils/fourth-axis/fourthAxisAuditView";

// Decides which API data is required based on the audit type
export function useAuditDetailView(
  auditType: AuditType,
  auditId: number | null,
) {
  const bom = useBomAuditDetail(auditType === "bom" ? auditId : null);

  const cycleCount = useCycleCountDetail(
    auditType === "cycle_count" ? auditId : null,
  );
  const location = useLocationAuditDetail(
    auditType === "location" ? auditId : null,
  );
  const fourthAxis = useFourthAxisAuditDetail(
    auditType === "free_stock" ? auditId : null,
  );

  const source =
    auditType === "bom"
      ? bom
      : auditType === "cycle_count"
        ? cycleCount
        : auditType === "location"
          ? location
          : auditType === "free_stock"
            ? fourthAxis
            : null;

  // Converts the API into common UI format
  const view = useMemo<AuditDetailView | null>(() => {
    if (auditType === "bom" && bom.detail) return bomDetailToView(bom.detail);
    if (auditType === "cycle_count" && cycleCount.detail)
      return cycleCountDetailToView(cycleCount.detail);
    if (auditType === "location" && location.detail)
      return locationDetailToView(location.detail);
    if (auditType === "free_stock" && fourthAxis.detail)
      return fourthAxisDetailToView(fourthAxis.detail);
    return null;
  }, [
    auditType,
    bom.detail,
    cycleCount.detail,
    location.detail,
    fourthAxis.detail,
  ]);

  return {
    view,
    loading: source?.loading ?? false,
    error: source
      ? source.error
      : "Detail view is not available for this audit type yet.",
  };
}

import type { AuditDetailView } from "../../types/auditDetail";
import type { FourthAxisReconDetail } from "../../types/reconciliation";

export function fourthAxisDetailToView(
  detail: FourthAxisReconDetail,
): AuditDetailView {
  return {
    auditNo: detail.auditNo,
    auditName: detail.auditName,
    status: detail.status,
    operatorName: detail.operatorName,
    createdByName: detail.createdByName,
    createdAt: detail.createdAt,
    sourceFile: detail.fileName,
    totalLocations: 0,
    totalItems: detail.expectedTagCount,
    itemsLabel: "Total Tags",
    extraFields: [],
    downloadedAt: detail.downloadedAt,
    startedAt: detail.startedAt ?? null,
    submittedAt: detail.submittedAt,
    rows: [],
    locationUploads: null,
  };
}

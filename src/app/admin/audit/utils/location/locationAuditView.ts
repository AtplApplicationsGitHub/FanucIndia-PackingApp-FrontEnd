import type { AuditDetailView } from "../../types/auditDetail";
import type { LocationAuditDetail } from "../../types/locationAudit";

const latest = (dates: (string | null)[]) =>
  dates.reduce<string | null>(
    (max, d) => (d && (!max || d > max) ? d : max),
    null,
  );

const earliest = (dates: (string | null)[]) =>
  dates.reduce<string | null>(
    (min, d) => (d && (!min || d < min) ? d : min),
    null,
  );

export function locationDetailToView(
  detail: LocationAuditDetail,
): AuditDetailView {
  const allUploaded =
    detail.bins.length > 0 && detail.bins.every((bin) => bin.uploadedAt);
  const downloadedAt = earliest(detail.bins.map((bin) => bin.downloadedAt));

  return {
    auditNo: detail.auditNo,
    auditName: detail.auditName,
    status: detail.status,
    // One audit has one operator per bin, so show every distinct operator
    operatorName: Array.from(
      new Set(detail.bins.map((bin) => bin.operatorName).filter(Boolean)),
    ).join(", "),
    createdByName: detail.createdByName,
    createdAt: detail.createdAt,
    sourceFile: detail.fileName,
    totalLocations: detail.bins.length,
    totalItems: detail.bins.reduce(
      (total, bin) => total + bin.expectedOrders.length,
      0,
    ),
    itemsLabel: "Total SOs",
    extraFields: [{ label: "Plant Code", value: detail.plantCode }],
    // The first download moves Location Audit to In Progress.
    downloadedAt,
    startedAt: earliest(detail.bins.map((bin) => bin.startedAt ?? null)),
    submittedAt: allUploaded
      ? latest(detail.bins.map((bin) => bin.uploadedAt))
      : null,
    rows: detail.bins.flatMap((bin) =>
      bin.expectedOrders.map((order) => ({
        storage: bin.storageBin,
        masterBarcode: bin.masterBarcode,
        materialCode: order.soNo,
        quantity: 1,
        excelRow: order.id,
        operator: bin.operatorName,
        ydNumber: order.ydNumber,
      })),
    ),
    locationUploads: detail.bins.map((bin, index) => ({
      sequenceNo: index + 1,
      storageBin: bin.storageBin,
      masterBarcode: bin.masterBarcode,
      expectedMaterials: bin.expectedOrders.length,
      completedAt: bin.uploadedAt,
      uploadedAt: bin.uploadedAt,
    })),
  };
}

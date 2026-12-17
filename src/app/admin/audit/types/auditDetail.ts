import type { AuditRow } from "./audit";

/** One audit (any type) in the shape the audit detail page needs - built by utils/auditDetailView.ts */
export type AuditDetailView = {
  auditNo: string;
  auditName: string;
  status: string;
  operatorName: string;
  createdByName: string;
  createdAt: string;
  sourceFile: string;
  totalLocations: number;
  totalItems: number;
  itemsLabel: string;
  extraFields: { label: string; value: string }[];
  issueDateRange?: { from: string; to: string };
  downloadedAt: string | null;
  startedAt: string | null;
  submittedAt: string | null;
  rows: AuditRow[];
  locationUploads: AuditLocationUpload[] | null;
};

export type AuditLocationUpload = {
  sequenceNo: number;
  storageBin: string;
  masterBarcode?: string;
  expectedMaterials: number;
  completedAt: string | null;
  uploadedAt: string | null;
};

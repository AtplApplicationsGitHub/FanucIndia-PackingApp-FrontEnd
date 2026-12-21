export type AuditType = "cycle_count" | "bom" | "location" | "free_stock";

export type AuditRow = {
  storage: string;
  masterBarcode?: string;
  materialCode: string;
  quantity: number;
  excelRow: number;
  operator?: string;
  ydNumber?: string | null;
};
export type BomAudit = {
  id: number;
  auditNo: string;
  auditName: string;
  fileName: string;
  status: string;
  operatorId: number;
  operatorName: string;
  totalLocations: number;
  totalMaterials: number;
  createdByName: string;
  createdAt: string;
  totalRows: number;
  mergedRows: number;
  // Stage B - handheld timeline (null until it happens)
  downloadedAt?: string | null;
  startedAt?: string | null;
  completedAt?: string | null;
  submittedAt?: string | null;
  /** Audits created from the same uploaded file share this id (one audit per operator) */
  uploadBatchId?: string | null;
  /** Report Excel saved on the SFTP server after submit (null until the upload worked) */
  reportPath?: string | null;
  reportGeneratedAt?: string | null;
};
export type BomAuditStatus =
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "RECONCILIATION_PENDING"
  | "CLOSED";

export type AuditStatus = BomAuditStatus;

export type AuditStatusOption = {
  value: BomAuditStatus;
  label: string;
  canReassign: boolean;
  canDelete: boolean;
};

export type BomAuditSummary = Omit<BomAudit, "totalRows" | "mergedRows">;

export type CreateBomAuditResult = {
  auditName: string;
  uploadBatchId: string;
  totalLocations: number;
  totalMaterials: number;
  totalRows: number;
  mergedRows: number;
  audits: BomAuditSummary[];
};

export type BomAuditPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type AuditPagination = BomAuditPagination;

export type AuditListRow = {
  issueFromDate?: string | null;
  issueToDate?: string | null;
  auditType: string;
  id: number;
  auditNo: string;
  auditName: string;
  status: AuditStatus | string;
  statusLabel: string;
  /** Null when Location Audit bins have multiple operators or the user was removed. */
  operatorId: number | null;
  operatorName: string;
  storageBinCount: number;
  storageBins: { sequenceNo: number; storageBin: string }[];
  createdByName: string;
  createdAt: string;
  actions: {
    canReassign: boolean;
    canDelete: boolean;
    canDownloadReport: boolean;
  };
  details: Record<string, unknown>;
};
export type AuditOperator = {
  hasModuleAccess?: boolean;
  id: number;
  name: string;
  email: string;
};

export type AuditListParams = {
  page: number;
  limit: number;
  search: string;
  status: AuditStatus | "ALL" | "";
  fromDate?: string;
  toDate?: string;
};

export type BomAuditMaterial = {
  id: number;
  materialCode: string;
  expectedQty: number;
};

export type BomAuditLocation = {
  id: number;
  sequenceNo: number;
  storageBin: string;
  expectedMaterials: number;
  verifiedAt?: string | null;
  uploadedAt?: string | null;
  materials: BomAuditMaterial[];
};

export type BomAuditPreview = {
  fileName: string;
  totalLocations: number;
  totalMaterials: number;
  totalRows: number;
  mergedRows: number;
  locations: {
    storageBin: string;
    operatorId: number | null;
    operatorName: string | null;
    materials: { materialCode: string; expectedQty: number }[];
  }[];
};

export type BomAuditDetail = BomAuditSummary & {
  updatedAt: string;
  uploadedLocations?: number;
  locations: BomAuditLocation[];
};

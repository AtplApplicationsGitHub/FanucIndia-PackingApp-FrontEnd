export type LocationAuditPreview = {
  fileName: string;
  plantCode: string;
  uploadedRows: number;
  storageBinCount: number;
  expectedOrderCount: number;
  canAssign: boolean;
  canRelease: boolean;
  errors: { rowNumber: number; storageBin: string; errors: string[] }[];
  bins: {
    storageBin: string;
    masterBarcode: string | null;
    operatorId: number | null;
    operatorName: string | null;
    expectedOrders: {
      rowNumber: number;
      soNo: string;
      ydNumber: string | null;
    }[];
    issues: string[];
  }[];
};

export type CreateLocationAuditInput = {
  file: File;
  auditName: string;
  plantCode: string;
  binOperators?: { storageBin: string; operatorId: number }[];
};

export type CreateLocationAuditResult = {
  id: number;
  auditNo: string;
  auditName: string;
  plantCode: string;
  status: string;
  storageBinCount: number;
  expectedOrderCount: number;
};
export type LocationAuditDetail = {
  id: number;
  auditNo: string;
  auditName: string;
  plantCode: string;
  fileName: string;
  status: string;
  createdByName: string;
  createdAt: string;
  bins: {
    id: number;
    storageBin: string;
    masterBarcode: string;
    operatorId: number | null;
    operatorName: string;
    downloadedAt: string | null;
    startedAt?: string | null;
    uploadedAt: string | null;
    expectedOrders: {
      id: number;
      rowNumber: number;
      soNo: string;
      ydNumber: string | null;
    }[];
  }[];
};

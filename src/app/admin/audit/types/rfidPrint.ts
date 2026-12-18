type RfidPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type RfidPrintHistory = {
  jobId: string;
  status: "PENDING" | "SENT" | "FAILED" | "UNKNOWN";
  error: string | null;
  quantity: number;
  printedBy: string | null;
  printedAt: string | null;
  printerId: number;
  attemptedAt: string;
  completedAt: string | null;
};

export type RfidPrintRow = {
  id: number;
  tagName: string;
  tagNumber: string;
  tagId: string;
  printedBy: string | null;
  printedAt: string | null;
};

export type RfidTagInput = {
  tagName: string;
  tagNumber: string;
};

export type RfidExcelColumn = {
  index: number;
  label: string;
};

export type RfidExcelData = {
  file: File;
  fileName: string;
  columns: RfidExcelColumn[];
  rows: string[][];
};
export type RfidImportMapping = {
  displayTextColumn: number;
  tagNumberColumn: number;
};

export type RfidPendingImport = RfidImportMapping & {
  file: File;
  rowCount: number;
};

export type RfidApiRow = {
  id: number;
  displayText: string | null;
  tagNumber: string;
  tagId: string;
  printedBy: string | null;
  printedAt: string | null;
};

export type RfidListResponse = {
  data: RfidApiRow[];
  pagination: RfidPagination;
};

export type RfidImportResponse = {
  importedCount: number;
  rowIds: number[];
  print: {
    status: "SENT" | "FAILED" | "UNKNOWN";
    message?: string | null;
    error?: string | null;
  } | null;
};
export type RfidCreateResponse = RfidApiRow;

export type RfidPrintResponse = {
  jobId: string;
  printerId: number;
  quantity: number;
  totalLabels: number;
  status: "SENT" | "FAILED" | "UNKNOWN";
  error?: string | null;
  message?: string | null;
};

export type RfidLogsResponse = {
  data: RfidPrintHistory[];
  pagination: RfidPagination;
};

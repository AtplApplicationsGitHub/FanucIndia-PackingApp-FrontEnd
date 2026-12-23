export type IbdUpload = {
  id: number;
  fileName: string;
  uploadedById: number;
  uploadedByName: string;
  uploadedAt: string;
  rowCount: number;
  invoiceNumbers?: string[];
  printedBy: string | null;
  printedAt: string | null;
  printStatus: IbdFilePrintStatus;
  canPrint: boolean;
  printHistory: IbdPrintHistory[];
};
export type IbdPrintHistory = {
  status: "PENDING" | "SENT" | "FAILED" | "UNKNOWN";
  error: string | null;
  printedBy: string;
  printedAt: string | null;
  attemptedAt: string;
  completedAt: string | null;
};
export type IbdRow = {
  id: number;
  uploadId: number;
  rowNumber: number;
  inboundDelivery: string | null;
  materialNumber: string | null;
  materialDescription: string | null;
  customerName: string | null;
  customerM: string | null;
  filPurchase: string | null;
  fjOaNumber: string | null;
  fjInvoice: string | null;
  invoiceDate: string | null;
  caseNumber: string | null;
  filSoNumber: string | null;
  weightKg: string | null;
  filPoDate: string | null;
  refill: string | null;
  printedBy: string | null;
  printedAt: string | null;
  printHistory: IbdPrintHistory[];
};
export type IbdPrintFilter = "ALL" | "PRINTED" | "NOT_PRINTED";

export type IbdListParams = {
  page: number;
  limit: number;
  search: string;
  uploadedDate: string;
  printFilter: IbdPrintFilter;
};

export type IbdRowsParams = {
  page: number;
  limit: number;
  search: string;
  printFilter: IbdPrintFilter;
};
export type IbdPrinter = {
  id: number;
  name: string;
};

export type IbdPrintMode = "ALL" | "SELECTED";

export type IbdFilePrintStatus = "NOT_PRINTED" | "PENDING" | "SENT" | "UNKNOWN";

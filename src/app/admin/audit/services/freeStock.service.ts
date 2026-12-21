import { API, fetchWithAuth } from "@/common/lib/endpoints";
import type {
  BulkReservationPreview,
  BulkReservationResult,
  FreeStockFilters,
  FreeStockDetailResponse,
  FreeStockHistory,
  FreeStockList,
  FreeStockPagination,
  FreeStockRow,
  FreeStockRecipient,
  FreeStockUpload,
  ReservationLine,
  SelectedReservationLine,
  ReservationPreview,
  StockPreview,
  FreeStockDistinctSoResponse,
  FreeStockTransferExpectedOwner,
} from "../types/freeStock";
import { checked } from "../utils/free-stock/freeStockErrors";

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  // Sends the req to the BE
  const response = await checked(
    await fetchWithAuth(url, { cache: "no-store", ...options }),
  );
  return response.json() as Promise<T>;
}

// Provides the req configuration
const post = (body: unknown): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

// For excel files
function form(file: File, complete = false): FormData {
  const body = new FormData();
  body.set("file", file);
  if (complete) body.set("confirmFullSnapshot", "true");
  return body;
}

export const freeStockApi = {
  previewActivity: (stockItemIds: string, signal: AbortSignal) =>
    request<{ stockItemIds: number[]; staleStockItemIds?: number[] }>(
      API.FREE_STOCK.PREVIEW_ACTIVITY(stockItemIds),
      { signal },
    ),
  cancelPreviewActivity: async (previewId: string) => {
    await checked(
      await fetchWithAuth(API.FREE_STOCK.CANCEL_PREVIEW_ACTIVITY(previewId), {
        method: "DELETE",
        keepalive: true,
      }),
    );
  },
  recipients: (signal: AbortSignal, search?: string) =>
    request<{ data: FreeStockRecipient[] }>(
      search === undefined
        ? API.FREE_STOCK.RECIPIENTS
        : `${API.FREE_STOCK.RECIPIENTS}?${new URLSearchParams({ search })}`,
      { signal },
    ),
  transfer: (
    reservationIds: number[],
    recipientId: number,
    expectedOwners: FreeStockTransferExpectedOwner[],
  ) =>
    request<{
      message: string;
      data: { transferredRows: number };
    }>(
      API.FREE_STOCK.TRANSFER,
      post({
        reservationIds,
        recipientId,
        expectedOwners,
      }),
    ),
  previewSelected: (lines: SelectedReservationLine[], ownerId?: number) =>
    request<{ data: BulkReservationPreview }>(
      API.FREE_STOCK.SELECTED_PREVIEW,
      post({ lines, ownerId }),
    ),
  confirmSelected: (
    lines: SelectedReservationLine[],
    previewToken: string,
    ownerId?: number,
  ) =>
    request<{ message: string; data: BulkReservationResult }>(
      API.FREE_STOCK.SELECTED_CONFIRM,
      post({ lines, previewToken, ownerId }),
    ),
  previewBulk: (file: File, ownerId?: number) => {
    const body = form(file);
    if (ownerId !== undefined) body.set("ownerId", String(ownerId));
    return request<{ data: BulkReservationPreview }>(
      API.FREE_STOCK.BULK_PREVIEW,
      {
        method: "POST",
        body,
      },
    );
  },
  confirmBulk: (
    file: File,
    preview: BulkReservationPreview,
    ownerId?: number,
  ) => {
    const body = form(file);
    if (ownerId !== undefined) body.set("ownerId", String(ownerId));
    body.set("previewToken", preview.previewToken ?? "");
    return request<{ message: string; data: BulkReservationResult }>(
      API.FREE_STOCK.BULK_CONFIRM,
      { method: "POST", body },
    );
  },
  // fetches the stock records
  list: (filters: FreeStockFilters, signal?: AbortSignal) =>
    request<FreeStockList>(API.FREE_STOCK.STOCKS(filters), { signal }),
  // Distinct SO count
  distinctSo: (
    params: {
      page?: number;
      limit?: number;
      search?: string;
      zoneId?: number;
      reservedDays?: string;
    } = {},
    signal?: AbortSignal,
  ) =>
    request<FreeStockDistinctSoResponse>(API.FREE_STOCK.DISTINCT_SO(params), {
      signal,
    }),
  // Download one SO's rows as Excel - ADMIN
  exportSo: async (soNumber: string): Promise<Blob> => {
    const response = await checked(
      await fetchWithAuth(API.FREE_STOCK.DISTINCT_SO_EXPORT(soNumber), {
        cache: "no-store",
      }),
    );
    return response.blob();
  },
  viewSo: (soNumber: string, page = 1, limit = 10, signal?: AbortSignal) =>
    request<{
      data: FreeStockRow[];
      pagination: FreeStockPagination;
    }>(API.FREE_STOCK.DISTINCT_SO_DETAILS(soNumber, page, limit), { signal }),

  releaseSo: (soNumber: string) =>
    request<{
      message: string;
      data: { releasedRows: number };
    }>(API.FREE_STOCK.DISTINCT_SO_RELEASE, post({ soNumber })),
  // View details
  detail: (id: number, signal?: AbortSignal, reservationId?: number) =>
    request<FreeStockDetailResponse>(
      API.FREE_STOCK.STOCK_BY_ID(id) +
        (reservationId === undefined ? "" : `?reservationId=${reservationId}`),
      { signal },
    ),
  // reservation history
  history: (id: number, page: number, signal?: AbortSignal) =>
    request<{ data: FreeStockHistory[]; pagination: FreeStockPagination }>(
      API.FREE_STOCK.RESERVATION_HISTORY(id, page),
      { signal },
    ),
  // Stock upload history
  uploads: (page: number, signal?: AbortSignal) =>
    request<{ data: FreeStockUpload[]; pagination: FreeStockPagination }>(
      API.FREE_STOCK.UPLOADS(page),
      { signal },
    ),
  // Excel upload preview - ADMIN
  previewStock: (file: File) =>
    request<{ data: StockPreview }>(API.FREE_STOCK.PREVIEW_STOCK, {
      method: "POST",
      body: form(file),
    }),
  // Excel upload confirm - ADMIN
  uploadStock: (file: File, preview: StockPreview, skipInvalidRows = false) => {
    const body = form(file, true);
    body.set("previewToken", preview.previewToken);
    body.set("skipInvalidRows", String(skipInvalidRows));
    return request<{ message: string; data: FreeStockUpload }>(
      API.FREE_STOCK.UPLOAD_STOCK,
      { method: "POST", body },
    );
  },
  previewReservation: (file: File) =>
    request<{ data: ReservationPreview }>(API.FREE_STOCK.PREVIEW_RESERVATION, {
      method: "POST",
      body: form(file),
    }),
  uploadReservation: (file: File) =>
    request<{ message: string }>(API.FREE_STOCK.UPLOAD_RESERVATIONS, {
      method: "POST",
      body: form(file),
    }),
  reserve: (lines: ReservationLine[]) =>
    request<{ message: string }>(API.FREE_STOCK.RESERVE, post({ lines })),
  // Release single or multiple reserved stock items for ADMIN and SALES.
  release: (reservationIds: number[]) =>
    request<{ message: string }>(
      API.FREE_STOCK.RELEASE,
      post({ reservationIds }),
    ),
};

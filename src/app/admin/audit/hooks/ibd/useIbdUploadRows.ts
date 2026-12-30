"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { API, fetchWithAuth } from "@/common/lib/endpoints";
import { showGlobalMessage } from "../../utils/shared/auditEvents";
import { ibdError } from "./useIbdUploads";
import type { AuditPagination } from "../../types/audit";
import type { IbdRow, IbdRowsParams, IbdUpload } from "../../types/ibd";

const EMPTY_PAGINATION: AuditPagination = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
};

export function useIbdUploadRows(uploadId: number) {
  const [params, setParams] = useState<IbdRowsParams>({
    page: 1,
    limit: 10,
    search: "",
    printFilter: "NOT_PRINTED",
  });
  const [upload, setUpload] = useState<IbdUpload | null>(null);
  const [rows, setRows] = useState<IbdRow[]>([]);
  const [pagination, setPagination] =
    useState<AuditPagination>(EMPTY_PAGINATION);
  const [loading, setLoading] = useState(true);
  // Selected row ids are kept across pages
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [selectingAll, setSelectingAll] = useState(false);
  const controllerRef = useRef<AbortController | null>(null);

  const fetchRows = useCallback(
    async (p: IbdRowsParams) => {
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;
      setLoading(true);
      try {
        const qs = new URLSearchParams({
          page: String(p.page),
          limit: String(p.limit),
        });
        if (p.search) qs.set("search", p.search);
        if (p.printFilter !== "ALL") {
          qs.set("printFilter", p.printFilter);
        }
        const res = await fetchWithAuth(
          `${API.IBD_PRINT.UPLOAD_BY_ID(uploadId)}?${qs}`,
          { signal: controller.signal },
        );
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(ibdError(json, "Failed to load rows."));
        if (controller.signal.aborted) return;

        setUpload(json.upload ?? null);
        setRows(json.data ?? []);
        setPagination(json.pagination ?? EMPTY_PAGINATION);
        if ((json.data ?? []).length === 0 && p.page > 1) {
          setParams((prev) => ({
            ...prev,
            page: 1,
          }));
        }
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return;
        setRows([]);
        showGlobalMessage(
          e instanceof Error ? e.message : "Failed to load rows.",
          "error",
        );
      } finally {
        if (controllerRef.current === controller) setLoading(false);
      }
    },
    [uploadId],
  );

  useEffect(() => {
    if (Number.isInteger(uploadId) && uploadId > 0) void fetchRows(params);
  }, [params, fetchRows, uploadId]);

  useEffect(() => () => controllerRef.current?.abort(), []);

  const updateParams = useCallback(
    (next: Partial<IbdRowsParams>) =>
      setParams((prev) => ({ ...prev, ...next })),
    [],
  );

  const toggleRow = (id: number) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  // Header checkbox: select / unselect every row on the current page
  const togglePage = () =>
    setSelected((prev) => {
      const next = new Set(prev);
      const allSelected = rows.length > 0 && rows.every((r) => next.has(r.id));
      rows.forEach((r) => (allSelected ? next.delete(r.id) : next.add(r.id)));
      return next;
    });

  const clearSelection = () => setSelected(new Set());
  const selectAll = async () => {
    setSelectingAll(true);

    try {
      const res = await fetchWithAuth(API.IBD_PRINT.PRINT_DATA(uploadId), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          rowIds: [],
        }),
      });

      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(ibdError(json, "Failed to select all rows."));
      }

      if (!Array.isArray(json.data)) {
        throw new Error("Invalid row data.");
      }

      setSelected(new Set<number>(json.data.map((row: IbdRow) => row.id)));
    } catch (e) {
      showGlobalMessage(
        e instanceof Error ? e.message : "Failed to select all rows.",
        "error",
      );
    } finally {
      setSelectingAll(false);
    }
  };

  return {
    upload,
    rows,
    pagination,
    params,
    loading,
    selected,
    updateParams,
    toggleRow,
    togglePage,
    clearSelection,
    selectingAll,
    selectAll,
    refresh: () => fetchRows(params),
  };
}

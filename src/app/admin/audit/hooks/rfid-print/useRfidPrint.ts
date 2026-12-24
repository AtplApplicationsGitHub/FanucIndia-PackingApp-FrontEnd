"use client";

import { useEffect, useState } from "react";

import { API, fetchWithAuth } from "@/common/lib/endpoints";
import { getISTDateKey } from "@/common/utils/dateTime";

import { readRfidResponse } from "../../utils/rfid-print/rfidApi";
import { showGlobalMessage } from "../../utils/shared/auditEvents";

import type { RfidPrintRow, RfidListResponse } from "../../types/rfidPrint";

export function useRfidPrint() {
  const [rows, setRows] = useState<RfidPrintRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const [selected, setSelected] = useState<number[]>([]);

  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState(() => getISTDateKey(new Date()));
  const [toDate, setToDate] = useState(() => getISTDateKey(new Date()));

  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);

  const [refreshKey, setRefreshKey] = useState(0);

  // GET RFID records
  useEffect(() => {
    const controller = new AbortController();

    const loadRows = async () => {
      setLoading(true);

      try {
        const params = new URLSearchParams({
          page: String(page + 1),
          limit: String(size),
        });

        if (search.trim()) {
          params.set("search", search.trim());
        }

        if (fromDate) {
          params.set("fromDate", fromDate);
        }

        if (toDate) {
          params.set("toDate", toDate);
        }

        const response = await fetchWithAuth(
          `${API.RFID_TAG_PRINT.LIST}?${params.toString()}`,
          {
            method: "GET",
            signal: controller.signal,
          },
        );

        const result = await readRfidResponse<RfidListResponse>(response, "Failed to load RFID tags.");

        if (controller.signal.aborted) return;

        setRows(
          result.data.map((row) => ({
            id: row.id,
            tagName: row.displayText ?? "",
            tagNumber: row.tagNumber,
            tagId: row.tagId,
            printedBy: row.printedBy,
            printedAt: row.printedAt,
          })),
        );

        setTotal(result.pagination.total);
        const lastPage = Math.max(0, Math.ceil(result.pagination.total / size) - 1);
        if (page > lastPage) setPage(lastPage);
      } catch (error) {
        if (controller.signal.aborted) return;

        setRows([]);
        setTotal(0);

        showGlobalMessage(
          error instanceof Error ? error.message : "Failed to load RFID tags.",
          "error",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void loadRows();

    return () => controller.abort();
  }, [page, size, search, fromDate, toDate, refreshKey]);

  // Refresh table after import
  const refresh = () => {
    setRefreshKey((previous) => previous + 1);
  };

  // Refresh and display newly imported records
  const refreshAfterImport = () => {
    setSearch("");
    setFromDate("");
    setToDate("");
    setPage(0);

    refresh();
  };

  // Individual checkbox selection
  const toggleRow = (id: number) => {
    setSelected((previous) =>
      previous.includes(id)
        ? previous.filter((value) => value !== id)
        : [...previous, id],
    );
  };

  // Select all records on current page
  const togglePage = (checked: boolean) => {
    const pageIds = rows.map((row) => row.id);

    setSelected((previous) =>
      checked
        ? Array.from(new Set([...previous, ...pageIds]))
        : previous.filter((id) => !pageIds.includes(id)),
    );
  };

  const clearSelection = () => {
    setSelected([]);
  };

  const removeSelection = (ids: number[]) => {
    const removed = new Set(ids);
    setSelected((previous) => previous.filter((id) => !removed.has(id)));
  };

  const changeSearch = (value: string) => {
    setSearch(value);
    setPage(0);
  };

  const changeFromDate = (value: string) => {
    setFromDate(value);
    setPage(0);
  };

  const changeToDate = (value: string) => {
    setToDate(value);
    setPage(0);
  };

  const changeSize = (value: number) => {
    setSize(value);
    setPage(0);
  };

  return {
    rows,
    total,
    loading,
    selected,
    search,
    fromDate,
    toDate,
    page,
    size,
    refresh,
    refreshAfterImport,
    toggleRow,
    togglePage,
    clearSelection,
    removeSelection,
    setPage,
    changeSearch,
    changeFromDate,
    changeToDate,
    changeSize,
  };
}

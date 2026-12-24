"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { API, fetchWithAuth } from "@/common/lib/endpoints";
import { getISTDateKey } from "@/common/utils/dateTime";
import { showGlobalMessage } from "../../utils/shared/auditEvents";
import type { AuditPagination } from "../../types/audit";
import type { IbdListParams, IbdUpload } from "../../types/ibd";

const EMPTY_PAGINATION: AuditPagination = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
};

export function ibdError(json: any, fallback: string): string {
  const lines: string[] = [];
  if (Array.isArray(json?.message)) lines.push(...json.message.map(String));
  else if (json?.message) lines.push(String(json.message));

  const d = json?.details;
  if (d?.missingHeaders?.length) {
    lines.push(`Missing: ${d.missingHeaders.join(", ")}`);
  }
  if (d?.unexpectedHeaders?.length) {
    lines.push(`Unexpected: ${d.unexpectedHeaders.join(", ")}`);
  }
  if (d?.duplicateHeaders?.length) {
    lines.push(`Duplicate: ${d.duplicateHeaders.join(", ")}`);
  }
  return lines.join("\n") || fallback;
}

export function useIbdUploads() {
  const [params, setParams] = useState<IbdListParams>(() => ({
    page: 1,
    limit: 10,
    search: "",
    uploadedDate: getISTDateKey(new Date()),
    printFilter: "ALL",
  }));
  const [searchInput, setSearchInput] = useState("");
  const [restored, setRestored] = useState(false);
  const [uploads, setUploads] = useState<IbdUpload[]>([]);
  const [pagination, setPagination] =
    useState<AuditPagination>(EMPTY_PAGINATION);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const controllerRef = useRef<AbortController | null>(null);

  const fetchList = useCallback(async (p: IbdListParams) => {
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
      if (p.uploadedDate) {
        qs.set("uploadedDate", p.uploadedDate);
      }
      if (p.printFilter !== "ALL") {
        qs.set("printFilter", p.printFilter);
      }
      const res = await fetchWithAuth(`${API.IBD_PRINT.UPLOADS}?${qs}`, {
        signal: controller.signal,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(ibdError(json, "Failed to load uploads."));
      if (controller.signal.aborted) return;

      const list: IbdUpload[] = json.data ?? [];
      const meta: AuditPagination = json.pagination ?? EMPTY_PAGINATION;
      setUploads(list);
      setPagination(meta);

      if (list.length === 0 && p.page > 1) {
        setParams((prev) => ({
          ...prev,
          page: 1,
        }));
      }
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setUploads([]);
      showGlobalMessage(
        e instanceof Error ? e.message : "Failed to load uploads.",
        "error",
      );
    } finally {
      if (controllerRef.current === controller) setLoading(false);
    }
  }, []);

  // Restore list state from the browser history entry when returning from View.
  useEffect(() => {
    const qs = new URLSearchParams(window.location.search);
    const page = Number(qs.get("page"));
    const limit = Number(qs.get("limit"));
    const search = qs.get("search") ?? "";
    const uploadedDate = qs.get("uploadedDate");
    const printFilter = qs.get("printFilter");

    setParams((prev) => ({
      ...prev,
      page: Number.isInteger(page) && page > 0 && page <= 10000000 ? page : 1,
      limit: [10, 20, 50, 100].includes(limit) ? limit : 10,
      search,
      uploadedDate: uploadedDate ?? prev.uploadedDate,
      printFilter:
        printFilter === "PRINTED" || printFilter === "NOT_PRINTED"
          ? printFilter
          : "ALL",
    }));
    setSearchInput(qs.get("searchInput") ?? search);
    setRestored(true);
  }, []);

  useEffect(() => {
    if (!restored) return;
    void fetchList(params);
  }, [params, fetchList, restored]);

  useEffect(() => () => controllerRef.current?.abort(), []);

  const updateParams = useCallback(
    (next: Partial<IbdListParams>) =>
      setParams((prev) => ({ ...prev, ...next })),
    [],
  );

  // BE reads the whole file and saves it in one step (no preview step)
  const upload = async (file: File) => {
    setUploading(true);
    try {
      const body = new FormData();
      body.set("file", file);
      const res = await fetchWithAuth(API.IBD_PRINT.UPLOADS, {
        method: "POST",
        body,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(ibdError(json, "Failed to upload file."));

      showGlobalMessage(
        `${file.name} uploaded (${json.rowCount ?? 0} rows).`,
        "success",
      );
      setParams((prev) => ({
        ...prev,
        page: 1,
        search: "",
        uploadedDate: "",
        printFilter: "NOT_PRINTED",
      }));
      setSearchInput("");
    } catch (e) {
      showGlobalMessage(
        e instanceof Error ? e.message : "Failed to upload file.",
        "error",
      );
    } finally {
      setUploading(false);
    }
  };

  return {
    uploads,
    pagination,
    params,
    searchInput,
    setSearchInput,
    loading,
    uploading,
    updateParams,
    refresh: () => fetchList(params),
    upload,
  };
}

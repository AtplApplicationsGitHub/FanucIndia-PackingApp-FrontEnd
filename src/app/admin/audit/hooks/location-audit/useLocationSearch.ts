"use client";

import { useEffect, useState } from "react";
import { API, fetchWithAuth } from "@/common/lib/endpoints";

export function useLocationSearch<T>(
  resource: "plants" | "operators",
  operatorAuditType?: "FREE_STOCK",
) {
  const isPlantList = resource === "plants";
  const [query, setQuery] = useState("");
  const [options, setOptions] = useState<T[]>([]);
  const [loading, setLoading] = useState(isPlantList);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!isPlantList && query.length < 3) return;
    const controller = new AbortController();
    const { signal } = controller;
    const timer = window.setTimeout(async () => {
      try {
        const params = new URLSearchParams({ search: query });
        if (operatorAuditType) {
          params.set("auditType", operatorAuditType);
          params.set("includeIneligible", "true");
        }
        const endpoint = operatorAuditType ? API.AUDIT.OPERATORS : `${API.LOCATION_AUDIT.BASE}/${resource}`;
        const response = await fetchWithAuth(
          `${endpoint}?${params}`,
          { signal },
        );
        if (!response.ok) throw new Error();
        const result = await response.json();
        if (!signal.aborted) setOptions(result.data ?? []);
      } catch {
        if (!signal.aborted) setFailed(true);
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    }, isPlantList ? 0 : 300);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [isPlantList, resource, query, operatorAuditType]);

  if (isPlantList) {
    return {
      options,
      loading,
      noOptionsText: failed ? "Unable to load plant codes." : "No plant codes found",
    };
  }

  return {
    options,
    loading,
    filterOptions: (values: T[]) => values,
    onInputChange: (_: unknown, value: string, reason: string) => {
      const next = reason === "input" ? value.trim() : "";
      if (next === query) return;
      setOptions([]);
      setFailed(false);
      setLoading(next.length >= 3);
      setQuery(next);
    },
    noOptionsText: query.length < 3
      ? "Enter 3 characters"
      : failed
        ? "Search failed. Please try again."
        : "No matches found",
  };
}

"use client";

import { useEffect, useState } from "react";
import { API, fetchWithAuth } from "@/common/lib/endpoints";
import { getBomAuditError } from "../../utils/shared/getBomAuditError";
import { AUDIT_TYPE_API } from "../../utils/shared/auditLabels";
import type { FourthAxisReconDetail } from "../../types/reconciliation";

export function useFourthAxisAuditDetail(id: number | null) {
  const [detail, setDetail] = useState<FourthAxisReconDetail | null>(null);
  const [loading, setLoading] = useState(id !== null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (id === null) {
      setDetail(null);
      setError("");
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const load = async () => {
      setLoading(true);
      setError("");
      setDetail(null);

      try {
        const res = await fetchWithAuth(
          API.AUDIT.RECONCILIATION.DETAIL(AUDIT_TYPE_API.free_stock, id),
          { signal: controller.signal },
        );

        const json = await res.json().catch(() => ({}));

        if (!res.ok) {
          throw new Error(
            getBomAuditError(json, "Failed to load fourth axis audit details."),
          );
        }

        if (!controller.signal.aborted) {
          setDetail(json.data as FourthAxisReconDetail);
        }
      } catch (e) {
        if (controller.signal.aborted) return;

        setError(
          e instanceof Error
            ? e.message
            : "Failed to load fourth axis audit details.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => controller.abort();
  }, [id]);

  return { detail, loading, error };
}

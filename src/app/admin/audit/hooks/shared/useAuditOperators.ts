"use client";

import { useEffect, useState } from "react";
import { API, fetchWithAuth } from "@/common/lib/endpoints";
import { showGlobalMessage } from "../../utils/shared/auditEvents";
import type { AuditOperator, AuditType } from "../../types/audit";
import { AUDIT_TYPE_API } from "../../utils/shared/auditLabels";

export function useAuditOperators(
  enabled: boolean,
  auditType: AuditType,
  includeIneligible = false,
) {
  const [operators, setOperators] = useState<AuditOperator[]>([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    const controller = new AbortController();
    setOperators([]);
    setLoading(true);

    (async () => {
      try {
        const params = new URLSearchParams({ auditType: AUDIT_TYPE_API[auditType] });
        if (includeIneligible) params.set("includeIneligible", "true");
        const res = await fetchWithAuth(`${API.AUDIT.OPERATORS}?${params}`, { signal: controller.signal });
        if (!res.ok) throw new Error();
        const json = await res.json();
        if (active) setOperators(json.data ?? []);
      } catch {
        if (active) showGlobalMessage("Unable to load operators.", "error");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    })();

    return () => {
      active = false;
      controller.abort();
    };
  }, [enabled, auditType, includeIneligible]);

  return { operators, loading };
}

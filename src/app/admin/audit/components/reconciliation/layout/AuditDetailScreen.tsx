"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";

import { Alert, Box, CircularProgress } from "@mui/material";

import CommonButton from "@/common/components/CommonButton";
import AuditProgressDetail from "../layout/AuditProgressDetail";
import { useAuditDetailView } from "../../../hooks/reconciliation/useAuditDetailView";
import {
  isPlanningTab,
  planningRoute,
  type PlanningTab,
} from "../../../utils/shared/auditRoutes";

export default function AuditDetailScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { auditId } = useParams<{ auditId: string }>();
  const type = searchParams.get("type");
  const id = Number(auditId);

  if (!isPlanningTab(type)) {
    return (
      <ErrorState
        message="Invalid audit link."
        onBack={() => router.push(planningRoute())}
      />
    );
  }

  return <PlanningAuditDetail auditType={type} auditId={id} />;
}

function PlanningAuditDetail({
  auditType,
  auditId,
}: {
  auditType: PlanningTab;
  auditId: number;
}) {
  const router = useRouter();
  const isValidAuditId = Number.isInteger(auditId) && auditId > 0;
  const { view, loading, error } = useAuditDetailView(
    auditType,
    isValidAuditId ? auditId : null,
  );

  const backToPlanning = () => router.push(planningRoute(auditType));

  // Check for invalid auditId or loading state
  if (!isValidAuditId) {
    return <ErrorState message="Invalid audit." onBack={backToPlanning} />;
  }

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !view) {
    return (
      <ErrorState
        message={error || "Audit not found."}
        onBack={backToPlanning}
      />
    );
  }

  return (
    <AuditProgressDetail auditType={auditType} auditId={auditId} view={view} />
  );
}

function ErrorState({
  message,
  onBack,
}: {
  message: string;
  onBack: () => void;
}) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <CommonButton sx={{ alignSelf: "flex-start" }} onClick={onBack}>
        BACK TO PLANNING
      </CommonButton>
      <Alert severity="error">{message}</Alert>
    </Box>
  );
}

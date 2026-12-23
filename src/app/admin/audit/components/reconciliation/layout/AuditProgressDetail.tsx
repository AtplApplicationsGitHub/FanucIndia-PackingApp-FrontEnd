"use client";
import { useState, type ReactNode } from "react";
import { alpha, Box, Chip, Paper, Typography } from "@mui/material";
import {
  Activity,
  CalendarPlus,
  ChevronRight,
  Download,
  Flag,
  Layers,
  Send,
  UserCheck,
  CheckCircle2,
} from "lucide-react";
import AuditTimeline, { type AuditTimelineStep } from "../layout/AuditTimeline";
import ReconciliationPanel from "../layout/ReconciliationPanel";
import { AUDIT_LABELS } from "../../../utils/shared/auditLabels";
import {
  auditStatusColor,
  auditStatusLabel,
} from "../../../utils/shared/auditStatus";
import type { AuditType } from "../../../types/audit";
import type { AuditDetailView } from "../../../types/auditDetail";
type Props = {
  auditType: AuditType;
  auditId: number;
  view: AuditDetailView;
};
const EMPTY = "—";
export default function AuditProgressDetail({
  auditType,
  auditId,
  view,
}: Props) {
  const [status, setStatus] = useState(view.status);
  const [closedAt, setClosedAt] = useState<string | null>(null);
  const [closedByName, setClosedByName] = useState<string | null>(null);
  const steps: AuditTimelineStep[] = [
    {
      key: "created",
      label: "Created",
      icon: <CalendarPlus size={18} />,
      at: view.createdAt,
      by: view.createdByName,
    },
    {
      key: "downloaded",
      label: "Downloaded",
      icon: <Download size={18} />,
      at: view.downloadedAt,
    },
    {
      key: "started",
      label: "Started",
      icon: <Flag size={18} />,
      at: view.startedAt,
      hint:
        auditType === "location"
          ? "Location Audit moves to In Progress on the first handheld download."
          : undefined,
    },
    {
      key: "submitted",
      label: "Submitted",
      icon: <Send size={18} />,
      at: view.submittedAt,
    },
    {
      key: "closed",
      label: "Closed",
      icon: <CheckCircle2 size={18} />,
      at: closedAt,
      by: closedByName,
    },
  ].map((s) => ({
    ...s,
    reached: Boolean(s.at) || (s.key === "closed" && status === "CLOSED"),
  }));
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        flex: 1,
        gap: 1.5,
        bgcolor: "background.paper",
        mt: -2,
        mb: -2,
        px: { xs: 2, md: 3 },
        pt: 1.25,
        pb: 2,
      }}
    >
      <AuditTimeline steps={steps} />
      <ReconciliationPanel
        auditType={auditType}
        auditId={auditId}
        auditStatus={status}
        pending={status === "ASSIGNED"}
        expectedLines={view.totalItems}
        onAuditStatusChange={setStatus}
        onClosedAtChange={setClosedAt}
        onClosedByNameChange={setClosedByName}
        pendingRows={view.rows}
        locationUploads={view.locationUploads}
        headerCards={
          <>
            <InfoCard icon={<Layers size={18} />} label={view.auditNo}>
              <Typography
                title={view.auditName}
                noWrap
                sx={{
                  fontSize: 14,
                  fontWeight: 700,
                  lineHeight: 1.4,
                }}
              >
                {view.auditName}
              </Typography>
              <Typography
                title={AUDIT_LABELS[auditType]}
                noWrap
                sx={{
                  fontSize: 12,
                  color: "text.secondary",
                  lineHeight: 1.3,
                }}
              >
                {AUDIT_LABELS[auditType]}
              </Typography>
            </InfoCard>
            <InfoCard icon={<Activity size={18} />} label="Status">
              <Chip
                size="small"
                label={auditStatusLabel(status)}
                color={auditStatusColor(status)}
                sx={{
                  fontWeight: 700,
                  fontSize:
                    status === "RECONCILIATION_PENDING" ? 10 : undefined,
                  height: "auto",
                  minHeight: 22,
                  maxWidth: "100%",
                  "& .MuiChip-label": {
                    whiteSpace: "normal",
                    overflow: "visible",
                    textOverflow: "clip",
                    textAlign: "center",
                    lineHeight: 1.3,
                    overflowWrap: "anywhere",
                    px: 0.75,
                    py: 0.4,
                  },
                }}
              />
            </InfoCard>
            <InfoCard
              icon={<UserCheck size={18} />}
              label="Operator Name"
              value={view.operatorName || EMPTY}
            />
          </>
        }
      />
    </Box>
  );
}

// Infocard component for displaying audit details in a card format
function InfoCard({
  icon,
  label,
  value,
  children,
  onClick,
  compact = false,
}: {
  icon: ReactNode;
  label: string;
  value?: string | number;
  children?: ReactNode;
  onClick?: () => void;
  compact?: boolean;
}) {
  const clickable = Boolean(onClick);
  return (
    <Paper
      elevation={0}
      onClick={onClick}
      role={clickable ? "button" : undefined}
      tabIndex={clickable ? 0 : undefined}
      onKeyDown={
        clickable
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick?.();
              }
            }
          : undefined
      }
      sx={(theme) => ({
        display: "flex",
        alignItems: "center",
        flexDirection: "row",
        position: "relative",
        gap: compact ? 0.75 : 1.25,
        minWidth: 0,
        minHeight: compact ? 68 : 64,
        px: compact ? 1 : 1.5,
        py: compact ? 0.75 : 1.25,
        ...(compact && clickable ? { pr: 2.75 } : {}),
        borderRadius: 2,
        border: `1px solid ${theme.palette.divider}`,
        boxShadow: "0 1px 2px rgba(16, 24, 40, 0.05)",
        bgcolor: "background.paper",
        cursor: clickable ? "pointer" : "default",
        transition: "border-color .15s, box-shadow .15s, background-color .15s",
        ...(clickable && {
          "&:hover, &:focus-visible": {
            outline: "none",
            borderColor: theme.palette.primary.main,
            bgcolor: alpha(theme.palette.primary.main, 0.12),
            boxShadow: "0 2px 8px rgba(16, 24, 40, 0.10)",
          },
        }),
      })}
    >
      <Box
        sx={{
          alignSelf: "center",
          width: compact ? 24 : 36,
          height: compact ? 24 : 36,
          flexShrink: 0,
          display: "grid",
          placeItems: "center",
          borderRadius: 1.5,
          color: "primary.contrastText",
          bgcolor: "primary.main",
        }}
      >
        {icon}
      </Box>
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography
          sx={{
            fontSize: compact ? 10 : 11,
            fontWeight: 600,
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            color: "text.secondary",
            lineHeight: 1.4,
          }}
          noWrap={!compact}
        >
          {label}
        </Typography>
        {children ?? (
          <Typography
            title={value !== undefined ? String(value) : undefined}
            sx={{
              fontSize: compact ? 12 : 14,
              fontWeight: 700,
              color: "text.primary",
              lineHeight: 1.4,
            }}
            noWrap={!compact}
          >
            {value}
          </Typography>
        )}
      </Box>
      {clickable && (
        <ChevronRight
          size={18}
          style={
            compact
              ? {
                  position: "absolute",
                  right: 6,
                  top: "50%",
                  transform: "translateY(-50%)",
                }
              : undefined
          }
        />
      )}
    </Paper>
  );
}

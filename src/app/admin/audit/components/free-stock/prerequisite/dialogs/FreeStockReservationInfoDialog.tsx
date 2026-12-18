"use client";

import { useEffect, useState } from "react";
import { Box, CircularProgress } from "@mui/material";
import { formatDateTimeIST } from "@/common/utils/dateTime";
import { freeStockApi } from "../../../../services/freeStock.service";
import type {
  FreeStockActiveReservation,
  FreeStockDetailResponse,
} from "../../../../types/freeStock";
import FreeStockDialog from "../shared/FreeStockDialog";
import FreeStockError from "../shared/FreeStockError";
import FreeStockMetricCard from "../shared/FreeStockMetricCard";
import FreeStockDataTable, {
  type FreeStockDataColumn,
} from "../shared/FreeStockDataTable";

const columns: FreeStockDataColumn<FreeStockActiveReservation>[] = [
  {
    key: "owner",
    label: "Reserved By / Zone",
    render: (entry) =>
      `${entry.reservedByName}${
        entry.reservedZoneName && entry.reservedZoneName !== "No Sales Zone"
          ? ` (${entry.reservedZoneName})`
          : ""
      }`,
  },
  {
    key: "soNumber",
    label: "SO Number",
    render: (entry) => entry.soNumber || "—",
  },
  {
    key: "reservedQty",
    label: "Reserved Qty",
    render: (entry) => entry.reservedQty,
  },
  {
    key: "reservedAt",
    label: "Reserved Date / Age",
    render: (entry) => {
      const date = formatDateTimeIST(entry.reservedAt).split(",")[0];
      return entry.reservedDays == null
        ? date
        : `${date} (${entry.reservedDays} ${entry.reservedDays === 1 ? "day" : "days"})`;
    },
  },
];

export default function FreeStockReservationInfoDialog({
  id,
  onClose,
}: {
  id: number;
  onClose: () => void;
}) {
  const [detail, setDetail] = useState<FreeStockDetailResponse | null>(null);
  const [page, setPage] = useState(0);
  const pageSize = 10;
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setBusy(true);
    setError(null);
    setDetail(null);
    setPage(0);

    void freeStockApi
      .detail(id, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;

        if (!Array.isArray(result.activeReservations)) {
          throw new Error("Reservation details are unavailable.");
        }

        setDetail(result);
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) {
          setError(
            reason instanceof Error
              ? reason
              : new Error("Unable to load reservation details."),
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false);
      });

    return () => controller.abort();
  }, [id]);

  return (
    <FreeStockDialog
      title="Reservation Details"
      maxWidth="md"
      onClose={onClose}
    >
      <FreeStockError error={error} />

      {busy && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
          <CircularProgress
            size={24}
            aria-label="Loading reservation details"
          />
        </Box>
      )}

      {detail && (
        <Box sx={{ display: "grid", gap: 1.5 }}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "repeat(1, minmax(0, 1fr))",
                sm: "repeat(2, minmax(0, 1fr))",
                md: "repeat(5, minmax(0, 1fr))",
              },
              gap: 1,
              "& .MuiPaper-root p:first-of-type": {
                fontSize: 11,
                fontWeight: 700,
                color: "text.primary",
                letterSpacing: "0.04em",
                lineHeight: 1.4,
                mb: 0.25,
              },
              "& .MuiPaper-root p:last-of-type": {
                fontSize: 14,
                fontWeight: 500,
                color: "text.primary",
                lineHeight: 1.4,
              },
              "& .MuiPaper-root p:last-of-type span": {
                fontSize: "inherit",
                fontWeight: "inherit",
              },
            }}
          >
            <FreeStockMetricCard
              title="Material"
              value={detail.data.materialCode}
            />
            <FreeStockMetricCard title="Batch" value={detail.data.batch} />
            <FreeStockMetricCard
              title="Stock Qty"
              value={detail.data.stockQty}
            />
            <FreeStockMetricCard
              title="Total Reserved Qty"
              value={detail.data.totalReservedQty}
            />
            <FreeStockMetricCard
              title="Available Qty"
              value={detail.data.unreservedQty}
            />
          </Box>

          <Box
            sx={{
              minWidth: 0,
              "& .MuiTableHead-root .MuiTableCell-root": {
                height: 28,
                py: 0.25,
                lineHeight: 1.3,
              },
              // Four equal columns on sm and up
              "& .MuiTable-root": {
                tableLayout: { sm: "fixed" },
              },
              "& .MuiTableHead-root .MuiTableCell-root, & .MuiTableBody-root .MuiTableCell-root":
                {
                  width: { sm: "25%" },
                },
            }}
          >
            <FreeStockDataTable
              columns={columns}
              rows={detail.activeReservations.slice(
                page * pageSize,
                (page + 1) * pageSize,
              )}
              rowKey={(entry) => entry.id}
              stackBelow="sm"
              emptyText="No active reservations."
              pagination={{
                count: detail.activeReservations.length,
                page,
                size: pageSize,
                onPage: setPage,
              }}
            />
          </Box>
        </Box>
      )}
    </FreeStockDialog>
  );
}

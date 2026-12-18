"use client";

import { useState } from "react";
import { Box, Typography } from "@mui/material";

import CommonButton from "@/common/components/CommonButton";
import { freeStockApi } from "../../../../services/freeStock.service";

import FreeStockError from "../shared/FreeStockError";
import FreeStockDialog from "../shared/FreeStockDialog";
import FreeStockDataTable from "../shared/FreeStockDataTable";
import { formatDateIST } from "@/common/utils/dateTime";
import type { FreeStockRole, FreeStockRow } from "../../../../types/freeStock";
const PAGE_SIZE = 5;

export default function FreeStockReleaseDialog({
  role,
  rows,
  onClose,
  onSuccess,
  onChanged,
}: {
  role: FreeStockRole;
  rows: FreeStockRow[];
  onClose: () => void;
  onSuccess: (message: string) => void;
  onChanged: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [page, setPage] = useState(0);

  const submit = async () => {
    if (busy) return;

    setBusy(true);
    setError(null);

    try {
      if (rows.some((row) => !row.canRelease || row.reservationId === null)) {
        throw new Error("Select active reservations from the RESERVED tab.");
      }
      const result = await freeStockApi.release(
        rows.map((row) => row.reservationId!),
      );

      onSuccess(result.message);
    } catch (reason) {
      setError(reason instanceof Error ? reason : new Error("Release failed."));
      onChanged();
    } finally {
      setBusy(false);
    }
  };

  return (
    <FreeStockDialog
      hideCloseIcon
      title="Release Reservation"
      titleDetails={
        <Box
          component="span"
          sx={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: 24,
            height: 24,
            minWidth: 24,
            borderRadius: "50%",
            bgcolor: "primary.main",
            color: "primary.contrastText",
            fontSize: 12,
            fontWeight: 700,
            lineHeight: 1,
            flexShrink: 0,
          }}
        >
          {rows.length}
        </Box>
      }
      maxWidth="md"
      onClose={onClose}
      busy={busy}
      actions={
        <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
          <CommonButton disabled={busy} onClick={onClose}>
            Cancel
          </CommonButton>

          <CommonButton
            disabled={busy || rows.length === 0}
            onClick={() => void submit()}
          >
            {busy ? "Releasing…" : "Release"}
          </CommonButton>
        </Box>
      }
    >
      <Typography variant="body2" textAlign="center" sx={{ mb: 2 }}>
        {rows.length === 1
          ? "Are you sure you want to release this reservation?"
          : "Are you sure you want to release these reservations?"}
      </Typography>

      <Box
        sx={{
          "& .MuiTableContainer-root": {
            overflowX: "auto",
          },
          "& .MuiTable-root": {
            tableLayout: "fixed",
            width: "100%",
            minWidth: "0 !important",
          },
          "& .MuiTableCell-root": {
            whiteSpace: "nowrap !important",
            overflowWrap: "normal !important",
            wordBreak: "normal !important",
            px: "12px !important",
            overflow: "hidden",
            textOverflow: "ellipsis",
          },
          "& .MuiTableCell-head": {
            fontSize: "0.72rem !important",
            fontWeight: 600,
            textTransform: "uppercase !important",
            py: "2px !important",
            height: "26px !important",
            lineHeight: 1.2,
          },
          "& .MuiTableCell-body": {
            fontSize: "0.8rem !important",
            py: "10px !important",
          },
        }}
      >
        <FreeStockDataTable<FreeStockRow>
          columns={[
            {
              key: "material",
              label: "Material",
              width: role === "ADMIN" ? "23%" : "27%",
              render: (row) => row.materialCode,
            },
            {
              key: "soNumber",
              label: "SO Number",
              width: role === "ADMIN" ? "15%" : "18%",
              render: (row) => row.soNumber || "—",
            },
            {
              key: "batch",
              label: "Batch",
              width: role === "ADMIN" ? "15%" : "18%",
              render: (row) => row.batch,
            },
            ...(role === "ADMIN"
              ? [
                  {
                    key: "owner",
                    label: "Name",
                    width: "14%",
                    render: (row: FreeStockRow) => row.name || "—",
                  },
                ]
              : []),
            {
              key: "qty",
              label: "Reserved Qty",
              width: role === "ADMIN" ? "13%" : "15%",
              render: (row) => row.reservedQty ?? "—",
            },
            {
              key: "reservedDate",
              label: "Reserved Date / Days",
              width: role === "ADMIN" ? "20%" : "22%",
              render: (row) =>
                row.reservedDate
                  ? `${formatDateIST(row.reservedDate)}${
                      row.reservedDays != null
                        ? ` (${row.reservedDays} ${row.reservedDays === 1 ? "day" : "days"})`
                        : ""
                    }`
                  : "—",
            },
          ]}
          rows={rows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)}
          rowKey={(row) => row.reservationId!}
          maxHeight={300}
          pagination={
            rows.length > PAGE_SIZE
              ? {
                  count: rows.length,
                  page,
                  size: PAGE_SIZE,
                  onPage: setPage,
                  disabled: busy,
                }
              : undefined
          }
        />
      </Box>

      <FreeStockError error={error} />
    </FreeStockDialog>
  );
}

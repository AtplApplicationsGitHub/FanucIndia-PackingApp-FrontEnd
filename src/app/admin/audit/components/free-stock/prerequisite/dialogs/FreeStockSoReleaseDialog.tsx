"use client";

import { useRef, useState } from "react";
import { Box, Typography } from "@mui/material";

import CommonButton from "@/common/components/CommonButton";

import { freeStockApi } from "../../../../services/freeStock.service";

import type { FreeStockDistinctSoRow } from "../../../../types/freeStock";

import FreeStockDialog from "../shared/FreeStockDialog";
import FreeStockError from "../shared/FreeStockError";

type Props = {
  row: FreeStockDistinctSoRow;
  onClose: () => void;
  onSuccess: (message: string) => void;
};

export default function FreeStockSoReleaseDialog({
  row,
  onClose,
  onSuccess,
}: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const submitting = useRef(false);

  const submit = async () => {
    if (submitting.current) return;

    submitting.current = true;
    setBusy(true);
    setError(null);

    try {
      const result = await freeStockApi.releaseSo(row.soNumber);

      onSuccess(result.message);
    } catch (reason) {
      setError(reason instanceof Error ? reason : new Error("Release failed."));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  const stats = [
    {
      label: "Reservations",
      value: row.rowCount,
      color: "text.primary",
    },
    {
      label: "Qty to Release",
      value: row.reservedQty,
      color: "error.main",
    },
  ];

  return (
    <FreeStockDialog
      hideCloseIcon
      title="Release Reservation"
      maxWidth="xs"
      onClose={onClose}
      busy={busy}
      hideClose
      actions={
        <>
          <CommonButton disabled={busy} onClick={onClose}>
            Cancel
          </CommonButton>

          <CommonButton disabled={busy} onClick={() => void submit()}>
            {busy ? "Releasing…" : "Release"}
          </CommonButton>
        </>
      }
    >
      <Box sx={{ display: "grid", gap: 2 }}>
        {/* Confirmation */}
        <Typography
          variant="body2"
          textAlign="center"
          sx={{ overflowWrap: "anywhere" }}
        >
          Are you sure you want to release all active reservations for SO Number{" "}
          <Box component="span" sx={{ fontWeight: 700 }}>
            {row.soNumber}
          </Box>
          ?
        </Typography>

        {/* Stat tiles */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: 1,
          }}
        >
          {stats.map(({ label, value, color }) => (
            <Box
              key={label}
              sx={{
                p: 1,
                textAlign: "center",
                borderRadius: 2,
                border: "1px solid",
                borderColor: "divider",
                bgcolor: "background.paper",
              }}
            >
              <Typography fontWeight={700} fontSize={20} lineHeight={1.3}>
                {value}
              </Typography>

              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", lineHeight: 1.2 }}
              >
                {label}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      <FreeStockError error={error} />
    </FreeStockDialog>
  );
}

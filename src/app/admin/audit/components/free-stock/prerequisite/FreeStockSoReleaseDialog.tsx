"use client";

import { useRef, useState } from "react";
import { Box, Typography } from "@mui/material";

import CommonButton from "@/common/components/CommonButton";

import { freeStockApi } from "../../../services/freeStock.service";

import type { FreeStockDistinctSoRow } from "../../../types/freeStock";

import FreeStockDialog from "./FreeStockDialog";
import FreeStockError from "./FreeStockError";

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

  return (
    <FreeStockDialog
      title="Release Reservation"
      maxWidth="xs"
      onClose={onClose}
      busy={busy}
      actions={
        <CommonButton disabled={busy} onClick={() => void submit()}>
          {busy ? "Releasing…" : "Release"}
        </CommonButton>
      }
    >
      <Box sx={{ display: "grid", gap: 1 }}>
        {[
          ["SO Number", row.soNumber],
          ["Reserved Rows", row.rowCount],
          ["Total Items", row.stockQty],
          ["Required Qty", row.reservedQty],
        ].map(([label, value]) => (
          <Box
            key={label}
            sx={{
              display: "flex",
              justifyContent: "space-between",
              gap: 1,
            }}
          >
            <Typography variant="body2">{label}</Typography>

            <Typography variant="body2" fontWeight={600}>
              {value}
            </Typography>
          </Box>
        ))}

        <Typography variant="body2" sx={{ mt: 1 }}>
          All active reservations accessible to you under this SO Number will be
          released.
        </Typography>
      </Box>

      <FreeStockError error={error} />
    </FreeStockDialog>
  );
}

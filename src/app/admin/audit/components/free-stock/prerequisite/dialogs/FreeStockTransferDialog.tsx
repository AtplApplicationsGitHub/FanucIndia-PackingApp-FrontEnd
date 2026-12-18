"use client";

import { useState } from "react";
import { Typography } from "@mui/material";
import CommonButton from "@/common/components/CommonButton";
import { freeStockApi } from "../../../../services/freeStock.service";
import FreeStockDialog from "../shared/FreeStockDialog";
import FreeStockError from "../shared/FreeStockError";
import FreeStockRecipientField from "../shared/FreeStockRecipientField";

type Props = {
  ids: number[];
  onClose: () => void;
  onSuccess: (message: string) => void;
};

export default function FreeStockTransferDialog({
  ids,
  onClose,
  onSuccess,
}: Props) {
  const [recipientId, setRecipientId] = useState<number>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const transfer = async () => {
    if (recipientId === undefined || busy) return;
    setBusy(true);
    setError(null);
    try {
      const result = await freeStockApi.transfer(ids, recipientId);
      onSuccess(result.message);
    } catch (reason) {
      setError(
        reason instanceof Error ? reason : new Error("Transfer failed."),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <FreeStockDialog
      title="Transfer Reservations"
      onClose={onClose}
      busy={busy}
      maxWidth="sm"
      actions={
        <CommonButton
          disabled={busy || recipientId === undefined}
          onClick={() => void transfer()}
        >
          {busy ? "Transferring..." : "Transfer"}
        </CommonButton>
      }
    >
      <FreeStockError error={error} />
      <Typography sx={{ mb: 2 }}>
        {ids.length} {ids.length === 1 ? "reservation" : "reservations"}{" "}
        selected. The reserved quantities and SO numbers stay the same.
      </Typography>
      <FreeStockRecipientField
        mode="transfer"
        value={recipientId}
        onChange={setRecipientId}
        disabled={busy}
      />
    </FreeStockDialog>
  );
}

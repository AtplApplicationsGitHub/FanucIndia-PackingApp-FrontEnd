"use client";

import { useState } from "react";
import { Alert, Box, Chip, Snackbar, Typography } from "@mui/material";

import CommonButton from "@/common/components/CommonButton";
import { freeStockApi } from "../../../../services/freeStock.service";
import type { FreeStockRow } from "../../../../types/freeStock";

import FreeStockDialog from "../shared/FreeStockDialog";
import FreeStockError from "../shared/FreeStockError";
import FreeStockDataTable, {
  type FreeStockDataColumn,
} from "../shared/FreeStockDataTable";
import FreeStockRecipientField from "../shared/FreeStockRecipientField";

type Props = {
  rows: FreeStockRow[];
  onClose: () => void;
  onSuccess: (message: string) => void;
};

export default function FreeStockTransferDialog({
  rows,
  onClose,
  onSuccess,
}: Props) {
  const [ownerFilter, setOwnerFilter] = useState<number | null>(null);
  const [ownerToastOpen, setOwnerToastOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const [selfId] = useState<number | undefined>(() => {
    try {
      const stored = localStorage.getItem("user");

      if (!stored) return undefined;

      const user = JSON.parse(stored);

      return Number.isInteger(user.id) && user.id > 0 ? user.id : undefined;
    } catch {
      return undefined;
    }
  });

  // "Myself" is pre-selected, unless you already own a selected reservation.
  const [recipientId, setRecipientId] = useState<number | undefined>(() =>
    rows.some((row) => row.reservedById === selfId) ? undefined : selfId,
  );

  const expectedOwners = rows.flatMap((row) =>
    row.reservationId !== null && row.reservedById !== null
      ? [
          {
            reservationId: row.reservationId,
            ownerId: row.reservedById,
          },
        ]
      : [],
  );

  const invalidSelection =
    !rows.length || expectedOwners.length !== rows.length;

  const sameOwner =
    recipientId !== undefined &&
    rows.some((row) => row.reservedById === recipientId);

  // One chip per current owner. Filtering is for viewing only:
  // every selected reservation is still transferred.
  const owners = Array.from(
    rows
      .reduce((map, row) => {
        if (row.reservedById === null) return map;

        const owner = map.get(row.reservedById);

        return map.set(row.reservedById, {
          id: row.reservedById,
          name: row.name ?? "-",
          count: (owner?.count ?? 0) + 1,
        });
      }, new Map<number, { id: number; name: string; count: number }>())
      .values(),
  );

  const visibleRows =
    ownerFilter === null
      ? rows
      : rows.filter((row) => row.reservedById === ownerFilter);

  // Pagination only changes what is shown, not what is transferred.
  const pageRows = visibleRows.slice(page * pageSize, (page + 1) * pageSize);

  const chips = [
    { id: null, label: `All (${rows.length})` },
    ...owners.map((owner) => ({
      id: owner.id,
      label: `${owner.name} (${owner.count})`,
    })),
  ];

  const columns: FreeStockDataColumn<FreeStockRow>[] = [
    {
      key: "material",
      label: "Material",
      width: "28%",
      render: (row) => row.materialCode,
    },
    {
      key: "batch",
      label: "Batch",
      width: "21%",
      render: (row) => row.batch,
    },
    {
      key: "soNumber",
      label: "SO No.",
      width: "19%",
      render: (row) => row.soNumber ?? "-",
    },
    {
      key: "reservedBy",
      label: "Reserved By",
      width: "22%",
      render: (row) => row.name ?? "-",
    },
    {
      key: "qty",
      label: "Qty",
      width: "10%",
      render: (row) => row.reservedQty ?? "-",
    },
  ];

  const transfer = async () => {
    if (recipientId === undefined || busy || invalidSelection || sameOwner) {
      return;
    }

    setBusy(true);
    setError(null);

    try {
      const result = await freeStockApi.transfer(
        expectedOwners.map((row) => row.reservationId),
        recipientId,
        expectedOwners,
      );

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
    <>
      <FreeStockDialog
        title="Transfer Reservations"
        onClose={onClose}
        busy={busy}
        maxWidth="sm"
        actions={
          <CommonButton
            disabled={
              busy || recipientId === undefined || invalidSelection || sameOwner
            }
            onClick={() => void transfer()}
          >
            {busy ? "Transferring..." : "Transfer"}
          </CommonButton>
        }
      >
        <FreeStockError error={error} />

        <FreeStockRecipientField
          mode="transfer"
          selfId={selfId}
          value={recipientId}
          onChange={(id) => {
            setRecipientId(id);
            setOwnerToastOpen(rows.some((row) => row.reservedById === id));
          }}
          disabled={busy}
        />

        {owners.length > 1 && (
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 1.5 }}>
            {chips.map((chip) => (
              <Chip
                key={chip.id ?? "all"}
                label={chip.label}
                color={ownerFilter === chip.id ? "primary" : "default"}
                variant={ownerFilter === chip.id ? "filled" : "outlined"}
                aria-pressed={ownerFilter === chip.id}
                onClick={() => {
                  setOwnerFilter(chip.id);
                  setPage(0);
                }}
              />
            ))}
          </Box>
        )}

        <Box
          sx={{
            mb: 1,
            "& .MuiTableCell-head": {
              py: "4px !important",
              px: "8px !important",
              height: "30px !important",
              fontSize: "0.75rem",
              textTransform: "none !important",
              whiteSpace: "nowrap !important",
            },
            "& .MuiTableCell-body": {
              py: "4px !important",
              px: "8px !important",
              fontSize: "0.8rem",
            },
          }}
        >
          <FreeStockDataTable
            columns={columns}
            rows={pageRows}
            rowKey={(row) => row.reservationId ?? row.id}
            maxHeight={216}
            pagination={
              visibleRows.length > 10
                ? {
                    count: visibleRows.length,
                    page,
                    size: pageSize,
                    onPage: setPage,
                    onSize: (size) => {
                      setPageSize(size);
                      setPage(0);
                    },
                    rowsPerPageOptions: [10, 25, 50],
                    disabled: busy,
                  }
                : undefined
            }
          />
        </Box>

        {invalidSelection && (
          <Typography variant="body2" color="error">
            Invalid reservation selection. Please refresh and try again.
          </Typography>
        )}
      </FreeStockDialog>

      <Snackbar
        open={ownerToastOpen && sameOwner}
        autoHideDuration={4000}
        onClose={() => setOwnerToastOpen(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        sx={{ zIndex: (theme) => theme.zIndex.modal + 10 }}
      >
        <Alert
          severity="error"
          onClose={() => setOwnerToastOpen(false)}
          sx={{ width: "100%" }}
        >
          The selected recipient already owns one or more of these reservations.
        </Alert>
      </Snackbar>
    </>
  );
}

"use client";

import { useState } from "react";
import { Alert, Box, Snackbar, TextField } from "@mui/material";

import CommonButton from "@/common/components/CommonButton";

import type {
  BulkReservationPreview,
  BulkReservationResult,
  FreeStockRow,
  SelectedReservationLine,
} from "../../../types/freeStock";

import { useClearFreeStockPreview } from "../../../hooks/free-stock/useFreeStockPreviewActivity";
import { freeStockApi } from "../../../services/freeStock.service";
import FreeStockDialog from "./FreeStockDialog";
import FreeStockRecipientField from "./FreeStockRecipientField";

import FreeStockDataTable, {
  type FreeStockDataColumn,
} from "./FreeStockDataTable";

import FreeStockReservationTables, {
  ReservationFilterChips,
  type ReservationFilter,
} from "./FreeStockReservationTables";

type Props = {
  rows: FreeStockRow[];
  admin: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
  onChanged: () => void;
};

type SnackbarSeverity = "success" | "error" | "warning";

type SnackbarState = {
  open: boolean;
  message: string;
  severity: SnackbarSeverity;
  id: number;
};

export default function FreeStockReserveDialog({
  rows,
  admin,
  onClose,
  onSuccess,
  onChanged,
}: Props) {
  const [ownerId, setOwnerId] = useState<number>();
  // Name shown in the badge next to the title during preview.
  const [ownerName, setOwnerName] = useState("Myself");
  // Store Requested Qty and SO Number for each selected row.
  const [values, setValues] = useState(() =>
    Object.fromEntries(rows.map((row) => [row.id, { qty: "", soNumber: "" }])),
  );

  const [preview, setPreview] = useState<BulkReservationPreview | null>(null);

  const [result, setResult] = useState<{
    message: string;
    data: BulkReservationResult;
  } | null>(null);

  const [needsPreview, setNeedsPreview] = useState(false);
  const [busy, setBusy] = useState(false);

  const [filter, setFilter] = useState<ReservationFilter>("ALL");

  useClearFreeStockPreview(
    !result && !needsPreview ? preview?.previewActivityId : undefined,
  );

  // Snackbar notifications.
  const [snackbar, setSnackbar] = useState<SnackbarState>({
    open: false,
    message: "",
    severity: "success",
    id: 0,
  });

  const showSnackbar = (
    message: string,
    severity: SnackbarSeverity = "success",
  ) => {
    setSnackbar((previous) => ({
      open: true,
      message,
      severity,
      id: previous.id + 1,
    }));
  };

  const closeSnackbar = () => {
    setSnackbar((previous) => ({
      ...previous,
      open: false,
    }));
  };

  const valid =
    rows.length > 0 &&
    rows.every(
      (row) =>
        /^\d+$/.test(values[row.id].qty) &&
        Number(values[row.id].qty) > 0 &&
        values[row.id].soNumber.trim().length > 0 &&
        values[row.id].soNumber.trim().length <= 100,
    );

  // Prepare the manual reservation API payload.
  const requestLines = (): SelectedReservationLine[] =>
    rows.map((row) => ({
      stockItemId: row.id,
      materialCode: row.materialCode,
      qty: values[row.id].qty,
      soNumber: values[row.id].soNumber.trim(),
    }));

  const close = () => {
    closeSnackbar();

    if (result) {
      onChanged();
      onClose();
      return;
    }

    onClose();
  };
  // Return from allocation preview to input table.
  const back = () => {
    setPreview(null);
    setNeedsPreview(false);
    setFilter("ALL");
  };

  // Preview selected stock without saving reservations.
  const check = async () => {
    if (!valid || busy) return;

    setBusy(true);

    try {
      const response = await freeStockApi.previewSelected(
        requestLines(),
        ownerId,
      );

      // Store API preview to display batch-wise allocation.
      setPreview(response.data);

      if (!response.data.canConfirm) {
        showSnackbar(
          "None of the selected rows can currently be reserved.",
          "warning",
        );
      }

      setNeedsPreview(false);
      setFilter("ALL");
    } catch (reason) {
      const err =
        reason instanceof Error ? reason : new Error("Preview failed.");

      showSnackbar(err.message, "error");
      setNeedsPreview(true);
    } finally {
      setBusy(false);
    }
  };

  // Confirm selected stock reservation.
  const confirm = async () => {
    if (
      !preview?.canConfirm ||
      !preview.previewToken ||
      needsPreview ||
      result ||
      busy
    ) {
      return;
    }

    setBusy(true);

    try {
      const response = await freeStockApi.confirmSelected(
        requestLines(),
        preview.previewToken,
        ownerId,
      );

      // Keep the confirmed result visible until Done.
      setResult(response);
      setFilter("ALL");

      showSnackbar(
        `Successfully reserved ${response.data.reservedRows} stock ${
          response.data.reservedRows === 1 ? "row" : "rows"
        }. Any pending quantities remain unreserved.`,
      );
    } catch (reason) {
      const err =
        reason instanceof Error
          ? reason
          : new Error(
              "Reservation failed. Refresh the preview before trying again.",
            );

      showSnackbar(err.message, "error");

      setNeedsPreview(true);
      onChanged();
    } finally {
      setBusy(false);
    }
  };

  // Columns for initial manual reservation entry.
  const inputColumns: FreeStockDataColumn<FreeStockRow>[] = [
    {
      key: "material",
      label: "Material",
      width: "24%",
      render: (row) => row.materialCode,
    },
    {
      key: "batch",
      label: "Batch",
      width: "16%",
      render: (row) => row.batch,
    },
    {
      key: "stock",
      label: "Unreserved Qty",
      width: "14%",
      render: (row) => row.unreservedQty,
    },
    {
      key: "qty",
      label: "Requested Qty",
      width: "24%",
      render: (row) => (
        <TextField
          variant="standard"
          fullWidth
          size="small"
          value={values[row.id].qty}
          disabled={busy}
          inputProps={{
            "aria-label": `Quantity for ${row.materialCode}`,
            inputMode: "numeric",
            maxLength: 2,
          }}
          sx={{
            "& .MuiInputBase-root": {
              fontSize: "0.8rem",
            },
            "& .MuiInputBase-input": {
              py: 0.5,
              px: 0.5,
            },
          }}
          onChange={(event) => {
            const value = event.target.value;

            // Prevent alphabets, decimals and special characters.
            if (!/^\d*$/.test(value)) return;

            setValues((previous) => ({
              ...previous,
              [row.id]: {
                ...previous[row.id],
                qty: value,
              },
            }));
          }}
        />
      ),
    },
    {
      key: "so",
      label: "SO Number",
      width: "22%",
      render: (row) => (
        <TextField
          variant="standard"
          fullWidth
          size="small"
          value={values[row.id].soNumber}
          disabled={busy}
          inputProps={{
            "aria-label": `SO Number for ${row.materialCode}`,
            maxLength: 10,
          }}
          sx={{
            "& .MuiInputBase-root": {
              fontSize: "0.8rem",
            },
            "& .MuiInputBase-input": {
              py: 0.5,
              px: 0.5,
            },
          }}
          onChange={(event) =>
            setValues((previous) => ({
              ...previous,
              [row.id]: {
                ...previous[row.id],
                soNumber: event.target.value,
              },
            }))
          }
        />
      ),
    },
  ];

  // Display preview data or confirmed reservation data.
  const data = result?.data ?? preview;

  return (
    <>
      <FreeStockDialog
        disableBackdropClose
        title={
          result
            ? "Selected Stock Reservation Result"
            : "Reserve Selected Stock"
        }
        // Row count before preview, "- recipient" badge after it.
        titleDetails={
          !data ? (
            <Box
              component="span"
              sx={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                minWidth: 24,
                height: 24,
                px: 0.5,
                borderRadius: "50%",
                bgcolor: "primary.main",
                color: "primary.contrastText",
                fontSize: "0.75rem",
                fontWeight: 700,
              }}
            >
              {rows.length}
            </Box>
          ) : admin ? (
            <>
              <span>-</span>
              <Box
                component="span"
                sx={{
                  px: 1.25,
                  py: 0.25,
                  borderRadius: 4,
                  bgcolor: "primary.main",
                  color: "primary.contrastText",
                  fontSize: "0.8rem",
                  fontWeight: 700,
                }}
              >
                {ownerName}
              </Box>
            </>
          ) : undefined
        }
        maxWidth={data ? "xl" : "sm"}
        onBack={preview && !result ? back : undefined}
        onClose={close}
        busy={busy}
        actions={
          result ? null : !preview || needsPreview ? (
            <CommonButton
              disabled={!valid || busy}
              onClick={() => void check()}
            >
              {busy ? "Checking..." : "Preview"}
            </CommonButton>
          ) : null
        }
      >
        {admin && (
          <Box sx={{ display: data ? "none" : "block" }}>
            <FreeStockRecipientField
              mode="reserve"
              value={ownerId}
              onChange={(id, label) => {
                setOwnerId(id);
                // Drop the email part: "Name (Zone) · email".
                setOwnerName(label?.split(" · ")[0] ?? "Myself");
              }}
              disabled={busy}
            />
          </Box>
        )}
        {!data ? (
          // Initial manual reservation table.
          <Box
            sx={{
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
              columns={inputColumns}
              rows={rows}
              rowKey={(row) => row.id}
              maxHeight={420}
            />
          </Box>
        ) : (
          <>
            {/* Allocation badges and action button in same row */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 1.5,
                mb: 1.5,
              }}
            >
              {/* Left: Allocation filter badges */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 0.75,
                  minWidth: 0,
                }}
              >
                <ReservationFilterChips
                  rows={data.lines}
                  filter={filter}
                  onFilterChange={setFilter}
                  disabled={busy}
                />
              </Box>

              {result ? (
                <CommonButton onClick={close}>Done</CommonButton>
              ) : (
                preview &&
                !needsPreview && (
                  <CommonButton
                    disabled={
                      !preview.canConfirm || !preview.previewToken || busy
                    }
                    onClick={() => void confirm()}
                  >
                    {busy ? "Reserving..." : "Confirm Reservation"}
                  </CommonButton>
                )
              )}
            </Box>

            <FreeStockReservationTables
              rows={data.lines}
              filter={filter}
              showReserved
              disabled={busy}
            />
          </>
        )}
      </FreeStockDialog>

      {/* DispatchView-style toast notification */}
      <Snackbar
        key={snackbar.id}
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={closeSnackbar}
        anchorOrigin={{
          vertical: "top",
          horizontal: "center",
        }}
        sx={{
          zIndex: (theme) => theme.zIndex.modal + 10,
        }}
      >
        <Alert
          onClose={closeSnackbar}
          severity={snackbar.severity}
          sx={{
            width: "100%",
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}

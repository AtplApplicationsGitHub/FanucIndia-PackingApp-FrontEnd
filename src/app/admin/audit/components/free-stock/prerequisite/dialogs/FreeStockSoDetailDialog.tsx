"use client";

import { useEffect, useState } from "react";
import {
  Box,
  Stack,
  Typography,
  IconButton,
  CircularProgress,
} from "@mui/material";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { freeStockApi } from "../../../../services/freeStock.service";

import type {
  FreeStockRow,
  FreeStockPagination,
} from "../../../../types/freeStock";

import FreeStockDialog from "../shared/FreeStockDialog";
import FreeStockDataTable, {
  type FreeStockDataColumn,
} from "../shared/FreeStockDataTable";
import FreeStockError from "../shared/FreeStockError";

const PAGE_SIZE = 50;
const TABLE_ROWS = 25;
type Props = {
  soNumber: string;
  onClose: () => void;
};

export default function FreeStockSoDetailDialog({ soNumber, onClose }: Props) {
  const [rows, setRows] = useState<FreeStockRow[]>([]);

  const [pagination, setPagination] = useState<FreeStockPagination | null>(
    null,
  );

  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError(null);

    void freeStockApi
      .viewSo(soNumber, page + 1, PAGE_SIZE, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;

        setRows(result.data);
        setPagination(result.pagination);
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return;

        setRows([]);
        setPagination(null);

        setError(
          reason instanceof Error
            ? reason
            : new Error("Unable to load SO details."),
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [soNumber, page]);
  const columns: FreeStockDataColumn<FreeStockRow>[] = [
    {
      key: "storageBin",
      label: "Bin",
      width: "13%",
      render: (row) => row.storageBin ?? "—",
    },
    {
      key: "materialCode",
      label: "Material",
      width: "22%",
      render: (row) => row.materialCode,
    },
    {
      key: "batch",
      label: "Batch",
      width: "18%",
      render: (row) => row.batch,
    },
    {
      key: "stockQty",
      label: "Stock",
      width: "9%",
      render: (row) => row.stockQty,
    },
    {
      key: "unreservedQty",
      label: "Available",
      width: "9%",
      render: (row) => row.unreservedQty,
    },
    {
      key: "reservedQty",
      label: "Reserved",
      width: "9%",
      render: (row) => row.reservedQty ?? "—",
    },
    {
      key: "name",
      label: "Reserved By / Zone",
      width: "19%",
      render: (row) =>
        row.name
          ? `${row.name}${
              row.zone && row.zone !== "No Sales Zone" ? ` (${row.zone})` : ""
            }`
          : "—",
    },
  ];

  const splitAt = Math.ceil(rows.length / 2);

  const leftRows = rows.slice(0, splitAt);
  const rightRows = rows.slice(splitAt);

  const totalPages = pagination?.totalPages ?? 0;
  return (
    <FreeStockDialog
      title={`SO Details - ${soNumber}`}
      maxWidth="xl"
      onClose={onClose}
      disableBackdropClose
    >
      {loading && rows.length === 0 ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
          <CircularProgress size={24} />
        </Box>
      ) : rows.length > 0 ? (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              lg: "minmax(0, 1fr) minmax(0, 1fr)",
            },
            gap: 1.5,
            alignItems: "start",
            opacity: loading ? 0.55 : 1,
            pointerEvents: loading ? "none" : "auto",
            transition: "opacity 0.15s",
          }}
        >
          <FreeStockDataTable<FreeStockRow>
            dense
            columns={columns}
            rows={leftRows}
            rowKey={(row) => row.reservationId!}
            stackBelow={false}
          />

          {rightRows.length > 0 && (
            <FreeStockDataTable<FreeStockRow>
              dense
              columns={columns}
              rows={rightRows}
              rowKey={(row) => row.reservationId!}
              stackBelow={false}
            />
          )}
        </Box>
      ) : !error ? (
        <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
          No reserved items found.
        </Typography>
      ) : null}

      {pagination && (
        <Stack
          direction="row"
          justifyContent="flex-end"
          alignItems="center"
          spacing={1.5}
          sx={{ mt: 1.25 }}
        >
          <IconButton
            size="small"
            aria-label="Previous page"
            disabled={loading || page === 0}
            onClick={() => setPage(page - 1)}
          >
            <ChevronLeft size={18} />
          </IconButton>

          <Typography variant="caption" color="text.secondary">
            Page {totalPages ? page + 1 : 0} of {totalPages}
          </Typography>

          <IconButton
            size="small"
            aria-label="Next page"
            disabled={loading || page + 1 >= totalPages}
            onClick={() => setPage(page + 1)}
          >
            <ChevronRight size={18} />
          </IconButton>
        </Stack>
      )}

      <FreeStockError error={error} />
    </FreeStockDialog>
  );
}

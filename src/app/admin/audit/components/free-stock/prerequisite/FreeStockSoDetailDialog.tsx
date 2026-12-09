"use client";

import { useEffect, useState } from "react";

import { freeStockApi } from "../../../services/freeStock.service";

import type {
  FreeStockRow,
  FreeStockPagination,
} from "../../../types/freeStock";

import AuditStatusPill from "../../shared/AuditStatusPill";
import FreeStockDialog from "./FreeStockDialog";
import FreeStockDataTable from "./FreeStockDataTable";
import FreeStockError from "./FreeStockError";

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
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError(null);

    void freeStockApi
      .viewSo(soNumber, page + 1, pageSize, controller.signal)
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
  }, [soNumber, page, pageSize]);

  return (
    <FreeStockDialog
      title={`SO Details - ${soNumber}`}
      maxWidth="lg"
      onClose={onClose}
    >
      <FreeStockDataTable<FreeStockRow>
        columns={[
          {
            key: "storageBin",
            label: "Bin",
            render: (row) => row.storageBin ?? "—",
          },
          {
            key: "materialCode",
            label: "Material",
            render: (row) => row.materialCode,
          },
          {
            key: "batch",
            label: "Batch",
            render: (row) => row.batch,
          },
          {
            key: "stockQty",
            label: "Stock",
            render: (row) => row.stockQty,
          },
          {
            key: "unreservedQty",
            label: "Unreserved Qty",
            render: (row) => row.unreservedQty,
          },
          {
            key: "reservedQty",
            label: "Reserved Qty",
            render: (row) => row.reservedQty ?? "—",
          },
          {
            key: "name",
            label: "Reserved By (Zone)",
            render: (row) =>
              row.name ? `${row.name}${row.zone ? ` (${row.zone})` : ""}` : "—",
          },
          {
            key: "status",
            label: "Status",
            render: () => <AuditStatusPill label="Reserved" color="warning" />,
          },
        ]}
        rows={rows}
        rowKey={(row) => row.reservationId!}
        emptyText={loading ? "" : "No reserved items found."}
        pagination={
          pagination
            ? {
                count: pagination.total,
                page: pagination.page - 1,
                size: pageSize,
                onPage: setPage,
                onSize: (size) => {
                  setPageSize(size);
                  setPage(0);
                },
                disabled: loading,
              }
            : undefined
        }
      />

      <FreeStockError error={error} />
    </FreeStockDialog>
  );
}

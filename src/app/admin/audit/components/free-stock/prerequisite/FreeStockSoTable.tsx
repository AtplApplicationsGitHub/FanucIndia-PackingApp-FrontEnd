"use client";

import { useEffect, useState } from "react";
import { Box, IconButton, Stack, Tooltip } from "@mui/material";

import { Eye, FileSpreadsheet, LockOpen } from "lucide-react";

import { secureDownload } from "@/common/lib/secure-download";
import { formatDateIST } from "@/common/utils/dateTime";
import { FreeStockSearch } from "./FreeStockToolbar";
import { freeStockApi } from "../../../services/freeStock.service";
import { showGlobalMessage } from "../../../utils/auditEvents";
import VisibilityIcon from "@mui/icons-material/Visibility";

import type {
  FreeStockDistinctSoRow,
  FreeStockPagination,
} from "../../../types/freeStock";

import AuditStatusPill from "../../shared/AuditStatusPill";
import FreeStockDataTable from "./FreeStockDataTable";
import FreeStockError from "./FreeStockError";
import FreeStockSoDetailDialog from "./FreeStockSoDetailDialog";
import FreeStockSoReleaseDialog from "./FreeStockSoReleaseDialog";

type Props = {
  onChanged: () => void;
};

export default function FreeStockSoTable({ onChanged }: Props) {
  const [rows, setRows] = useState<FreeStockDistinctSoRow[]>([]);

  const [pagination, setPagination] = useState<FreeStockPagination | null>(
    null,
  );

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const [downloadingSo, setDownloadingSo] = useState<string | null>(null);

  const [downloadError, setDownloadError] = useState<Error | null>(null);

  const [viewSo, setViewSo] = useState<string | null>(null);

  const [releaseSo, setReleaseSo] = useState<FreeStockDistinctSoRow | null>(
    null,
  );

  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError(null);

    void freeStockApi
      .distinctSo(
        {
          page: page + 1,
          limit: pageSize,
          search,
        },
        controller.signal,
      )
      .then((result) => {
        if (controller.signal.aborted) return;

        setRows(result.data);
        setPagination(result.pagination);

        if (page > 0 && !result.data.length) {
          setPage(Math.max(0, result.pagination.totalPages - 1));
        }
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return;

        setRows([]);
        setPagination(null);

        setError(
          reason instanceof Error
            ? reason
            : new Error("Unable to load SO Numbers."),
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [page, pageSize, search, version]);

  const applySearch = (value: string) => {
    setSearch(value.trim());
    setPage(0);
  };

  const handleDownload = async (soNumber: string) => {
    if (downloadingSo) return;

    setDownloadingSo(soNumber);
    setDownloadError(null);

    try {
      const blob = await freeStockApi.exportSo(soNumber);

      secureDownload(blob, `SO_${soNumber}.xlsx`);
    } catch (reason) {
      setDownloadError(
        reason instanceof Error
          ? reason
          : new Error("Unable to download SO Excel."),
      );
    } finally {
      setDownloadingSo(null);
    }
  };

  return (
    <Box sx={{ width: "100%", minWidth: 0 }}>
      <Box sx={{ px: 2, py: 1 }}>
        <Stack
          direction="row"
          alignItems="center"
          flexWrap="wrap"
          useFlexGap
          gap={1}
        >
          <FreeStockSearch
            search={searchInput}
            onSearch={setSearchInput}
            onSubmitSearch={() => applySearch(searchInput)}
            onClearSearch={() => {
              setSearchInput("");
              applySearch("");
            }}
          />
        </Stack>
      </Box>

      <FreeStockDataTable<FreeStockDistinctSoRow>
        stackBelow={false}
        maxHeight="60dvh"
        columns={[
          {
            key: "actions",
            label: "Actions",
            width: "12%",
            render: (row) => (
              <Stack direction="row" spacing={0.25}>
                <Tooltip title="View" arrow>
                  <span>
                    <IconButton
                      size="small"
                      disabled={loading}
                      aria-label={`View SO ${row.soNumber}`}
                      onClick={() => setViewSo(row.soNumber)}
                    >
                      <VisibilityIcon fontSize="small" />
                    </IconButton>
                  </span>
                </Tooltip>

                <Tooltip title="Excel Export" arrow>
                  <span>
                    <IconButton
                      size="small"
                      disabled={loading || Boolean(downloadingSo)}
                      aria-label={`Export SO ${row.soNumber}`}
                      onClick={() => void handleDownload(row.soNumber)}
                    >
                      <FileSpreadsheet size={16} />
                    </IconButton>
                  </span>
                </Tooltip>

                <Tooltip title="Release Reservation" arrow>
                  <span>
                    <IconButton
                      size="small"
                      disabled={loading}
                      aria-label={`Release SO ${row.soNumber}`}
                      onClick={() => setReleaseSo(row)}
                    >
                      <LockOpen size={16} />
                    </IconButton>
                  </span>
                </Tooltip>
              </Stack>
            ),
          },
          {
            key: "reservedBy",
            label: "Requested By (Zone)",
            render: (row) =>
              row.reservedBy
                ? `${row.reservedBy}${
                    row.reservedZone ? ` (${row.reservedZone})` : ""
                  }`
                : "—",
          },
          {
            key: "reservedAt",
            label: "Reserved Date / Days",
            render: (row) =>
              row.reservedAt
                ? `${formatDateIST(row.reservedAt)}${
                    row.reservedDays != null
                      ? ` (${row.reservedDays} ${
                          row.reservedDays === 1 ? "day" : "days"
                        })`
                      : ""
                  }`
                : "—",
          },
          {
            key: "soNumber",
            label: "SO Number",
            render: (row) => row.soNumber,
          },
          {
            key: "stockQty",
            label: "Total Items",
            render: (row) => row.stockQty,
          },
          {
            key: "reservedQty",
            label: "Required Qty",
            render: (row) => row.reservedQty,
          },
          {
            key: "status",
            label: "Status",
            render: () => <AuditStatusPill label="Reserved" color="warning" />,
          },
        ]}
        rows={rows}
        rowKey={(row) => row.soNumber}
        emptyText={
          loading
            ? ""
            : error
              ? "Unable to load SO Numbers."
              : "No SO Numbers found."
        }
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

      <FreeStockError error={error ?? downloadError} />

      {viewSo !== null && (
        <FreeStockSoDetailDialog
          soNumber={viewSo}
          onClose={() => setViewSo(null)}
        />
      )}

      {releaseSo && (
        <FreeStockSoReleaseDialog
          row={releaseSo}
          onClose={() => setReleaseSo(null)}
          onSuccess={(message) => {
            setReleaseSo(null);
            setVersion((value) => value + 1);
            showGlobalMessage(message, "success");
            onChanged();
          }}
        />
      )}
    </Box>
  );
}

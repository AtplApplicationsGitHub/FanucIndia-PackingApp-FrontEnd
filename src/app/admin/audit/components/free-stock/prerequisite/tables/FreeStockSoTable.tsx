"use client";

import { useEffect, useState } from "react";
import {
  Box,
  IconButton,
  Stack,
  Tooltip,
  MenuItem,
  TextField,
} from "@mui/material";
import ClearIcon from "@mui/icons-material/Clear";

import { Download, Eye, FileSpreadsheet, LockOpen } from "lucide-react";

import { secureDownload } from "@/common/lib/secure-download";
import { formatDateIST } from "@/common/utils/dateTime";
import { FreeStockSearch } from "../layout/FreeStockToolbar";
import { freeStockApi } from "../../../../services/freeStock.service";
import { showGlobalMessage } from "../../../../utils/shared/auditEvents";
import VisibilityIcon from "@mui/icons-material/Visibility";

import type {
  FreeStockDistinctSoRow,
  FreeStockPagination,
  FreeStockReservedDays,
  FreeStockZone,
} from "../../../../types/freeStock";

import AuditStatusPill from "../../../shared/AuditStatusPill";
import FreeStockDataTable from "../shared/FreeStockDataTable";
import FreeStockError from "../shared/FreeStockError";
import FreeStockSoDetailDialog from "../dialogs/FreeStockSoDetailDialog";
import FreeStockSoReleaseDialog from "../dialogs/FreeStockSoReleaseDialog";

type Props = {
  zones: FreeStockZone[];
  onChanged: () => void;
};

export default function FreeStockSoTable({ zones, onChanged }: Props) {
  const [rows, setRows] = useState<FreeStockDistinctSoRow[]>([]);

  const [pagination, setPagination] = useState<FreeStockPagination | null>(
    null,
  );

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [zoneId, setZoneId] = useState<number | "">("");
  const [reservedDays, setReservedDays] =
    useState<FreeStockReservedDays>("ALL");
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
          zoneId: zoneId === "" ? undefined : zoneId,
          reservedDays,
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
  }, [page, pageSize, search, zoneId, reservedDays, version]);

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
          <TextField
            select
            size="small"
            label="Zone"
            value={zoneId}
            slotProps={{
              select: { displayEmpty: true },
              inputLabel: { shrink: true },
            }}
            onChange={(event) => {
              setZoneId(
                event.target.value === "" ? "" : Number(event.target.value),
              );
              setPage(0);
            }}
            sx={{
              width: { xs: "100%", sm: 130 },
              "& .MuiInputBase-root": { height: 38, fontSize: 14 },
            }}
          >
            <MenuItem value="">All zones</MenuItem>
            {zones.map((zone) => (
              <MenuItem key={zone.id} value={zone.id}>
                {zone.name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            size="small"
            label="Reserved Days"
            value={reservedDays}
            onChange={(event) => {
              setReservedDays(event.target.value as FreeStockReservedDays);
              setPage(0);
            }}
            sx={{
              width: { xs: "100%", sm: 150 },
              "& .MuiInputBase-root": { height: 38, fontSize: 14 },
            }}
          >
            <MenuItem value="ALL">All</MenuItem>
            <MenuItem value="0_30">0–30 days</MenuItem>
            <MenuItem value="31_90">31–90 days</MenuItem>
            <MenuItem value="OVER_90">More than 90 days</MenuItem>
          </TextField>

          {(zoneId !== "" || reservedDays !== "ALL") && (
            <Tooltip title="Clear filters">
              <IconButton
                size="small"
                aria-label="Clear reservation filters"
                onClick={() => {
                  setZoneId("");
                  setReservedDays("ALL");
                  setPage(0);
                }}
              >
                <ClearIcon sx={{ fontSize: 20 }} />
              </IconButton>
            </Tooltip>
          )}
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
                      <Download size={16} />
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
            label: "Reserved By / Zone",
            render: (row) =>
              row.reservedBy
                ? `${row.reservedBy}${
                    row.reservedZone && row.reservedZone !== "No Sales Zone"
                      ? ` (${row.reservedZone})`
                      : ""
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
            render: (row) => row.rowCount,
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
              : "No stock found."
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

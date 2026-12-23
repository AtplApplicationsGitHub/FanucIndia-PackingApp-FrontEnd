"use client";

import { useCallback, useEffect, useState } from "react";
import { Box, Paper } from "@mui/material";

import type { FreeStockRole, FreeStockRow } from "../../../../types/freeStock";

import {
  downloadReservationTemplate,
  exportStock,
} from "../../../../utils/free-stock/freeStockExport";
import { freeStockApi } from "../../../../services/freeStock.service";
import { useFreeStock } from "../../../../hooks/free-stock/useFreeStock";
import { showGlobalMessage } from "../../../../utils/shared/auditEvents";

import FreeStockTable from "../tables/FreeStockTable";
import FreeStockSoTable from "../tables/FreeStockSoTable";
import FreeStockGroupedTable from "../tables/FreeStockGroupedTable";
import FreeStockStatusCards from "./FreeStockStatusCards";
import FreeStockToolbar from "./FreeStockToolbar";
import FreeStockDetailDialog from "../dialogs/FreeStockDetailDialog";
import FreeStockReservationInfoDialog from "../dialogs/FreeStockReservationInfoDialog";
import FreeStockUploadDialog from "../dialogs/FreeStockUploadDialog";
import FreeStockBulkReservationDialog from "../dialogs/FreeStockBulkReservationDialog";
import FreeStockReserveDialog from "../dialogs/FreeStockReserveDialog";
import FreeStockReleaseDialog from "../dialogs/FreeStockReleaseDialog";
import FreeStockTransferDialog from "../dialogs/FreeStockTransferDialog";
import FreeStockUploadHistory from "../dialogs/FreeStockUploadHistory";
import { FreeStockApiError } from "../../../../utils/free-stock/freeStockErrors";

const errorText = (error: Error | null) => {
  if (!error) return "";
  if (error.message === "Failed to fetch") {
    return "Unable to reach the server. Please try again.";
  }
  return error instanceof FreeStockApiError && error.details.length > 0
    ? `${error.message}\n${error.details.join("\n")}`
    : error.message;
};
export default function FreeStockAdminScreen({
  role = "ADMIN",
}: {
  role?: FreeStockRole;
}) {
  const stock = useFreeStock();
  const { data, filters, refresh, statusSummary, myReservations } = stock;
  const [selectedRows, setSelectedRows] = useState<FreeStockRow[]>([]);
  const [detailId, setDetailId] = useState<{
    id: number;
    reservationId?: number;
  } | null>(null);
  const [reservationInfoId, setReservationInfoId] = useState<number | null>(
    null,
  );
  const [upload, setUpload] = useState<"stock" | "reservation" | null>(null);
  const [reserveRows, setReserveRows] = useState<FreeStockRow[] | null>(null);
  const [releaseRows, setReleaseRows] = useState<FreeStockRow[] | null>(null);
  const [transferRows, setTransferRows] = useState<FreeStockRow[] | null>(null);
  const [history, setHistory] = useState(false);
  const [soView, setSoView] = useState(false);
  const [distinctSoRequiredQty, setDistinctSoRequiredQty] = useState<
    string | null
  >(null);
  const [distinctSoError, setDistinctSoError] = useState<Error | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [actionError, setActionError] = useState<Error | null>(null);

  const admin = role === "ADMIN";
  const showTransfer = admin && stock.status === "RESERVED" && !stock.mine;
  // Reserved tab comes grouped by SO; every other tab is a flat list.
  const rows: FreeStockRow[] = !data
    ? []
    : data.groupedBy === "SO_NUMBER"
      ? data.data.flatMap((group) => group.items)
      : data.data;
  const getSelectionId = (row: FreeStockRow) =>
    data?.groupedBy === "SO_NUMBER" ? (row.reservationId ?? -1) : row.id;

  const selected = selectedRows.map(getSelectionId);

  const handleSelection = (ids: number[]) => {
    setSelectedRows((previous) => {
      const rowMap = new Map<number, FreeStockRow>();

      previous.forEach((row) => {
        rowMap.set(getSelectionId(row), row);
      });

      rows.forEach((row) => {
        rowMap.set(getSelectionId(row), row);
      });

      return ids.flatMap((id) => {
        const row = rowMap.get(id);
        return row ? [row] : [];
      });
    });
  };

  const clearSelection = useCallback(() => {
    setSelectedRows([]);
  }, []);

  const refreshAndClear = useCallback(() => {
    clearSelection();
    refresh();
  }, [clearSelection, refresh]);

  const pending = stock.loading;
  // One toast for all errors; identical messages (e.g. server down) show once
  useEffect(() => {
    const messages = Array.from(
      new Set(
        [stock.error, actionError, distinctSoError]
          .map(errorText)
          .filter(Boolean),
      ),
    );
    if (messages.length) showGlobalMessage(messages.join("\n"), "error");
  }, [stock.error, actionError, distinctSoError]);

  useEffect(() => {
    const controller = new AbortController();

    void freeStockApi
      .distinctSo({ page: 1, limit: 1 }, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;

        setDistinctSoRequiredQty(result.totalRequiredQty ?? null);
        setDistinctSoError(null);
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return;

        setDistinctSoRequiredQty(null);
        setDistinctSoError(
          reason instanceof Error
            ? reason
            : new Error("Unable to load Distinct SO Count."),
        );
      });

    return () => controller.abort();
  }, [data]);

  const success = (message: string) => {
    setUpload(null);
    setReserveRows(null);
    setReleaseRows(null);
    setTransferRows(null);
    clearSelection();
    setActionError(null);
    showGlobalMessage(message, "success");
    refresh();
  };

  const download = async (template: boolean) => {
    if (downloading) return;

    setDownloading(true);
    setActionError(null);

    try {
      if (template) {
        await downloadReservationTemplate();
      } else {
        await exportStock(filters);
      }
    } catch (reason) {
      setActionError(
        reason instanceof Error ? reason : new Error("Download failed."),
      );
    } finally {
      setDownloading(false);
    }
  };

  const release = (row: FreeStockRow) => {
    setDetailId(null);
    setReleaseRows([row]);
  };

  return (
    <Box
      sx={{
        px: 2,
        py: 2,
        width: "100%",
        minWidth: 0,
      }}
    >
      <FreeStockStatusCards
        status={stock.status}
        admin={admin}
        summary={statusSummary}
        onChange={(status) => {
          if (stock.status !== status || stock.mine || soView) {
            clearSelection();
          }

          setSoView(false);
          stock.changeStatus(status);
        }}
        mine={stock.mine}
        myReservations={myReservations}
        onMineChange={(value) => {
          if (stock.mine !== value || soView) {
            clearSelection();
          }

          setSoView(false);
          stock.changeMine(value);
        }}
        distinctSoRequiredQty={distinctSoRequiredQty}
        distinctSoSelected={soView}
        onDistinctSoClick={() => {
          clearSelection();
          setSoView(true);
        }}
      />

      <Box
        sx={{
          mt: 1,
          width: "100%",
          minWidth: 0,
          bgcolor: "background.paper",
        }}
      >
        {soView ? (
          <FreeStockSoTable zones={stock.zones} onChanged={refreshAndClear} />
        ) : (
          <>
            <Box sx={{ px: 2, py: 1 }}>
              <FreeStockToolbar
                admin={admin}
                search={stock.searchInput}
                onSearch={stock.setSearchInput}
                onSubmitSearch={stock.submitSearch}
                onClearSearch={stock.clearSearch}
                zoneId={stock.zoneId}
                zones={stock.zones}
                onZoneChange={stock.changeZone}
                reservedDays={stock.reservedDays}
                onReservedDaysChange={stock.changeReservedDays}
                onClearFilters={stock.clearReservationFilters}
                selectedCount={selectedRows.length}
                selectedRows={selectedRows}
                onClearSelection={clearSelection}
                pending={pending || !data}
                downloading={downloading}
                hasData={Boolean(data)}
                onDownload={download}
                onUpload={setUpload}
                onReserve={setReserveRows}
                onRelease={setReleaseRows}
                showTransfer={showTransfer}
                onTransfer={setTransferRows}
                onHistory={setHistory}
              />
            </Box>
            {data?.groupedBy === "SO_NUMBER" ? (
              <FreeStockGroupedTable
                role={role}
                mine={stock.mine}
                groups={data.data}
                total={data.pagination.total}
                page={stock.page}
                size={stock.size}
                loading={pending}
                selected={selected}
                onSelect={handleSelection}
                onPage={stock.setPage}
                onSize={stock.changeSize}
                onView={(id, reservationId) =>
                  setDetailId({ id, reservationId })
                }
                onInfo={setReservationInfoId}
                onRelease={release}
              />
            ) : (
              <FreeStockTable
                rows={rows}
                role={role}
                status={stock.status}
                onStockChanged={refreshAndClear}
                total={data?.pagination.total ?? 0}
                page={stock.page}
                size={stock.size}
                loading={pending}
                selected={selected}
                onSelect={handleSelection}
                onPage={stock.setPage}
                onSize={stock.changeSize}
                onView={(id, reservationId) =>
                  setDetailId({ id, reservationId })
                }
                onInfo={setReservationInfoId}
                onRelease={release}
              />
            )}
          </>
        )}
      </Box>

      {detailId !== null && (
        <FreeStockDetailDialog
          id={detailId.id}
          reservationId={detailId.reservationId}
          role={role}
          onClose={() => setDetailId(null)}
        />
      )}

      {reservationInfoId !== null && (
        <FreeStockReservationInfoDialog
          id={reservationInfoId}
          onClose={() => setReservationInfoId(null)}
        />
      )}

      {upload === "reservation" && (
        <FreeStockBulkReservationDialog
          admin={admin}
          onClose={() => setUpload(null)}
          onChanged={refreshAndClear}
        />
      )}
      {upload === "stock" && (
        <FreeStockUploadDialog
          mode={upload}
          onClose={() => setUpload(null)}
          onSuccess={success}
          onChanged={refreshAndClear}
        />
      )}

      {reserveRows && (
        <FreeStockReserveDialog
          admin={admin}
          rows={reserveRows}
          onClose={() => setReserveRows(null)}
          onSuccess={success}
          onChanged={refreshAndClear}
        />
      )}

      {releaseRows && (
        <FreeStockReleaseDialog
          role={role}
          rows={releaseRows}
          onClose={() => setReleaseRows(null)}
          onSuccess={success}
          onChanged={refreshAndClear}
        />
      )}

      {transferRows && (
        <FreeStockTransferDialog
          rows={transferRows}
          onClose={() => setTransferRows(null)}
          onSuccess={success}
        />
      )}
      {history && <FreeStockUploadHistory onClose={() => setHistory(false)} />}
    </Box>
  );
}

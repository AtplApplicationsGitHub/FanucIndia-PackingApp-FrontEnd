"use client";

import { useEffect, useRef, useState } from "react";
import { Box } from "@mui/material";

import { formatDateTimeIST } from "@/common/utils/dateTime";

import AuditTableDialog from "../shared/AuditTableDialog";
import ConfirmDeleteDialog from "@/common/components/ConfirmDeleteDialog";

import RfidPrintToolbar from "./RfidPrintToolbar";
import RfidPrintTable from "./RfidPrintTable";
import RfidImportDialog from "./RfidImportDialog";
import RfidAddDialog from "./RfidAddDialog";
import RfidPrinterDialog from "./RfidPrinterDialog";

import { useRfidPrint } from "../../hooks/rfid-print/useRfidPrint";

import { readRfidResponse } from "../../utils/rfid-print/rfidApi";
import { parseRfidExcel } from "../../utils/rfid-print/rfidExcel";
import { showGlobalMessage } from "../../utils/shared/auditEvents";
import { API, fetchWithAuth } from "@/common/lib/endpoints";
import type {
  RfidExcelData,
  RfidPrintRow,
  RfidTagInput,
  RfidImportMapping,
  RfidPendingImport,
  RfidImportResponse,
  RfidCreateResponse,
  RfidPrintResponse,
  RfidPrintHistory,
  RfidLogsResponse,
} from "../../types/rfidPrint";

export default function RfidPrintScreen() {
  const rfid = useRfidPrint();

  const [uploading, setUploading] = useState(false);
  const [deleteIds, setDeleteIds] = useState<number[]>([]);
  const [deleting, setDeleting] = useState(false);
  const deleteInFlight = useRef(false);

  const [excelData, setExcelData] = useState<RfidExcelData | null>(null);

  const [addOpen, setAddOpen] = useState(false);

  const [printIds, setPrintIds] = useState<number[]>([]);
  const [pendingImport, setPendingImport] = useState<RfidPendingImport | null>(
    null,
  );
  const [pendingManual, setPendingManual] = useState<RfidTagInput | null>(null);
  const [historyRow, setHistoryRow] = useState<RfidPrintRow | null>(null);
  const [printHistory, setPrintHistory] = useState<RfidPrintHistory[]>([]);

  const [logsLoading, setLogsLoading] = useState(false);

  const [logsError, setLogsError] = useState("");
  const [logsPage, setLogsPage] = useState(0);
  const [logsTotal, setLogsTotal] = useState(0);

  const LOGS_PAGE_SIZE = 5;

  // Reads the uploaded excel file
  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const data = await parseRfidExcel(file);
      setExcelData(data);
    } catch {
      showGlobalMessage("Unable to read the Excel file.", "error");
    } finally {
      setUploading(false);
    }
  };

  // Imports the excel data, with optional printing
  const submitImport = async (
    payload: RfidPendingImport,
    printerId?: number,
  ) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", payload.file);
      formData.append("displayTextColumn", String(payload.displayTextColumn));
      formData.append("tagNumberColumn", String(payload.tagNumberColumn));
      if (printerId !== undefined) {
        formData.append("printerId", String(printerId));
      }
      const response = await fetchWithAuth(API.RFID_TAG_PRINT.IMPORT, {
        method: "POST",
        body: formData,
      });
      const result = await readRfidResponse<RfidImportResponse>(
        response,
        "Failed to import RFID tags.",
      );
      setExcelData(null);
      setPendingImport(null);
      setPrintIds([]);
      rfid.refreshAfterImport();
      if (!result.print) {
        showGlobalMessage(
          `${result.importedCount} records imported successfully.`,
          "success",
        );

        return;
      }
      if (result.print.status === "SENT") {
        showGlobalMessage(
          `${result.importedCount} records imported. Print request sent successfully.`,
          "success",
        );
      } else {
        showGlobalMessage(
          `${result.importedCount} records imported. ${
            result.print.message ||
            result.print.error ||
            "Check the printer before reprinting."
          }`,
          "warning",
        );
      }
    } catch (error) {
      showGlobalMessage(
        error instanceof Error ? error.message : "Failed to import RFID tags.",
        "error",
      );
    } finally {
      setUploading(false);
    }
  };

  // Decides whether to import directly or open the printer dialog
  const handleImport = (mapping: RfidImportMapping, print = false) => {
    if (!excelData) return;

    const payload: RfidPendingImport = {
      file: excelData.file,
      rowCount: excelData.rows.length,
      displayTextColumn: mapping.displayTextColumn,
      tagNumberColumn: mapping.tagNumberColumn,
    };

    if (print) {
      setPendingImport(payload);
      return;
    }

    // Submit the import directly
    void submitImport(payload);
  };

  // Manual creation of single RFID tags stores the input
  const handleManualPrint = (item: RfidTagInput) => {
    setPendingManual(item);
  };

  // Creates a single RFID tag and returns the created row
  const createManualTag = async (
    item: RfidTagInput,
  ): Promise<RfidCreateResponse> => {
    const response = await fetchWithAuth(API.RFID_TAG_PRINT.CREATE, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        displayText: item.tagName,
        tagNumber: item.tagNumber,
      }),
    });

    return readRfidResponse<RfidCreateResponse>(
      response,
      "Failed to create RFID tag.",
    );
  };
  // Creates a single RFID tag and saves it, then refreshes the table
  const handleManualSave = async (item: RfidTagInput) => {
    if (uploading) return;

    setUploading(true);

    try {
      await createManualTag(item);

      setAddOpen(false);

      rfid.refreshAfterImport();

      showGlobalMessage("RFID tag saved successfully.", "success");
    } catch (error) {
      showGlobalMessage(
        error instanceof Error ? error.message : "Failed to save RFID tag.",
        "error",
      );
    } finally {
      setUploading(false);
    }
  };
  const handleDelete = async () => {
    if (deleteInFlight.current || uploading || !deleteIds.length) return;
    deleteInFlight.current = true;
    setDeleting(true);
    const ids = [...deleteIds];
    try {
      const response = await fetchWithAuth(API.RFID_TAG_PRINT.DELETE, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rowIds: ids }),
      });
      const result = await readRfidResponse<{ deletedCount: number }>(
        response,
        "Failed to delete RFID tags.",
      );
      rfid.removeSelection(ids);
      setDeleteIds([]);
      rfid.refresh();
      showGlobalMessage(
        result.deletedCount === 1
          ? "RFID tag deleted successfully."
          : `${result.deletedCount} RFID tags deleted successfully.`,
        "success",
      );
    } catch (error) {
      showGlobalMessage(
        error instanceof Error ? error.message : "Failed to delete RFID tags.",
        "error",
      );
    } finally {
      deleteInFlight.current = false;
      setDeleting(false);
    }
  };

  // Calls the API to print existing RFID records.
  const submitPrint = async (
    printerId: number,
    rowIds: number[],
  ): Promise<RfidPrintResponse> => {
    const response = await fetchWithAuth(API.RFID_TAG_PRINT.PRINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        printerId,
        rowIds,
      }),
    });

    return readRfidResponse<RfidPrintResponse>(
      response,
      "Failed to print RFID tags.",
    );
  };

  const handlePrint = async (printerId: number, rowIds: number[]) => {
    if (uploading) return;
    // Handles excel importing and printing
    if (pendingImport) {
      await submitImport(pendingImport, printerId);
      return;
    }

    setUploading(true);

    let createdId: number | null = null;

    try {
      let ids = rowIds;

      // Manual creation
      if (pendingManual) {
        const created = await createManualTag(pendingManual);

        createdId = created.id;
        ids = [created.id];

        setPendingManual(null);
        setAddOpen(false);
        setPrintIds(ids);
      }

      // Printing the selected rows(Both manual and existing)
      const result = await submitPrint(printerId, ids);

      setPrintIds([]);

      if (createdId !== null) {
        rfid.refreshAfterImport();
      } else {
        rfid.refresh();
      }

      if (result.status === "SENT") {
        showGlobalMessage(
          result.message || "Print request sent successfully.",
          "success",
        );
      } else {
        showGlobalMessage(
          result.message ||
            result.error ||
            "Check the printer before reprinting.",
          "warning",
        );
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to print RFID tags.";

      if (createdId !== null) {
        rfid.refreshAfterImport();

        showGlobalMessage(`RFID tag saved. ${message}`, "warning");
      } else {
        showGlobalMessage(message, "error");
      }

      if (createdId === null && rowIds.length > 0) {
        rfid.refresh();
      }
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    if (!historyRow) return;

    const controller = new AbortController();

    const loadLogs = async () => {
      setLogsLoading(true);
      setPrintHistory([]);
      setLogsError("");

      try {
        const params = new URLSearchParams({
          page: String(logsPage + 1),
          limit: String(LOGS_PAGE_SIZE),
        });

        const response = await fetchWithAuth(
          `${API.RFID_TAG_PRINT.LOGS(historyRow.id)}?${params}`,
          {
            method: "GET",
            signal: controller.signal,
          },
        );

        const result = await readRfidResponse<RfidLogsResponse>(
          response,
          "Failed to load print history.",
        );

        if (!controller.signal.aborted) {
          setPrintHistory(result.data);
          setLogsTotal(result.pagination.total);
        }
      } catch (error) {
        if (controller.signal.aborted) return;

        const message =
          error instanceof Error
            ? error.message
            : "Failed to load print history.";

        setLogsError(message);
        showGlobalMessage(message, "error");
      } finally {
        if (!controller.signal.aborted) {
          setLogsLoading(false);
        }
      }
    };

    void loadLogs();

    return () => controller.abort();
  }, [historyRow, logsPage]);

  return (
    <Box sx={{ width: "100%" }}>
      <RfidPrintToolbar
        search={rfid.search}
        fromDate={rfid.fromDate}
        toDate={rfid.toDate}
        selectedCount={rfid.selected.length}
        uploading={uploading || deleting}
        loading={rfid.loading}
        onSearchChange={rfid.changeSearch}
        onFromDateChange={rfid.changeFromDate}
        onToDateChange={rfid.changeToDate}
        onUpload={handleUpload}
        onAdd={() => setAddOpen(true)}
        onPrint={() => setPrintIds([...rfid.selected])}
        onDelete={() => setDeleteIds([...rfid.selected])}
      />

      <RfidPrintTable
        rows={rfid.rows}
        loading={rfid.loading || uploading || deleting}
        total={rfid.total}
        page={rfid.page}
        size={rfid.size}
        selected={rfid.selected}
        onSelect={rfid.toggleRow}
        onSelectAll={rfid.togglePage}
        onClearSelection={rfid.clearSelection}
        onPage={rfid.setPage}
        onSize={rfid.changeSize}
        onPrint={(row) => setPrintIds([row.id])}
        onDelete={(row) => setDeleteIds([row.id])}
        onLogs={(row) => {
          setLogsPage(0);
          setLogsTotal(0);
          setHistoryRow(row);
        }}
      />

      <ConfirmDeleteDialog
        open={deleteIds.length > 0}
        loading={deleting}
        onCancel={() => {
          if (!deleteInFlight.current) setDeleteIds([]);
        }}
        onConfirm={handleDelete}
        confirmText="DELETE"
        description={
          deleteIds.length === 1
            ? "Are you sure you want to delete this RFID tag?"
            : `Are you sure you want to delete these ${deleteIds.length} RFID tags?`
        }
      />

      {excelData && (
        <RfidImportDialog
          data={excelData}
          uploading={uploading}
          onClose={() => setExcelData(null)}
          onImport={handleImport}
          open={!pendingImport}
        />
      )}

      {addOpen && (
        <RfidAddDialog
          onClose={() => setAddOpen(false)}
          onSave={handleManualSave}
          onPrint={handleManualPrint}
          uploading={uploading}
          open={!pendingManual}
        />
      )}

      {(printIds.length > 0 ||
        pendingImport !== null ||
        pendingManual !== null) && (
        <RfidPrinterDialog
          rowIds={printIds}
          count={
            pendingImport?.rowCount ?? (pendingManual ? 1 : printIds.length)
          }
          submitting={uploading}
          onClose={() => {
            setPrintIds([]);

            if (pendingManual) {
              setAddOpen(true);
            }

            setPendingImport(null);
            setPendingManual(null);
          }}
          onPrint={handlePrint}
        />
      )}
      <AuditTableDialog
        open={historyRow !== null}
        title="PRINT HISTORY"
        serverPagination
        currentPage={logsPage}
        totalRecords={logsTotal}
        pageSize={LOGS_PAGE_SIZE}
        onPageChange={setLogsPage}
        width={850}
        serialColumnWidth={45}
        showSerialNumber
        columns={[
          { label: "Status", width: 90 },
          { label: "Error", width: 250 },
          { label: "Printed By", width: 120 },
          { label: "Printed At", width: 180 },
        ]}
        rows={printHistory.map((entry) => [
          entry.status,
          entry.error || "-",
          entry.printedBy || "-",
          formatDateTimeIST(entry.printedAt ?? entry.attemptedAt),
        ])}
        emptyText={
          logsLoading
            ? "Loading print history..."
            : logsError || "No print history found."
        }
        onClose={() => {
          setHistoryRow(null);
          setPrintHistory([]);
          setLogsError("");
        }}
      />
    </Box>
  );
}

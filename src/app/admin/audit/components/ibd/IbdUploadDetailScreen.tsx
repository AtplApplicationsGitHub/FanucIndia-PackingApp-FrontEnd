"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import {
  alpha,
  Box,
  Checkbox,
  CircularProgress,
  IconButton,
  InputBase,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
  Tooltip,
  useTheme,
  FormControlLabel,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import PrintIcon from "@mui/icons-material/Print";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { formatDateTimeIST } from "@/common/utils/dateTime";
import CommonButton from "@/common/components/CommonButton";
import { useIbdUploadRows } from "../../hooks/ibd/useIbdUploadRows";
import IbdPrintDialog from "./IbdPrintDialog";
import AuditTableDialog from "../shared/AuditTableDialog";
import type { IbdRow } from "../../types/ibd";

const COLUMNS: {
  label: string;
  value: (r: IbdRow) => string | number | null;
}[] = [
  { label: "Inbound delivery", value: (r) => r.inboundDelivery },
  { label: "Material number", value: (r) => r.materialNumber },
  { label: "Material description", value: (r) => r.materialDescription },
  { label: "Customer name", value: (r) => r.customerName },
  { label: "Customer M", value: (r) => r.customerM },
  { label: "FIL purchase", value: (r) => r.filPurchase },
  { label: "FJ OA number", value: (r) => r.fjOaNumber },
  { label: "FJ invoice", value: (r) => r.fjInvoice },
  {
    label: "Invoice date",
    value: (r) => {
      const value = r.invoiceDate;
      if (!value || !/^\d{4}-\d{2}-\d{2}T/.test(value)) return value;

      return new Date(value)
        .toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          timeZone: "UTC",
        })
        .replace(/ /g, ".")
        .toUpperCase();
    },
  },
  { label: "Case number", value: (r) => r.caseNumber },
  { label: "FIL SO number", value: (r) => r.filSoNumber },
  { label: "FIL PO Date", value: (r) => r.filPoDate },
  { label: "Refill", value: (r) => r.refill },
];

export default function IbdUploadDetailScreen() {
  const theme = useTheme();
  const { uploadId: uploadIdParam } = useParams<{ uploadId: string }>();
  const uploadId = Number(uploadIdParam);

  const {
    upload,
    rows,
    pagination,
    params,
    loading,
    selected,
    updateParams,
    toggleRow,
    togglePage,
    clearSelection,
    refresh,
  } = useIbdUploadRows(uploadId);

  const [searchInput, setSearchInput] = useState(params.search);
  const [printOpen, setPrintOpen] = useState(false);
  const [historyRow, setHistoryRow] = useState<IbdRow | null>(null);

  const pageSelectedCount = rows.filter((r) => selected.has(r.id)).length;
  const allOnPage = rows.length > 0 && pageSelectedCount === rows.length;
  const someOnPage = pageSelectedCount > 0 && !allOnPage;

  const headCellSx = {
    fontWeight: 700,
    fontFamily: "inherit",
    fontSize: "0.8rem",
    color: theme.palette.primary.contrastText,
    whiteSpace: "normal" as const,
    lineHeight: 1.2,
  };
  const colSpan = COLUMNS.length + 2;

  return (
    <Box sx={{ width: "100%" }}>
      <Box sx={{ px: 2, pt: 0, pb: 2, mt: -1 }}>
        <Box sx={{ display: "flex", justifyContent: "center" }}>
          <Paper
            elevation={0}
            sx={(t) => ({
              width: "fit-content",
              maxWidth: "100%",
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: 1.5,
              px: 2,
              py: 1,
              borderRadius: 2,
              border: `1px solid ${t.palette.divider}`,
              boxShadow: "0 1px 2px rgba(16, 24, 40, 0.05)",
              bgcolor: "background.paper",
            })}
          >
            <Box
              component="form"
              onSubmit={(e) => {
                e.preventDefault();
                updateParams({
                  search: searchInput.trim().replace(/\s+/g, " "),
                  page: 1,
                });
              }}
              sx={{
                p: "2px 4px",
                display: "flex",
                alignItems: "center",
                width: { xs: "100%", sm: 280 },
                border: 1,
                borderColor: (t) =>
                  t.palette.mode === "dark"
                    ? "rgba(255, 255, 255, 0.23)"
                    : "#e0e0e0",
                borderRadius: "4px",
                height: 40,
                bgcolor: "background.paper",
              }}
            >
              <InputBase
                sx={{ ml: 1, flex: 1, fontSize: "14px" }}
                placeholder="Search rows"
                inputProps={{ "aria-label": "search rows" }}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
              {searchInput && (
                <IconButton
                  sx={{ p: "5px" }}
                  aria-label="clear search"
                  onClick={() => {
                    setSearchInput("");
                    updateParams({ search: "", page: 1 });
                  }}
                >
                  <ClearIcon sx={{ fontSize: 20 }} />
                </IconButton>
              )}
              <IconButton type="submit" sx={{ p: "5px" }} aria-label="search">
                <SearchIcon sx={{ fontSize: 20 }} />
              </IconButton>
            </Box>
            <FormControlLabel
              control={
                <Checkbox
                  size="small"
                  checked={params.printFilter === "ALL"}
                  disabled={printOpen}
                  onChange={(e) => {
                    clearSelection();

                    updateParams({
                      printFilter: e.target.checked ? "ALL" : "NOT_PRINTED",
                      page: 1,
                    });
                  }}
                />
              }
              label="Show Printed"
              sx={{
                m: 0,
                "& .MuiFormControlLabel-label": {
                  fontSize: "14px",
                  whiteSpace: "nowrap",
                },
              }}
            />
            <CommonButton
              onClick={() => setPrintOpen(true)}
              disabled={loading || printOpen || selected.size === 0}
              startIcon={<PrintIcon />}
            >
              PRINT{selected.size ? ` (${selected.size})` : ""}
            </CommonButton>
          </Paper>
        </Box>
      </Box>
      {/* TABLE */}
      <Box sx={{ px: 2 }}>
        <Box sx={{ width: "100%", bgcolor: "background.paper" }}>
          <TableContainer
            component={Paper}
            elevation={0}
            sx={{ borderRadius: 0 }}
          >
            <Table
              sx={{
                minWidth: 0,
                "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(odd)": {
                  backgroundColor: alpha(theme.palette.primary.main, 0.25),
                },
                "& .MuiTableBody-root .MuiTableRow-root:hover": {
                  backgroundColor: alpha(theme.palette.primary.main, 0.2),
                },
                "& .MuiTableCell-root": {
                  borderBottom: "none",
                  py: 0,
                  px: 0.75,
                  fontSize: "0.8rem",
                  fontFamily: "inherit",
                  lineHeight: 1.4,
                  whiteSpace: "nowrap",
                },
              }}
            >
              <TableHead sx={{ bgcolor: theme.palette.primary.main }}>
                <TableRow sx={{ height: 40 }}>
                  <TableCell padding="checkbox" sx={headCellSx}>
                    <Checkbox
                      size="small"
                      checked={allOnPage}
                      indeterminate={someOnPage}
                      onChange={togglePage}
                      disabled={loading || printOpen || rows.length === 0}
                      inputProps={{ "aria-label": "select all rows on page" }}
                      sx={{
                        color: theme.palette.primary.contrastText,
                        "&.Mui-checked, &.MuiCheckbox-indeterminate": {
                          color: theme.palette.primary.contrastText,
                        },
                      }}
                    />
                  </TableCell>
                  <TableCell sx={headCellSx} align="center">
                    Actions
                  </TableCell>
                  {COLUMNS.map((c) => (
                    <TableCell key={c.label} sx={headCellSx}>
                      {c.label}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={colSpan} align="center" sx={{ py: 4 }}>
                      <CircularProgress size={24} />
                    </TableCell>
                  </TableRow>
                ) : rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={colSpan} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="text.secondary">
                        {params.search || params.printFilter !== "ALL"
                          ? "No rows match your filters."
                          : "No rows found."}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((row) => (
                    <TableRow key={row.id} selected={selected.has(row.id)}>
                      <TableCell padding="checkbox">
                        <Checkbox
                          size="small"
                          checked={selected.has(row.id)}
                          disabled={loading || printOpen}
                          onChange={() => toggleRow(row.id)}
                          inputProps={{
                            "aria-label": `select row ${row.rowNumber}`,
                          }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="Print history" arrow>
                          <IconButton
                            size="small"
                            aria-label={`Print history for row ${row.rowNumber}`}
                            onClick={() => setHistoryRow(row)}
                          >
                            <InfoOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                      {COLUMNS.map((c) => (
                        <TableCell key={c.label}>
                          {c.value(row) ?? "-"}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            sx={{
              borderTop: "1px solid",
              borderColor: "divider",
              bgcolor: "background.paper",
            }}
            rowsPerPageOptions={[10, 20, 50, 100]}
            component="div"
            count={pagination.total}
            rowsPerPage={params.limit}
            page={params.page - 1}
            onPageChange={(_, nextPage) => updateParams({ page: nextPage + 1 })}
            onRowsPerPageChange={(e) =>
              updateParams({ limit: parseInt(e.target.value, 10), page: 1 })
            }
          />
        </Box>
      </Box>
      <AuditTableDialog
        open={historyRow !== null}
        title="PRINT HISTORY"
        width={850}
        serialColumnWidth={45}
        showSerialNumber={true}
        columns={[
          { label: "Status", width: 90 },
          { label: "Error", width: 250 },
          { label: "Printed By", width: 120 },
          { label: "Printed At", width: 180 },
        ]}
        rows={(historyRow?.printHistory ?? []).map((entry) => {
          const date =
            entry.printedAt ?? entry.completedAt ?? entry.attemptedAt;

          return [
            entry.status ?? "-",
            entry.error || "-",
            entry.printedBy ?? "-",
            date ? formatDateTimeIST(date) : "-",
          ];
        })}
        emptyText={
          historyRow?.printHistory === undefined
            ? "Print history is unavailable."
            : "No print history found."
        }
        onClose={() => setHistoryRow(null)}
      />

      <IbdPrintDialog
        open={printOpen}
        onClose={() => setPrintOpen(false)}
        uploadId={uploadId}
        mode="SELECTED"
        rowIds={Array.from(selected)}
        totalRows={upload?.rowCount ?? pagination.total}
        onSuccess={() => {
          clearSelection();
          void refresh();
        }}
        onFailure={() => {
          void refresh();
        }}
      />
    </Box>
  );
}

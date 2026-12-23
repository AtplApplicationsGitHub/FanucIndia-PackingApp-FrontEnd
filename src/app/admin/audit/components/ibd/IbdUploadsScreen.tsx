"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  alpha,
  Box,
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
  Tooltip,
  Typography,
  useTheme,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  TextField,
  Checkbox,
  FormControlLabel,
  Link as MuiLink,
} from "@mui/material";
import HistoryIcon from "@mui/icons-material/History";
import AuditTableDialog from "../shared/AuditTableDialog";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import VisibilityIcon from "@mui/icons-material/Visibility";
import PrintIcon from "@mui/icons-material/Print";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { formatDateTimeIST } from "@/common/utils/dateTime";
import ExcelUploadButton from "../shared/ExcelUploadButton";
import { useIbdUploads } from "../../hooks/ibd/useIbdUploads";
import IbdPrintDialog from "./IbdPrintDialog";
import type { IbdUpload } from "../../types/ibd";
import { showGlobalMessage } from "../../utils/shared/auditEvents";

const UPLOAD_HINT = "Upload a .xlsx file.";

export default function IbdUploadsScreen() {
  const theme = useTheme();
  const router = useRouter();
  const {
    uploads,
    pagination,
    params,
    searchInput,
    setSearchInput,
    loading,
    uploading,
    updateParams,
    refresh,
    upload,
  } = useIbdUploads();

  const [printUpload, setPrintUpload] = useState<IbdUpload | null>(null);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const [actionRow, setActionRow] = useState<IbdUpload | null>(null);
  const [historyUpload, setHistoryUpload] = useState<IbdUpload | null>(null);
  const handleMenuClose = () => {
    setAnchorEl(null);
    setActionRow(null);
  };
  const openUpload = (uploadId: number) => {
    const qs = new URLSearchParams(window.location.search);
    qs.set("page", String(params.page));
    qs.set("limit", String(params.limit));
    qs.set("search", params.search);
    qs.set("searchInput", searchInput);
    qs.set("uploadedDate", params.uploadedDate);
    qs.set("printFilter", params.printFilter);

    // Save the current list entry without adding another history entry.
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}?${qs.toString()}`,
    );

    router.push(`/admin/audit/ibd/${uploadId}`);
  };

  const headCellSx = {
    fontWeight: 700,
    color: theme.palette.primary.contrastText,
    whiteSpace: "nowrap" as const,
  };

  return (
    <Box sx={{ width: "100%" }}>
      {/* TOOLBAR: search + upload */}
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
            {/* SEARCH */}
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
                placeholder="Search"
                inputProps={{ "aria-label": "search uploads" }}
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
            {/* UPLOADED DATE FILTER */}
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DatePicker
                label="Date"
                format="DD-MM-YYYY"
                value={params.uploadedDate ? dayjs(params.uploadedDate) : null}
                minDate={dayjs().subtract(6, "day").startOf("day")}
                maxDate={dayjs().endOf("day")}
                disableFuture
                onChange={(value, context) => {
                  if (context.validationError) return;

                  updateParams({
                    uploadedDate: value ? value.format("YYYY-MM-DD") : "",
                    page: 1,
                  });
                }}
                slotProps={{
                  field: {
                    clearable: true,
                  },
                  textField: {
                    size: "small",
                    sx: {
                      width: { xs: "100%", sm: 185 },
                      "& .MuiInputBase-root": {
                        height: 40,
                        fontSize: "14px",
                      },
                    },
                  },
                }}
              />
            </LocalizationProvider>
            <FormControlLabel
              control={
                <Checkbox
                  size="small"
                  checked={params.printFilter === "ALL"}
                  onChange={(e) =>
                    updateParams({
                      printFilter: e.target.checked ? "ALL" : "NOT_PRINTED",
                      page: 1,
                    })
                  }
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
            <Box sx={{ minWidth: 0, display: "flex", alignItems: "center" }}>
              <ExcelUploadButton
                file={null}
                onChange={(file) => {
                  if (file) void upload(file);
                }}
                onError={(message) => showGlobalMessage(message, "error")}
                disabled={uploading}
                uploadTooltip={UPLOAD_HINT}
              />
            </Box>

            {uploading && <CircularProgress size={20} />}
          </Paper>
        </Box>
      </Box>

      {/* TABLE */}
      <Box sx={{ px: 2 }}>
        <Box
          sx={{
            width: "100%",
            bgcolor: "background.paper",
          }}
        >
          <TableContainer
            component={Paper}
            elevation={0}
            sx={{ borderRadius: 0 }}
          >
            <Table
              sx={{
                minWidth: 650,
                "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(odd)": {
                  backgroundColor: alpha(theme.palette.primary.main, 0.25),
                },
                "& .MuiTableBody-root .MuiTableRow-root:hover": {
                  backgroundColor: alpha(theme.palette.primary.main, 0.2),
                },
                "& .MuiTableCell-root": {
                  borderBottom: "none",
                  py: 0.5,
                  px: 1,
                  fontSize: "0.875rem",
                  whiteSpace: "nowrap",
                },
              }}
            >
              <TableHead sx={{ bgcolor: theme.palette.primary.main }}>
                <TableRow sx={{ height: 40 }}>
                  <TableCell sx={{ ...headCellSx, width: "1%" }} align="center">
                    ACTIONS
                  </TableCell>
                  <TableCell sx={headCellSx}>FILE NAME</TableCell>
                  <TableCell sx={headCellSx}>INVOICE NO.</TableCell>
                  <TableCell sx={headCellSx}>TOTAL ROWS</TableCell>
                  <TableCell sx={headCellSx}>UPLOADED BY</TableCell>
                  <TableCell sx={headCellSx}>UPLOADED AT</TableCell>
                  <TableCell sx={headCellSx}>PRINTED BY</TableCell>
                  <TableCell sx={headCellSx}>PRINTED AT</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                      <CircularProgress size={24} />
                    </TableCell>
                  </TableRow>
                ) : uploads.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="text.secondary">
                        {params.search ||
                        params.uploadedDate ||
                        params.printFilter !== "ALL"
                          ? "No uploads match your filters."
                          : "No uploads yet."}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  uploads.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell align="center" sx={{ width: "1%" }}>
                        <Tooltip title="Actions" arrow>
                          <IconButton
                            size="small"
                            aria-label={`Actions for ${row.fileName}`}
                            onClick={(e) => {
                              setAnchorEl(e.currentTarget);
                              setActionRow(row);
                            }}
                          >
                            <MoreVertIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                      <TableCell>{row.fileName}</TableCell>
                      <TableCell>
                        {row.invoiceNumbers?.length ? (
                          <MuiLink
                            component="button"
                            variant="body2"
                            onClick={() => openUpload(row.id)}
                            aria-label={`Open ${row.invoiceNumbers.join(", ")}`}
                            sx={{
                              fontWeight: 600,
                              cursor: "pointer",
                            }}
                          >
                            {row.invoiceNumbers.join(", ")}
                          </MuiLink>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell>{row.rowCount}</TableCell>
                      <TableCell>{row.uploadedByName}</TableCell>
                      <TableCell>{formatDateTimeIST(row.uploadedAt)}</TableCell>
                      <TableCell>{row.printedBy ?? "-"}</TableCell>
                      <TableCell>{formatDateTimeIST(row.printedAt)}</TableCell>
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
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "left",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "left",
        }}
      >
        <MenuItem
          disabled={loading || actionRow?.canPrint !== true || !!printUpload}
          onClick={() => {
            if (!actionRow || !actionRow.canPrint) return;

            setPrintUpload(actionRow);
            handleMenuClose();
          }}
        >
          <ListItemIcon>
            <PrintIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Print</ListItemText>
        </MenuItem>

        <MenuItem
          onClick={() => {
            if (!actionRow) return;

            openUpload(actionRow.id);
            handleMenuClose();
          }}
        >
          <ListItemIcon>
            <VisibilityIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>View</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (!actionRow) return;

            setHistoryUpload(actionRow);
            handleMenuClose();
          }}
        >
          <ListItemIcon>
            <HistoryIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Logs</ListItemText>
        </MenuItem>
      </Menu>
      <AuditTableDialog
        open={historyUpload !== null}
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
        rows={(historyUpload?.printHistory ?? []).map((entry) => {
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
          historyUpload?.printHistory === undefined
            ? "Print history is unavailable."
            : "No print history found."
        }
        onClose={() => setHistoryUpload(null)}
      />
      {printUpload && (
        <IbdPrintDialog
          open
          onClose={() => setPrintUpload(null)}
          uploadId={printUpload.id}
          mode="ALL"
          rowIds={[]}
          totalRows={printUpload.rowCount}
          onSuccess={() => {
            void refresh();
          }}
          onFailure={() => {
            void refresh();
          }}
        />
      )}
    </Box>
  );
}

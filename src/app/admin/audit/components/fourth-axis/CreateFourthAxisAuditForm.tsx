"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  alpha,
  Autocomplete,
  Box,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { FileSpreadsheet, Users, X } from "lucide-react";
import CommonButton from "@/common/components/CommonButton";
import AuditCreationPreviewLayout from "../shared/AuditCreationPreviewLayout";
import { API, fetchWithAuth } from "@/common/lib/endpoints";
import ExcelUploadButton from "../shared/ExcelUploadButton";
import OperatorListDialog from "../bom/OperatorListDialog";
import { useAuditOperators } from "../../hooks/shared/useAuditOperators";
import { useLocationSearch } from "../../hooks/location/useLocationSearch";
import type { AuditOperator } from "../../types/audit";
import { showGlobalMessage } from "../../utils/shared/auditEvents";
import { planningRoute } from "../../utils/shared/auditRoutes";
import { getBomAuditError } from "../../utils/shared/getBomAuditError";

type Preview = {
  columns: { index: number; header: string }[];
  selectedColumn: number | null;
  rows: { rowNumber: number; tagNumber: string; expectedTagCount: number }[];
  catalogCount: number;
  expectedTagCount: number;
};

async function sendWorkbook(url: string, body: FormData, fallback: string) {
  const response = await fetchWithAuth(url, { method: "POST", body });
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(getBomAuditError(result, fallback));
  return result;
}

export default function CreateFourthAxisAuditForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [operator, setOperator] = useState<AuditOperator | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [columns, setColumns] = useState<Preview["columns"]>([]);
  const [column, setColumn] = useState<number | "">("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [usersOpen, setUsersOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const operatorSearch = useLocationSearch<AuditOperator>(
    "operators",
    "FREE_STOCK",
  );
  const { operators, loading } = useAuditOperators(usersOpen, "free_stock");

  const upload = async (selected?: number) => {
    if (!file || busy) return;
    setBusy(true);
    const body = new FormData();
    body.append("file", file);
    if (selected !== undefined) body.append("tagColumn", String(selected));
    try {
      const result = await sendWorkbook(
        API.FOURTH_AXIS_AUDIT.PREVIEW,
        body,
        "Unable to preview tags.",
      );
      const data = result.data as Preview;
      if (data.selectedColumn === null) {
        setColumns(data.columns);
        setColumn("");
      } else {
        setColumns([]);
        setPreview(data);
        setPage(0);
      }
    } catch (cause) {
      showGlobalMessage(
        cause instanceof Error ? cause.message : "Unable to preview tags.",
        "error",
      );
    } finally {
      setBusy(false);
    }
  };

  const release = async () => {
    if (busy || !operator || !name.trim() || !file || !preview?.selectedColumn)
      return;
    setBusy(true);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("auditName", name.trim());
      body.append("operatorId", String(operator.id));
      body.append("tagColumn", String(preview.selectedColumn));
      const result = await sendWorkbook(
        API.FOURTH_AXIS_AUDIT.BASE,
        body,
        "Unable to release the audit.",
      );
      showGlobalMessage(result.message, "success");
      router.push(planningRoute("free_stock"));
    } catch (cause) {
      showGlobalMessage(
        cause instanceof Error ? cause.message : "Unable to release the audit.",
        "error",
      );
      setBusy(false);
    }
  };

  const back = () => {
    setPreview(null);
    setPage(0);
  };

  const rows = preview?.rows ?? [];
  const headCellSx = {
    fontWeight: 700,
    color: "primary.contrastText",
  };

  return (
    <Box sx={{ px: 2, pt: 0, pb: 2, mt: -1 }}>
      <AuditCreationPreviewLayout
        toolbar={
          <Paper
            elevation={0}
            sx={(theme) => ({
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 1,
              px: 2,
              py: 1,
              borderRadius: 2,
              border: `1px solid ${theme.palette.divider}`,
              boxShadow: "0 1px 2px rgba(16, 24, 40, 0.05)",
              bgcolor: "background.paper",
            })}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexWrap: "wrap",
                gap: 1.5,
              }}
            >
              <TextField
                size="small"
                label="Audit name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                disabled={busy}
                required
                inputProps={{ maxLength: 255, readOnly: !!preview }}
                sx={{
                  width: { xs: "100%", sm: 300 },
                  "& .MuiFormLabel-asterisk": { color: "error.main" },
                }}
              />
              <Autocomplete
                {...operatorSearch}
                size="small"
                value={operator}
                onChange={(_, value) => setOperator(value)}
                getOptionKey={(value) => value.id}
                getOptionLabel={(value) => value.name}
                isOptionEqualToValue={(a, b) => a.id === b.id}
                getOptionDisabled={(value) => value.hasModuleAccess === false}
                disabled={busy}
                sx={{
                  width: { xs: "100%", sm: 240 },
                  "& .MuiFormLabel-asterisk": { color: "error.main" },
                }}
                renderOption={({ key, ...props }, value) => (
                  <li {...props} key={key}>
                    <Box sx={{ overflowWrap: "anywhere" }}>
                      {value.name}
                      <Typography variant="body2" color="text.secondary">
                        {value.email}
                      </Typography>
                      {value.hasModuleAccess === false && (
                        <Typography variant="caption" display="block">
                          Module access not provided.
                        </Typography>
                      )}
                    </Box>
                  </li>
                )}
                renderInput={(params) => (
                  <TextField {...params} label="Operator" required />
                )}
              />
              <ExcelUploadButton
                file={file}
                disabled={busy}
                readOnly={!!preview}
                onChange={setFile}
                onError={(message) => showGlobalMessage(message, "error")}
                uploadTooltip="Upload a .xlsx file containing Cat.No. All active RFID Tag IDs for each catalog will be included."
              />
              {!preview && (
                <CommonButton
                  disabled={busy || !file}
                  onClick={() => void upload()}
                >
                  {busy ? (
                    <CircularProgress size={18} color="inherit" />
                  ) : (
                    "UPLOAD"
                  )}
                </CommonButton>
              )}
              <CommonButton disabled={!preview || busy} onClick={back}>
                BACK
              </CommonButton>
              <CommonButton
                disabled={busy || !preview || !name.trim() || !operator}
                onClick={() => void release()}
              >
                {busy && preview ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  "RELEASE AUDIT"
                )}
              </CommonButton>
              <Tooltip arrow title="Operator list (User IDs)">
                <span>
                  <CommonButton
                    aria-label="Operator list"
                    onClick={() => setUsersOpen(true)}
                    sx={{ minWidth: 40, px: 1 }}
                  >
                    <Users size={18} />
                  </CommonButton>
                </span>
              </Tooltip>
            </Box>
          </Paper>
        }
      >
        <Paper
          variant="outlined"
          aria-disabled={!preview}
          sx={{
            mt: 1.5,
            borderRadius: 2,
            overflow: "hidden",
            opacity: preview ? 1 : 0.6,
            transition: "opacity .2s",
          }}
        >
          {preview && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexWrap: "wrap",
                gap: 3,
                px: 2,
                py: 1,
                borderBottom: "1px solid",
                borderColor: "divider",
              }}
            >
              <Typography variant="body2">
                Distinct Catalogs: <strong>{preview.catalogCount}</strong>
              </Typography>
              <Typography variant="body2">
                Expected Tags: <strong>{preview.expectedTagCount}</strong>
              </Typography>
            </Box>
          )}
          <TableContainer>
            <Table
              aria-label="4th Axis audit catalog preview"
              sx={(theme) => ({
                tableLayout: "fixed",
                width: "100%",
                "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(odd)": {
                  backgroundColor: alpha(theme.palette.primary.main, 0.25),
                },
                "& .MuiTableBody-root .MuiTableRow-root:hover": {
                  backgroundColor: alpha(theme.palette.primary.main, 0.2),
                },
                "& .MuiTableCell-root": {
                  borderBottom: "none",
                  py: 0.5,
                  px: 1.5,
                  fontSize: "0.875rem",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                },
              })}
            >
              <colgroup>
                <col style={{ width: "15%" }} />
                <col style={{ width: "55%" }} />
                <col style={{ width: "30%" }} />
              </colgroup>
              <TableHead sx={{ bgcolor: "primary.main" }}>
                <TableRow sx={{ height: 50 }}>
                  <TableCell sx={headCellSx}>S.NO</TableCell>
                  <TableCell sx={headCellSx}>CAT.NO</TableCell>
                  <TableCell sx={headCellSx} align="right">EXPECTED TAGS</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} align="center" sx={{ py: 3 }}>
                      <Typography variant="body2" color="text.secondary">
                        No data
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  rows
                    .slice(page * rowsPerPage, (page + 1) * rowsPerPage)
                    .map((row, index) => (
                      <TableRow key={row.rowNumber} hover>
                        <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                        <TableCell title={row.tagNumber}>
                          {row.tagNumber}
                        </TableCell>
                        <TableCell align="right">{row.expectedTagCount}</TableCell>
                      </TableRow>
                    ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            component="div"
            count={rows.length}
            page={page}
            rowsPerPage={rowsPerPage}
            rowsPerPageOptions={[10, 20, 50, 100]}
            onPageChange={(_, nextPage) => setPage(nextPage)}
            onRowsPerPageChange={(event) => {
              setRowsPerPage(Number(event.target.value));
              setPage(0);
            }}
            sx={{
              borderTop: "1px solid",
              borderColor: "divider",
              bgcolor: "background.paper",
            }}
          />
        </Paper>
      </AuditCreationPreviewLayout>

      <Dialog
        open={columns.length > 0}
        onClose={(_, reason) => {
          if (reason === "backdropClick" || busy) return;
          setColumns([]);
        }}
        disableEscapeKeyDown
        fullWidth
        maxWidth="sm"
        aria-labelledby="fourth-axis-column-title"
      >
        <DialogTitle
          id="fourth-axis-column-title"
          sx={{
            textAlign: "center",
            fontWeight: 700,
            color: "error.main",
            position: "relative",
          }}
        >
          MAP EXCEL COLUMNS
          <IconButton
            onClick={() => setColumns([])}
            size="small"
            disabled={busy}
            aria-label="Close"
            sx={{
              position: "absolute",
              right: 12,
              top: "50%",
              transform: "translateY(-50%)",
              color: "text.secondary",
            }}
          >
            <X size={20} />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {file && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                px: 1,
                py: 0.5,
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 1.5,
              }}
            >
              <Box
                sx={{
                  width: 28,
                  height: 28,
                  borderRadius: 1,
                  bgcolor: "primary.main",
                  color: "primary.contrastText",
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                }}
              >
                <FileSpreadsheet size={14} />
              </Box>
              <Typography
                variant="body2"
                fontWeight={600}
                noWrap
                title={file.name}
              >
                {file.name}
              </Typography>
            </Box>
          )}
          <TextField
            select
            fullWidth
            size="small"
            label="Cat.No Column"
            value={column}
            sx={{ mt: 1 }}
            onChange={(event) => setColumn(Number(event.target.value))}
          >
            {columns.map(({ index, header }) => (
              <MenuItem key={index} value={index}>
                {columns.filter((option) => option.header === header).length > 1
                  ? header + " (Column " + index + ")"
                  : header}
              </MenuItem>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 1.5 }}>
          <CommonButton
            disabled={column === "" || busy}
            onClick={() => {
              if (column === "") return;
              setColumns([]);
              void upload(column);
            }}
          >
            UPLOAD
          </CommonButton>
        </DialogActions>
      </Dialog>

      <OperatorListDialog
        open={usersOpen}
        operators={operators}
        loading={loading}
        onClose={() => setUsersOpen(false)}
      />
    </Box>
  );
}

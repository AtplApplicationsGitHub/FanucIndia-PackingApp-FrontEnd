"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert, Autocomplete, Box, CircularProgress, Dialog, DialogActions, DialogContent,
  DialogTitle, IconButton, MenuItem, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TablePagination, TableRow, TextField, Tooltip, Typography,
} from "@mui/material";
import { Users } from "lucide-react";
import CommonButton from "@/common/components/CommonButton";
import { API, fetchWithAuth } from "@/common/lib/endpoints";
import ExcelUploadButton from "../../../components/shared/ExcelUploadButton";
import OperatorListDialog from "../../../components/bom/OperatorListDialog";
import { useAuditOperators } from "../../../hooks/shared/useAuditOperators";
import { useLocationSearch } from "../../../hooks/location-audit/useLocationSearch";
import type { AuditOperator } from "../../../types/audit";
import { showGlobalMessage } from "../../../utils/auditEvents";
import { planningRoute } from "../../../utils/auditRoutes";
import { getBomAuditError } from "../../../utils/getBomAuditError";

type Preview = {
  columns: { index: number; header: string }[];
  selectedColumn: number | null;
  rows: { rowNumber: number; tagNumber: string }[];
};

const ROWS_PER_PAGE = 25;

async function sendWorkbook(url: string, body: FormData, fallback: string) {
  const response = await fetchWithAuth(url, { method: "POST", body });
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(getBomAuditError(result, fallback));
  return result;
}

export default function CreateFreeStockAuditPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [operator, setOperator] = useState<AuditOperator | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [columns, setColumns] = useState<Preview["columns"]>([]);
  const [column, setColumn] = useState<number | "">("");
  const [page, setPage] = useState(0);
  const [usersOpen, setUsersOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const operatorSearch = useLocationSearch<AuditOperator>("operators", "FREE_STOCK");
  const { operators, loading } = useAuditOperators(usersOpen, "free_stock");

  const upload = async (selected?: number) => {
    if (!file || busy) return;
    setBusy(true);
    setError("");
    const body = new FormData();
    body.append("file", file);
    if (selected !== undefined) body.append("tagColumn", String(selected));
    try {
      const result = await sendWorkbook(API.FOURTH_AXIS_AUDIT.PREVIEW, body, "Unable to preview tags.");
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
      setError(cause instanceof Error ? cause.message : "Unable to preview tags.");
    } finally {
      setBusy(false);
    }
  };

  const release = async () => {
    if (busy || !operator || !name.trim() || !file || !preview?.selectedColumn) return;
    setBusy(true);
    setError("");
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("auditName", name.trim());
      body.append("operatorId", String(operator.id));
      body.append("tagColumn", String(preview.selectedColumn));
      const result = await sendWorkbook(API.FOURTH_AXIS_AUDIT.BASE, body, "Unable to release the audit.");
      showGlobalMessage(result.message, "success");
      router.push(planningRoute("free_stock"));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to release the audit.");
      setBusy(false);
    }
  };

  const back = () => {
    if (preview) {
      setPreview(null);
      setError("");
      setPage(0);
    } else {
      router.push(planningRoute("free_stock"));
    }
  };

  return (
    <Box sx={{ px: 2, pb: 2 }}>
      <Paper variant="outlined" sx={{ p: 1.5, mb: 1.5, borderRadius: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", flexWrap: "wrap", gap: 1.5 }}>
          <TextField
            size="small"
            label="Audit Name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            disabled={busy}
            required
            inputProps={{ maxLength: 255, readOnly: !!preview }}
            sx={{ width: { xs: "100%", sm: 230 }, "& .MuiFormLabel-asterisk": { color: "error.main" } }}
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
            sx={{ width: { xs: "100%", sm: 245 }, "& .MuiFormLabel-asterisk": { color: "error.main" } }}
            renderOption={({ key, ...props }, value) => (
              <li {...props} key={key}>
                <Box sx={{ overflowWrap: "anywhere" }}>
                  {value.name}
                  <Typography variant="body2" color="text.secondary">{value.email}</Typography>
                  {value.hasModuleAccess === false && (
                    <Typography variant="caption" display="block">Module access not provided.</Typography>
                  )}
                </Box>
              </li>
            )}
            renderInput={(params) => <TextField {...params} label="Operator" required />}
          />
          <ExcelUploadButton
            file={file}
            disabled={busy}
            readOnly={!!preview}
            onChange={(value) => { setFile(value); setError(""); }}
            onError={setError}
            uploadTooltip="Upload a .xlsx workbook with a Tag Number column."
          />
          {!preview && (
            <CommonButton disabled={busy || !file} onClick={() => void upload()}>
              {busy ? <CircularProgress size={18} color="inherit" /> : "UPLOAD"}
            </CommonButton>
          )}
          <CommonButton disabled={busy} onClick={back}>BACK</CommonButton>
          <CommonButton disabled={busy || !preview || !name.trim() || !operator} onClick={() => void release()}>
            {busy && preview ? <CircularProgress size={18} color="inherit" /> : "RELEASE AUDIT"}
          </CommonButton>
          <Tooltip title="View 4th Axis operators">
            <IconButton aria-label="View 4th Axis operators" onClick={() => setUsersOpen(true)}>
              <Users size={20} />
            </IconButton>
          </Tooltip>
        </Box>
      </Paper>

      {error && <Alert severity="error" sx={{ mb: 1.5, whiteSpace: "pre-line" }}>{error}</Alert>}

      {preview && (
        <Paper variant="outlined" sx={{ borderRadius: 2, overflow: "hidden" }}>
          <TableContainer sx={{ maxHeight: 520 }}>
            <Table size="small" stickyHeader aria-label="4th Axis audit tags">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ width: 90, fontWeight: 700 }}>S.No</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Tag Numbers</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {preview.rows.slice(page * ROWS_PER_PAGE, (page + 1) * ROWS_PER_PAGE).map((row, index) => (
                  <TableRow key={row.rowNumber}>
                    <TableCell>{page * ROWS_PER_PAGE + index + 1}</TableCell>
                    <TableCell sx={{ overflowWrap: "anywhere" }}>{row.tagNumber}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          {preview.rows.length > ROWS_PER_PAGE && (
            <TablePagination
              component="div"
              count={preview.rows.length}
              page={page}
              rowsPerPage={ROWS_PER_PAGE}
              rowsPerPageOptions={[]}
              onPageChange={(_, nextPage) => setPage(nextPage)}
            />
          )}
        </Paper>
      )}

      <Dialog open={columns.length > 0} onClose={() => setColumns([])} fullWidth maxWidth="xs">
        <DialogTitle>Choose Tag Number Column</DialogTitle>
        <DialogContent>
          <TextField
            select
            fullWidth
            size="small"
            label="Excel Column"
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
        <DialogActions>
          <CommonButton onClick={() => setColumns([])}>CANCEL</CommonButton>
          <CommonButton disabled={column === "" || busy} onClick={() => {
            if (column === "") return;
            setColumns([]);
            void upload(column);
          }}>UPLOAD</CommonButton>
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

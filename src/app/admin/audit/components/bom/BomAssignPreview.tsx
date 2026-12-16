"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  alpha,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
  useTheme,
  Link as MuiLink,
} from "@mui/material";
import AuditTableDialog, {
  type AuditTableColumn,
} from "../shared/AuditTableDialog";
import BinOperatorCell from "./BinOperatorCell";
import type { AuditOperator, AuditRow } from "../../types/audit";

type Props = {
  rows: AuditRow[];
  disabled?: boolean;
  detailTitle?: string;
  detailColumns?: AuditTableColumn[];
  detailRow?: (row: AuditRow) => ReactNode[];
  detailEmptyText?: string;
} & (
  | {
      showOperatorColumn?: true;
      assignments: Record<string, AuditOperator>;
      operators: AuditOperator[];
      operatorsLoading: boolean;
      onAssign: (storageBin: string, operator: AuditOperator) => void;
    }
  | {
      showOperatorColumn: false;
      assignments?: never;
      operators?: never;
      operatorsLoading?: never;
      onAssign?: never;
    }
);

export default function BomAssignPreview({
  rows,
  disabled = false,
  showOperatorColumn,
  assignments,
  operators,
  operatorsLoading,
  onAssign,
  detailTitle = "MATERIALS",
  detailColumns = [{ label: "Material" }, { label: "Qty", align: "right" }],
  detailRow = (r) => [r.materialCode, r.quantity],
  detailEmptyText = "No materials found.",
}: Props) {
  const theme = useTheme();

  const [page, setPage] = useState(0);
  const [perPage, setPerPage] = useState(10);
  // Location popup (materials + qty of the clicked location)
  const [binOpen, setBinOpen] = useState(false);
  const [selectedBin, setSelectedBin] = useState<string | null>(null);
  // One row per distinct location (storage bin) with its assigned operator.
  // The parser guarantees one operator per bin, so the first row of a bin is enough.
  const locations = useMemo(() => {
    const seen = new Map<string, { storage: string }>();
    for (const row of rows) {
      if (!seen.has(row.storage)) {
        seen.set(row.storage, { storage: row.storage });
      }
    }
    return [...seen.values()];
  }, [rows]);

  const binMaterials = useMemo(
    () =>
      rows.filter((r) => r.storage === selectedBin).map((r) => detailRow(r)),
    [rows, selectedBin, detailRow],
  );
  const headSx = {
    fontWeight: 700,
    color: theme.palette.primary.contrastText,
    whiteSpace: "nowrap" as const,
  };

  return (
    <Paper
      variant="outlined"
      aria-disabled={disabled}
      sx={{
        borderRadius: 2,
        overflow: "hidden",
        opacity: disabled ? 0.6 : 1,
        transition: "opacity .2s",
      }}
    >
      <TableContainer>
        <Table
          sx={{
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
          }}
        >
          <colgroup>
            <col style={{ width: showOperatorColumn === false ? "50%" : "33.33%" }} />
            <col style={{ width: showOperatorColumn === false ? "50%" : "33.33%" }} />
            {showOperatorColumn !== false && <col style={{ width: "33.34%" }} />}
          </colgroup>
          <TableHead sx={{ bgcolor: theme.palette.primary.main }}>
            <TableRow sx={{ height: 50 }}>
              <TableCell sx={headSx}>S.NO</TableCell>
              <TableCell sx={headSx}>LOCATION</TableCell>
              {showOperatorColumn !== false && <TableCell sx={headSx}>OPERATOR</TableCell>}
            </TableRow>
          </TableHead>

          <TableBody>
            {locations.length === 0 ? (
              <TableRow>
                <TableCell colSpan={showOperatorColumn === false ? 2 : 3} align="center" sx={{ py: 3 }}>
                  <Typography variant="body2" color="text.secondary">
                    {disabled ? "No data" : "No records found."}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              locations
                .slice(page * perPage, page * perPage + perPage)
                .map((row, index) => (
                  <TableRow key={row.storage} hover>
                    <TableCell>{page * perPage + index + 1}</TableCell>

                    <TableCell>
                      <MuiLink
                        component="button"
                        variant="body2"
                        onClick={() => {
                          setSelectedBin(row.storage);
                          setBinOpen(true);
                        }}
                        sx={{ fontWeight: 600, cursor: "pointer" }}
                      >
                        {row.storage}
                      </MuiLink>
                    </TableCell>
                    {showOperatorColumn !== false && (
                      <TableCell>
                        <BinOperatorCell
                          storageBin={row.storage}
                          value={assignments[row.storage] ?? null}
                          operators={operators}
                          operatorsLoading={operatorsLoading}
                          disabled={disabled}
                          onChange={(operator) => onAssign(row.storage, operator)}
                        />
                      </TableCell>
                    )}
                  </TableRow>
                ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* PAGINATION */}
      <TablePagination
        component="div"
        count={locations.length}
        page={page}
        rowsPerPage={perPage}
        rowsPerPageOptions={[10, 20, 50, 100]}
        onPageChange={(_, nextPage) => setPage(nextPage)}
        onRowsPerPageChange={(e) => {
          setPerPage(Number(e.target.value));
          setPage(0);
        }}
        sx={{
          borderTop: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
        }}
      />
      <AuditTableDialog
        open={binOpen}
        title={`${selectedBin ?? ""} - ${detailTitle}`}
        columns={detailColumns}
        emptyText={detailEmptyText}
        showTotalCount
        rows={binMaterials}
        onClose={() => setBinOpen(false)}
      />
    </Paper>
  );
}

"use client";

import { useState } from "react";

import {
  alpha,
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
  useTheme,
} from "@mui/material";
import { X } from "lucide-react";
import AuditStatusPill from "../shared/AuditStatusPill";

import { formatDateTime } from "../../utils/reconLabels";
import type { ReconLocationSummary } from "../../types/reconciliation";
import type { AuditLocationUpload } from "../../types/auditDetail";

type Props = {
  open: boolean;
  locationAudit?: boolean;
  locations: ReconLocationSummary[];
  locationUploads?: AuditLocationUpload[] | null;
  onClose: () => void;
};

type Column = {
  label: string;
  align: "left" | "right";
  color?: "success" | "warning" | "error" | "secondary" | "info";
  width: string;
  render: (location: ReconLocationSummary) => string | number;
};

const COLUMNS: Column[] = [
  { label: "S.No", align: "left", width: "5%", render: (l) => l.sequenceNo },
  {
    label: "Storage Bin",
    align: "left",
    width: "15%",
    render: (l) => l.storageBin,
  },
  {
    label: "Status",
    align: "left",
    width: "11%",
    render: (l) => (l.uploadedAt || l.uploaded ? "Uploaded" : "Pending"),
  },
  {
    label: "Exp.",
    align: "left",
    width: "6%",
    render: (l) => l.expectedMaterials,
  },
  {
    label: "Valid",
    align: "left",
    width: "7%",
    color: "success",
    render: (l) => l.valid,
  },
  {
    label: "Mismatch",
    align: "left",
    width: "9%",
    color: "info",
    render: (l) => l.mismatch,
  },
  {
    label: "Missing",
    align: "left",
    width: "8%",
    color: "error",
    render: (l) => l.missing,
  },
  {
    label: "Unexpected",
    align: "left",
    width: "11%",
    color: "warning",
    render: (l) => l.unexpected,
  },
  {
    label: "Open",
    align: "left",
    width: "8%",
    color: "secondary",
    render: (l) => l.openVariances,
  },
  {
    label: "Uploaded On",
    align: "left",
    width: "20%",
    render: (l) => (l.uploadedAt ? formatDateTime(l.uploadedAt) : "-"),
  },
];
const LOCATION_COLUMNS: Column[] = [
  COLUMNS[0],
  COLUMNS[1],
  { label: "Master Barcode", width: "14%", align: "left", render: (l) => l.masterBarcode ?? "—" },
  COLUMNS[2],
  { ...COLUMNS[3], label: "Expected SOs", width: "9%" },
  { ...COLUMNS[4], label: "Found" },
  COLUMNS[6],
  { ...COLUMNS[7], label: "Extra", width: "7%" },
  { label: "Duplicate", width: "8%", align: "left", color: "info", render: (l) => l.duplicate ?? 0 },
  { label: "Ambiguous", width: "9%", align: "left", color: "warning", render: (l) => l.ambiguous ?? 0 },
  { label: "Unknown Bin Reads", width: "10%", align: "left", render: (l) => l.rackOnlyReads ?? 0 },
  COLUMNS[8],
  { ...COLUMNS[9], width: "16%" },
];

export default function LocationVarianceDialog({
  open,
  locationAudit = false,
  locations,
  locationUploads,
  onClose,
}: Props) {
  const theme = useTheme();
  const columns = locationAudit ? LOCATION_COLUMNS : COLUMNS;
  const [page, setPage] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const displayLocations: ReconLocationSummary[] = locations.length
    ? locations
    : (locationUploads ?? []).map((l) => ({
        sequenceNo: l.sequenceNo,
        storageBin: l.storageBin,
        masterBarcode: l.masterBarcode,
        expectedMaterials: l.expectedMaterials,
        uploaded: Boolean(l.uploadedAt),
        uploadedAt: l.uploadedAt,
        valid: 0,
        mismatch: 0,
        missing: 0,
        unexpected: 0,
        completedAt: l.completedAt,
        totalVariances: 0,
        openVariances: 0,
        resolvedVariances: 0,
      }));
  const pageRows = displayLocations.slice(
    page * perPage,
    page * perPage + perPage,
  );

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth={false}
      PaperProps={{
        sx: {
          borderRadius: 2,
          width: "min(1320px, calc(100vw - 32px))",
          maxWidth: "calc(100vw - 32px)",
        },
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontWeight: 700,
          fontSize: "20px",
          letterSpacing: 0.5,
          color: "error.main",
          pb: 1,
          position: "relative",
        }}
      >
        LOCATION WISE VARIANCE
        <IconButton
          onClick={onClose}
          size="small"
          aria-label="close"
          sx={{ position: "absolute", right: 12 }}
        >
          <X size={18} />
        </IconButton>
      </DialogTitle>
      <Divider />
      <DialogContent sx={{ pt: 2, pb: 2.5 }}>
        <Box
          sx={{
            border: 1,
            borderColor: "divider",
            borderRadius: 1.5,
            overflow: "hidden",
          }}
        >
          <TableContainer
            sx={{
              maxHeight: 460,
              overflowX: "hidden",
            }}
          >
            <Table
              size="small"
              stickyHeader
              sx={{
                width: "100%",
                tableLayout: "fixed",
                "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(odd)": {
                  backgroundColor: alpha(theme.palette.primary.main, 0.18),
                },
                "& .MuiTableCell-root": {
                  borderBottom: "none",
                  px: 0.6,
                  py: 0.75,
                  fontSize: { xs: 10, md: 12 },
                  lineHeight: 1.35,
                },
                "& .MuiTableCell-head": {
                  fontSize: { xs: 11, md: 13 },
                  letterSpacing: 0,
                  whiteSpace: "normal",
                  overflowWrap: "anywhere",
                },
              }}
            >
              <colgroup>
                {columns.map((column) => (
                  <col key={column.label} style={{ width: column.width }} />
                ))}
              </colgroup>
              <TableHead>
                <TableRow>
                  {columns.map((column) => (
                    <TableCell
                      key={column.label}
                      align={column.align}
                      sx={{
                        fontWeight: 700,
                        textTransform: "none",
                        bgcolor: "primary.main",
                        color: "primary.contrastText",
                      }}
                    >
                      {column.label}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {pageRows.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={columns.length}
                      align="center"
                      sx={{ py: 3 }}
                    >
                      <Typography variant="body2" color="text.secondary">
                        No locations found.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  pageRows.map((location) => (
                    <TableRow key={location.storageBin} hover>
                      {columns.map((column) => {
                        const value = column.render(location);
                        const highlight = column.color && Number(value) > 0;
                        return (
                          <TableCell
                            key={column.label}
                            align={column.align}
                            sx={{
                              whiteSpace: column.label.endsWith(" On")
                                ? "normal"
                                : "nowrap",
                              overflowWrap: "anywhere",
                              fontWeight: highlight ? 700 : undefined,
                              color: highlight
                                ? `${column.color}.main`
                                : undefined,
                            }}
                          >
                            {column.label === "Status" ? (
                              <AuditStatusPill
                                label={String(value)}
                                color={
                                  value === "Uploaded" ? "success" : "warning"
                                }
                              />
                            ) : (
                              <>
                                {value}
                                {column.label === "Storage Bin" &&
                                  location.skipReason && (
                                    <Typography
                                      variant="caption"
                                      component="div"
                                      color="warning.main"
                                      sx={{
                                        whiteSpace: "normal",
                                        maxWidth: 240,
                                      }}
                                    >
                                      Skipped: {location.skipReason}
                                    </Typography>
                                  )}
                              </>
                            )}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            component="div"
            count={displayLocations.length}
            page={page}
            rowsPerPage={perPage}
            rowsPerPageOptions={[10, 20, 50, 100]}
            onPageChange={(_, next) => setPage(next)}
            onRowsPerPageChange={(e) => {
              setPerPage(Number(e.target.value));
              setPage(0);
            }}
            sx={{ borderTop: 1, borderColor: "divider" }}
          />
        </Box>
      </DialogContent>
    </Dialog>
  );
}

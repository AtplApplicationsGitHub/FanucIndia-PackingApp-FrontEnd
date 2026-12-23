"use client";

import { useId, useState } from "react";

import {
  alpha,
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Tab,
  Tabs,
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
import AuditStatusPill from "../../shared/AuditStatusPill";

import { formatDateTime } from "../../../utils/reconciliation/reconLabels";
import type {
  ReconLocationSummary,
  ReconUnknownBinRackSummary,
} from "../../../types/reconciliation";
import type { AuditLocationUpload } from "../../../types/auditDetail";

type Props = {
  open: boolean;
  locationAudit?: boolean;
  locations: ReconLocationSummary[];
  unknownBinReadsByRack?: ReconUnknownBinRackSummary[];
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
  {
    label: "Master Barcode",
    width: "14%",
    align: "left",
    render: (l) => l.masterBarcode ?? "—",
  },
  COLUMNS[2],
  { ...COLUMNS[3], label: "Expected SOs", width: "11%" },
  { ...COLUMNS[4], label: "Found", width: "8%" },
  COLUMNS[6],
  COLUMNS[8],
  COLUMNS[9],
];

export default function LocationVarianceDialog({
  open,
  locationAudit = false,
  locations,
  unknownBinReadsByRack = [],
  locationUploads,
  onClose,
}: Props) {
  const theme = useTheme();
  const id = useId();
  const columns = locationAudit ? LOCATION_COLUMNS : COLUMNS;
  const [activeTab, setActiveTab] = useState<"known" | "unknown">("known");
  const [page, setPage] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const showKnown = !locationAudit || activeTab === "known";
  const close = () => {
    setActiveTab("known");
    onClose();
  };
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
      onClose={close}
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
          onClick={close}
          size="small"
          aria-label="close"
          sx={{ position: "absolute", right: 12 }}
        >
          <X size={18} />
        </IconButton>
      </DialogTitle>
      <Divider />
      <DialogContent sx={{ pt: 2, pb: 2.5 }}>
        {locationAudit && (
          <Tabs
            value={activeTab}
            onChange={(_, value: "known" | "unknown") => setActiveTab(value)}
            aria-label="Location variance tables"
            variant="fullWidth"
            textColor="inherit"
            sx={{
              mb: 2,
              borderBottom: 1,
              borderColor: "divider",
              "& .MuiTab-root": {
                minWidth: 0,
                minHeight: 44,
                px: 1,
                textTransform: "none",
                color: "text.secondary",
                opacity: 1,
              },
              "& .MuiTab-root.Mui-selected": {
                color: "text.primary",
                fontWeight: 700,
                bgcolor: alpha(theme.palette.primary.main, 0.12),
              },
            }}
          >
            <Tab
              value="known"
              label="Known Bins"
              id={`${id}-known-tab`}
              aria-controls={`${id}-known-panel`}
            />
            <Tab
              value="unknown"
              label="Unknown Bin Reads"
              id={`${id}-unknown-tab`}
              aria-controls={`${id}-unknown-panel`}
            />
          </Tabs>
        )}
        <Box
          role={locationAudit ? "tabpanel" : undefined}
          id={locationAudit ? `${id}-known-panel` : undefined}
          aria-labelledby={locationAudit ? `${id}-known-tab` : undefined}
          hidden={!showKnown}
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
              overflowX: locationAudit ? "auto" : "hidden",
            }}
          >
            <Table
              size="small"
              stickyHeader
              sx={{
                width: "100%",
                minWidth: locationAudit ? 750 : undefined,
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
        {locationAudit && (
          <Box
            role="tabpanel"
            id={`${id}-unknown-panel`}
            aria-labelledby={`${id}-unknown-tab`}
            hidden={showKnown}
          >
            <UnknownBinReads racks={unknownBinReadsByRack} />
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
}

function UnknownBinReads({ racks }: { racks: ReconUnknownBinRackSummary[] }) {
  const [page, setPage] = useState(0);
  const perPage = 10;
  const currentPage = Math.min(
    page,
    Math.max(0, Math.ceil(racks.length / perPage) - 1),
  );
  const pageRows = racks.slice(
    currentPage * perPage,
    (currentPage + 1) * perPage,
  );

  return (
    <Box>
      <TableContainer
        sx={{ border: 1, borderColor: "divider", borderRadius: 1.5 }}
      >
        <Table
          size="small"
          aria-label="Unknown Bin Reads by Master Barcode"
          sx={{ minWidth: 410 }}
        >
          <TableHead
            sx={{
              bgcolor: "primary.main",
              "& .MuiTableCell-head": {
                color: "primary.contrastText",
                fontWeight: 700,
              },
            }}
          >
            <TableRow>
              <TableCell>Master Barcode</TableCell>
              {["Extra", "Open", "Resolved"].map((label) => (
                <TableCell key={label} align="right">
                  {label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {pageRows.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ py: 3 }}>
                  <Typography variant="body2" color="text.secondary">
                    No unknown bin reads.
                  </Typography>
                </TableCell>
              </TableRow>
            )}
            {pageRows.map((rack) => (
              <TableRow key={rack.masterBarcode} hover>
                <TableCell component="th" scope="row">
                  {rack.masterBarcode}
                </TableCell>
                <TableCell align="right">{rack.extra}</TableCell>
                <TableCell
                  align="right"
                  sx={
                    rack.openVariances > 0
                      ? { color: "error.main", fontWeight: 700 }
                      : undefined
                  }
                >
                  {rack.openVariances}
                </TableCell>
                <TableCell align="right">{rack.resolvedVariances}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      {racks.length > perPage && (
        <TablePagination
          component="div"
          count={racks.length}
          page={currentPage}
          rowsPerPage={perPage}
          rowsPerPageOptions={[]}
          onPageChange={(_, next) => setPage(next)}
        />
      )}
    </Box>
  );
}

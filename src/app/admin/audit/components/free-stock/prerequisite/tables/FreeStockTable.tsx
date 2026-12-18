"use client";

import { useEffect, useRef } from "react";
import {
  alpha,
  Box,
  Checkbox,
  IconButton,
  LinearProgress,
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
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { LockOpen, Users } from "lucide-react";
import { getFreeStockTableColumns } from "../../../../utils/free-stock/freeStockColumns";
import type {
  FreeStockFilters,
  FreeStockRole,
  FreeStockRow,
} from "../../../../types/freeStock";
import { stockCell } from "../../../../utils/free-stock/freeStockFormat";
import { useFreeStockPreviewActivity } from "../../../../hooks/free-stock/useFreeStockPreviewActivity";
import AuditStatusPill from "../../../shared/AuditStatusPill";

type Props = {
  role: FreeStockRole;
  status: FreeStockFilters["status"];
  rows: FreeStockRow[];
  total: number;
  page: number;
  size: number;
  loading: boolean;
  selected: number[];
  onSelect: (ids: number[]) => void;
  onPage: (page: number) => void;
  onSize: (size: number) => void;
  onView: (id: number, reservationId?: number) => void;
  onInfo: (id: number) => void;
  onRelease: (row: FreeStockRow) => void;
  onStockChanged: () => void;
};
const STATUS_PILL = {
  OPEN: { label: "Open", color: "success" },
  RESERVED: { label: "Reserved", color: "warning" },
  CLOSED: { label: "Closed", color: "default" },
} as const;

const NO_WRAP_COLUMNS = new Set<string>(["grDate", "reservedDate"]);

export default function FreeStockTable({
  role,
  status,
  rows,
  total,
  page,
  size,
  loading,
  selected,
  onSelect,
  onPage,
  onSize,
  onView,
  onInfo,
  onRelease,
  onStockChanged,
}: Props) {
  const theme = useTheme();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [page, size]);

  const columns = getFreeStockTableColumns(role, status);
  const visibleOpenRows =
    role === "SALES"
      ? rows
          .filter((row) => row.canReserve)
          .map((row) => row.id)
          .join(",")
      : "";
  const beingPreviewed = useFreeStockPreviewActivity(
    visibleOpenRows,
    loading,
    onStockChanged,
  );
  const selectable = rows
    .filter((r) => r.canReserve || r.canRelease)
    .map((r) => r.id);
  const all =
    selectable.length > 0 && selectable.every((id) => selected.includes(id));
  // Same header cell style as the Audit Planning table
  const headCellSx = {
    backgroundColor: theme.palette.primary.main,
    fontWeight: 600,
    color: theme.palette.primary.contrastText,
    textTransform: "uppercase" as const,
    verticalAlign: "middle",
    fontSize: "0.87rem",
    lineHeight: 1.3,
  };
  return (
    <Box
      sx={{
        width: "100%",
        bgcolor: "background.paper",
        position: "relative",
        minWidth: 0,
      }}
    >
      <TableContainer
        ref={scrollContainerRef}
        role="region"
        aria-label="Free Stock table"
        tabIndex={0}
        component={Paper}
        elevation={0}
        sx={{
          borderRadius: 0,
          width: "100%",
          maxWidth: "100%",
          minWidth: 0,
          maxHeight: "60dvh",
          overflow: "auto",
        }}
      >
        <Table
          stickyHeader
          sx={{
            width: "100%",
            minWidth: { xs: 1700, xl: 1500 },
            tableLayout: "fixed",
            "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(odd)": {
              backgroundColor: alpha(theme.palette.primary.main, 0.25),
            },
            "& .MuiTableBody-root .MuiTableRow-root:hover": {
              backgroundColor: alpha(theme.palette.primary.main, 0.2),
            },
            "& .MuiTableHead-root .MuiTableCell-root": {
              fontSize: { xs: "0.76rem", lg: "0.8rem", xl: "0.87rem" },
              whiteSpace: "nowrap",
              overflowWrap: "normal",
            },
            "& .MuiTableCell-root": {
              borderBottom: "none",
              py: 0.5,
              px: 0.75,
              boxSizing: "border-box",
              wordBreak: "normal",
              fontSize: "0.8rem",
              whiteSpace: "normal",
              overflowWrap: "anywhere",
            },
            "& .MuiTableCell-root[data-nowrap='true']": {
              whiteSpace: "nowrap",
              overflowWrap: "normal",
              overflow: "hidden",
              textOverflow: "ellipsis",
            },
          }}
        >
          <TableHead sx={{ bgcolor: theme.palette.primary.main }}>
            <TableRow sx={{ height: 40 }}>
              <TableCell sx={{ ...headCellSx, width: "7%" }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    whiteSpace: "nowrap",
                    minWidth: 0,
                  }}
                >
                  <Checkbox
                    size="small"
                    sx={{
                      p: 0.4,
                      color: "inherit",
                      "&.Mui-checked, &.MuiCheckbox-indeterminate": {
                        color: "inherit",
                      },
                    }}
                    disabled={loading || !selectable.length}
                    checked={all}
                    indeterminate={
                      !all && selectable.some((id) => selected.includes(id))
                    }
                    onChange={() =>
                      onSelect(
                        all
                          ? selected.filter((id) => !selectable.includes(id))
                          : Array.from(new Set([...selected, ...selectable])),
                      )
                    }
                    inputProps={{
                      "aria-label": "Select eligible rows on this page",
                    }}
                  />
                  Actions
                </Box>
              </TableCell>
              {columns.map((column) => (
                <TableCell
                  key={column.key}
                  sx={{ ...headCellSx, width: column.width }}
                >
                  <Box
                    component="span"
                    sx={{
                      display: "block",
                      maxWidth: "100%",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {column.label}
                  </Box>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length + 1}
                  align="center"
                  sx={{ py: 4 }}
                >
                  <Typography variant="body2" color="text.secondary">
                    {loading ? "Loading stock…" : "No stock found."}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        flexWrap: "wrap",
                        minWidth: 0,
                      }}
                    >
                      <Checkbox
                        size="small"
                        sx={{ p: 0.4 }}
                        disabled={
                          loading || (!row.canReserve && !row.canRelease)
                        }
                        checked={selected.includes(row.id)}
                        onChange={() =>
                          onSelect(
                            selected.includes(row.id)
                              ? selected.filter((id) => id !== row.id)
                              : [...selected, row.id],
                          )
                        }
                        inputProps={{
                          "aria-label": `Select ${row.materialCode} ${row.batch}`,
                        }}
                      />
                      <Tooltip title="View details" arrow>
                        <span>
                          <IconButton
                            aria-label={`View ${row.materialCode} ${row.batch}`}
                            size="small"
                            sx={{
                              p: 0.25,
                              color: "inherit",
                            }}
                            disabled={loading}
                            onClick={() =>
                              onView(row.id, row.reservationId ?? undefined)
                            }
                          >
                            <VisibilityIcon fontSize="small" />
                          </IconButton>
                        </span>
                      </Tooltip>

                      {role === "SALES" &&
                        row.canReserve &&
                        beingPreviewed.has(row.id) && (
                          <Tooltip
                            title="Another user is previewing this stock"
                            arrow
                          >
                            <Box
                              component="span"
                              sx={{
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                color: "info.main",
                                bgcolor: alpha(theme.palette.info.main, 0.12),
                                borderRadius: 0.75,
                                p: 0.55,
                                cursor: "default",
                                flexShrink: 0,
                              }}
                            >
                              <Users size={13} />
                            </Box>
                          </Tooltip>
                        )}
                      {status !== "ALL" && row.canRelease && (
                        <Tooltip title="Release reservation">
                          <span>
                            <IconButton
                              aria-label={`Release ${row.materialCode} ${row.batch}`}
                              size="small"
                              color="error"
                              sx={{ p: 0.25 }}
                              disabled={loading}
                              onClick={() => onRelease(row)}
                            >
                              <LockOpen size={18} strokeWidth={2} />
                            </IconButton>
                          </span>
                        </Tooltip>
                      )}
                    </Box>
                  </TableCell>
                  {columns.map((column) => (
                    <TableCell
                      key={column.key}
                      data-nowrap={
                        NO_WRAP_COLUMNS.has(column.key) ? "true" : undefined
                      }
                    >
                      {column.key === "status" ? (
                        <Box
                          sx={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 0.5,
                            minWidth: 0,
                            maxWidth: "100%",
                            "& > div.MuiBox-root": {
                              minWidth: 0,
                              maxWidth: "100%",
                              boxSizing: "border-box",
                              whiteSpace: "normal",
                              overflowWrap: "anywhere",
                              px: 0.5,
                            },
                          }}
                        >
                          <AuditStatusPill {...STATUS_PILL[row.status]} />
                        </Box>
                      ) : column.key === "name" ? (
                        <Typography
                          component="span"
                          title={
                            row.name
                              ? `${row.name}${row.zone ? ` (${row.zone})` : ""}`
                              : undefined
                          }
                          noWrap
                          sx={{
                            display: "block",
                            minWidth: 0,
                            maxWidth: "100%",
                            fontSize: "inherit",
                          }}
                        >
                          {row.name
                            ? `${row.name}${row.zone ? ` (${row.zone})` : ""}`
                            : "—"}
                        </Typography>
                      ) : column.key === "grDate" ? (
                        `${stockCell(row, column)}${row.grDate && row.ageFromGrDays !== null ? ` (${row.ageFromGrDays} days)` : ""}`
                      ) : column.key === "reservedDate" ? (
                        `${stockCell(row, column)}${row.reservedDate && row.reservedDays !== null ? ` (${row.reservedDays} days)` : ""}`
                      ) : column.key === "stockQty" ? (
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 0.5,
                          }}
                        >
                          <span>{stockCell(row, column)}</span>
                          {status !== "RESERVED" &&
                            row.status !== "CLOSED" &&
                            row.reservation === "Yes" && (
                              <Tooltip title="Reservation details">
                                <IconButton
                                  size="small"
                                  aria-label={`Reservation details for batch ${row.batch}`}
                                  disabled={loading}
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    onInfo(row.id);
                                  }}
                                  sx={{ p: 0.25, color: "info.main" }}
                                >
                                  <InfoOutlinedIcon sx={{ fontSize: 17 }} />
                                </IconButton>
                              </Tooltip>
                            )}
                        </Box>
                      ) : column.key === "shortageQty" ? (
                        <Typography
                          component="span"
                          sx={{
                            fontSize: "inherit",
                            color: row.hasShortage
                              ? "error.main"
                              : "text.primary",
                            fontWeight: row.hasShortage ? 700 : 400,
                          }}
                        >
                          {stockCell(row, column)}
                        </Typography>
                      ) : (
                        stockCell(row, column)
                      )}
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
          maxWidth: "100%",
          "& .MuiTablePagination-toolbar": {
            minWidth: 0,
            flexWrap: "wrap",
            px: 1,
          },
          "& .MuiTablePagination-spacer": { flex: "1 1 auto" },
        }}
        rowsPerPageOptions={[10, 25, 50, 100]}
        component="div"
        count={total}
        rowsPerPage={size}
        page={Math.min(page, Math.max(0, Math.ceil(total / size) - 1))}
        onPageChange={(_, next) => {
          if (!loading) onPage(next);
        }}
        onRowsPerPageChange={(e) => onSize(Number(e.target.value))}
        slotProps={{ select: { disabled: loading } }}
      />
    </Box>
  );
}

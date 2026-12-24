"use client";

import { useState, type MouseEvent } from "react";

import {
  alpha,
  Box,
  Chip,
  CircularProgress,
  Checkbox,
  IconButton,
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
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  useTheme,
} from "@mui/material";

import PrintIcon from "@mui/icons-material/Print";
import HistoryIcon from "@mui/icons-material/History";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import MoreVertIcon from "@mui/icons-material/MoreVert";

import { formatDateTimeIST } from "@/common/utils/dateTime";

import type { RfidPrintRow } from "../../types/rfidPrint";

type Props = {
  rows: RfidPrintRow[];
  loading: boolean;
  total: number;
  page: number;
  size: number;
  selected: number[];
  onSelect: (id: number) => void;
  onSelectAll: (checked: boolean) => void;
  onClearSelection: () => void;
  onPage: (page: number) => void;
  onSize: (size: number) => void;
  onPrint: (row: RfidPrintRow) => void;
  onLogs: (row: RfidPrintRow) => void;
  onDelete: (row: RfidPrintRow) => void;
};

export default function RfidPrintTable({
  rows,
  loading,
  total,
  page,
  size,
  selected,
  onSelect,
  onSelectAll,
  onClearSelection,
  onPage,
  onSize,
  onPrint,
  onLogs,
  onDelete,
}: Props) {
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [actionRow, setActionRow] = useState<RfidPrintRow | null>(null);

  const handleMenuOpen = (
    event: MouseEvent<HTMLElement>,
    row: RfidPrintRow,
  ) => {
    setAnchorEl(event.currentTarget);
    setActionRow(row);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setActionRow(null);
  };

  const handleAction = (action: (row: RfidPrintRow) => void) => {
    const row = actionRow;
    handleMenuClose();
    if (row && !loading) action(row);
  };

  const allSelected =
    rows.length > 0 && rows.every((row) => selected.includes(row.id));

  const someSelected = rows.some((row) => selected.includes(row.id));

  const headCellSx = {
    fontWeight: 700,
    color: theme.palette.primary.contrastText,
    whiteSpace: "nowrap" as const,
  };

  return (
    <Box sx={{ px: 2 }}>
      {/* Selected records count */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          height: 12,
          px: 1,
          boxSizing: "border-box",
        }}
      >
        {selected.length > 0 && (
          <Chip
            size="small"
            label={`${selected.length} selected`}
            onDelete={onClearSelection}
            sx={{
              height: 22,
              transform: "translateY(-7px)",
              bgcolor: "primary.main",
              color: "primary.contrastText",
              fontWeight: 600,
              "& .MuiChip-deleteIcon, & .MuiChip-deleteIcon:hover": {
                color: "#000",
              },
            }}
          />
        )}
      </Box>

      <TableContainer
        component={Paper}
        elevation={0}
        aria-busy={loading}
        sx={{ borderRadius: 0 }}
      >
        <Table
          sx={{
            minWidth: 920,
            width: "100%",
            tableLayout: "fixed",

            "& .MuiTableBody-root .MuiTableRow-root:nth-of-type(odd)": {
              backgroundColor: alpha(theme.palette.primary.main, 0.25),
            },

            "& .MuiTableBody-root .MuiTableRow-root:hover": {
              backgroundColor: alpha(theme.palette.primary.main, 0.2),
            },

            "& .MuiTableCell-root": {
              borderBottom: "none",
              py: 0.25,
              px: 1,
              fontSize: "0.875rem",
            },

            "& .MuiCheckbox-root": {
              padding: "7px",
            },
          }}
        >
          <colgroup>
            <col style={{ width: "50px" }} />
            <col style={{ width: "110px" }} />
            <col />
            <col />
            <col />
            <col />
            <col />
          </colgroup>
          <TableHead sx={{ bgcolor: "primary.main" }}>
            <TableRow sx={{ height: 32 }}>
              <TableCell padding="checkbox">
                <Checkbox
                  size="small"
                  disabled={loading || rows.length === 0}
                  checked={allSelected}
                  indeterminate={someSelected && !allSelected}
                  onChange={(e) => onSelectAll(e.target.checked)}
                  inputProps={{
                    "aria-label": "Select current page",
                  }}
                  sx={{
                    color: "primary.contrastText",
                    "&.Mui-checked": {
                      color: "primary.contrastText",
                    },
                    "&.MuiCheckbox-indeterminate": {
                      color: "primary.contrastText",
                    },
                  }}
                />
              </TableCell>

              <TableCell sx={{ ...headCellSx }} align="center">
                ACTIONS
              </TableCell>

              <TableCell sx={headCellSx}>TAG NAME</TableCell>

              <TableCell sx={headCellSx}>TAG NUMBER</TableCell>

              <TableCell sx={headCellSx}>TAG ID</TableCell>

              <TableCell sx={headCellSx}>PRINTED BY</TableCell>

              <TableCell sx={headCellSx}>PRINTED AT</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {loading && rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  <CircularProgress size={22} sx={{ my: 2 }} />
                </TableCell>
              </TableRow>
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ py: 3 }}
                  >
                    No RFID tags found.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell padding="checkbox">
                    <Checkbox
                      size="small"
                      disabled={loading}
                      checked={selected.includes(row.id)}
                      onChange={() => onSelect(row.id)}
                      inputProps={{
                        "aria-label": `Select tag ${row.id}`,
                      }}
                    />
                  </TableCell>

                  <TableCell align="center">
                    <Tooltip title="Actions" arrow>
                      <IconButton
                        size="small"
                        aria-label={`Actions for tag ${row.id}`}
                        disabled={loading}
                        aria-haspopup="menu"
                        onClick={(event) => handleMenuOpen(event, row)}
                        sx={{ p: 0.25 }}
                      >
                        <MoreVertIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>

                  <TableCell sx={{ overflowWrap: "anywhere" }}>
                    {row.tagName || "-"}
                  </TableCell>

                  <TableCell sx={{ overflowWrap: "anywhere" }}>
                    {row.tagNumber || "-"}
                  </TableCell>

                  <TableCell sx={{ overflowWrap: "anywhere", fontVariantNumeric: "tabular-nums" }}>
                    {row.tagId || "-"}
                  </TableCell>

                  <TableCell>{row.printedBy ?? "-"}</TableCell>

                  <TableCell sx={{ whiteSpace: "nowrap" }}>
                    {formatDateTimeIST(row.printedAt)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl) && !loading}
        onClose={handleMenuClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        slotProps={{ paper: { sx: { minWidth: 130 } } }}
      >
        <MenuItem disabled={loading} onClick={() => handleAction(onPrint)}>
          <ListItemIcon>
            <PrintIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Print</ListItemText>
        </MenuItem>
        <MenuItem disabled={loading} onClick={() => handleAction(onLogs)}>
          <ListItemIcon>
            <HistoryIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Logs</ListItemText>
        </MenuItem>
        <MenuItem disabled={loading} onClick={() => handleAction(onDelete)}>
          <ListItemIcon>
            <DeleteOutlineIcon fontSize="small" color="error" />
          </ListItemIcon>
          <ListItemText sx={{ color: "error.main" }}>Delete</ListItemText>
        </MenuItem>
      </Menu>

      <TablePagination
        component="div"
        count={total}
        page={page}
        rowsPerPage={size}
        rowsPerPageOptions={[10, 20, 50, 100]}
        onPageChange={(_, value) => onPage(value)}
        onRowsPerPageChange={(e) => onSize(Number(e.target.value))}
        sx={{
          borderTop: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
        }}
      />
    </Box>
  );
}

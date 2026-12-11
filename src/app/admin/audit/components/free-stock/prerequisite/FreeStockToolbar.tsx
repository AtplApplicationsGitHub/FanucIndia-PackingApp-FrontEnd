"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import {
  alpha,
  Box,
  Chip,
  IconButton,
  InputBase,
  ListItemIcon,
  ListItemText,
  Menu as MuiMenu,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";

import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";

import {
  ArrowRightLeft,
  Download,
  FileSpreadsheet,
  History,
  LockKeyhole,
  Menu,
  Unlock,
  Upload,
  Users,
} from "lucide-react";

import type {
  FreeStockRow,
  FreeStockReservedDays,
  FreeStockZone,
} from "../../../types/freeStock";

type Props = {
  admin: boolean;
  search: string;
  onSearch: (value: string) => void;
  onSubmitSearch: () => void;
  onClearSearch: () => void;
  zoneId: number | "";
  zones: FreeStockZone[];
  onZoneChange: (value: number | "") => void;
  reservedDays: FreeStockReservedDays;
  onReservedDaysChange: (value: FreeStockReservedDays) => void;
  onClearFilters: () => void;
  selectedCount: number;
  selectedRows: FreeStockRow[];
  pending: boolean;
  downloading: boolean;
  hasData: boolean;
  onDownload: (template: boolean) => Promise<void>;
  onUpload: (mode: "stock" | "reservation") => void;
  onReserve: (rows: FreeStockRow[]) => void;
  onRelease: (rows: FreeStockRow[]) => void;
  onTransfer: (ids: number[]) => void;
  onHistory: (open: boolean) => void;
  onClearSelection: () => void;
};

type SearchProps = {
  search: string;
  onSearch: (value: string) => void;
  onSubmitSearch: () => void;
  onClearSearch: () => void;
  placeholder?: string;
};

export function FreeStockSearch({
  search,
  onSearch,
  onSubmitSearch,
  onClearSearch,
  placeholder = "Search",
}: SearchProps) {
  return (
    <Box
      component="form"
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        onSubmitSearch();
      }}
      sx={{
        p: "2px 4px",
        display: "flex",
        alignItems: "center",
        width: { xs: "100%", sm: 230 },
        border: 1,
        borderColor: (t) =>
          t.palette.mode === "dark" ? "rgba(255, 255, 255, 0.23)" : "#e0e0e0",
        borderRadius: "4px",
        height: 38,
        bgcolor: "background.paper",
      }}
    >
      <InputBase
        sx={{ ml: 1, flex: 1, fontSize: "14px" }}
        placeholder={placeholder}
        inputProps={{
          "aria-label": "search free stock",
          maxLength: 255,
        }}
        value={search}
        onChange={(event) => onSearch(event.target.value)}
      />

      {search && (
        <IconButton
          sx={{ p: "5px" }}
          aria-label="clear search"
          onClick={onClearSearch}
        >
          <ClearIcon sx={{ fontSize: 20 }} />
        </IconButton>
      )}

      <IconButton type="submit" sx={{ p: "5px" }} aria-label="search">
        <SearchIcon sx={{ fontSize: 20 }} />
      </IconButton>
    </Box>
  );
}
export default function FreeStockToolbar({
  admin,
  search,
  onSearch,
  onSubmitSearch,
  onClearSearch,
  zoneId,
  zones,
  onZoneChange,
  reservedDays,
  onReservedDaysChange,
  onClearFilters,
  selectedCount,
  selectedRows,
  pending,
  downloading,
  hasData,
  onDownload,
  onUpload,
  onReserve,
  onRelease,
  onTransfer,
  onHistory,
  onClearSelection,
}: Props) {
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);

  const menuAction = (action: () => void) => {
    setMenuAnchor(null);
    action();
  };

  return (
    <>
      <Stack
        direction="row"
        alignItems="center"
        flexWrap="wrap"
        useFlexGap
        gap={1}
      >
        <FreeStockSearch
          search={search}
          onSearch={onSearch}
          onSubmitSearch={onSubmitSearch}
          onClearSearch={onClearSearch}
        />

        <TextField
          select
          size="small"
          label="Zone"
          value={zoneId}
          slotProps={{
            select: { displayEmpty: true },
            inputLabel: { shrink: true },
          }}
          onChange={(event) =>
            onZoneChange(
              event.target.value === "" ? "" : Number(event.target.value),
            )
          }
          sx={{
            width: { xs: "100%", sm: 130 },
            "& .MuiInputBase-root": { height: 38, fontSize: 14 },
          }}
        >
          <MenuItem value="">All zones</MenuItem>
          {zones.map((zone) => (
            <MenuItem key={zone.id} value={zone.id}>
              {zone.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          size="small"
          label="Reserved Days"
          value={reservedDays}
          onChange={(event) =>
            onReservedDaysChange(event.target.value as FreeStockReservedDays)
          }
          sx={{
            width: { xs: "100%", sm: 150 },
            "& .MuiInputBase-root": { height: 38, fontSize: 14 },
          }}
        >
          <MenuItem value="ALL">All</MenuItem>
          <MenuItem value="0_30">0–30 days</MenuItem>
          <MenuItem value="31_90">31–90 days</MenuItem>
          <MenuItem value="OVER_90">More than 90 days</MenuItem>
        </TextField>
        {(zoneId !== "" || reservedDays !== "ALL") && (
          <Tooltip title="Clear filters">
            <IconButton
              size="small"
              aria-label="Clear reservation filters"
              onClick={onClearFilters}
            >
              <ClearIcon sx={{ fontSize: 20 }} />
            </IconButton>
          </Tooltip>
        )}

        {!admin && (
          <Stack
            direction="row"
            alignItems="center"
            spacing={0.75}
            sx={{
              ml: { xs: 0, sm: 1 },
              flexShrink: 0,
              whiteSpace: "nowrap",
            }}
          >
            <Box
              component="span"
              sx={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                color: "info.main",
                bgcolor: (theme) => alpha(theme.palette.info.main, 0.12),
                borderRadius: 1,
                p: 0.3,
              }}
            >
              <Users size={12} />
            </Box>

            <Typography
              sx={{
                fontSize: "0.75rem",
                fontWeight: 500,
                color: "text.secondary",
              }}
            >
              Active Viewers
            </Typography>
          </Stack>
        )}

        <Box sx={{ flexGrow: 1 }} />

        {selectedCount > 0 && (
          <Chip
            size="small"
            label={`${selectedCount} selected`}
            onDelete={onClearSelection}
            sx={{
              bgcolor: "primary.main",
              color: "primary.contrastText",
              fontWeight: 600,
              "& .MuiChip-label": { px: 1.25 },
            }}
          />
        )}

        <Tooltip title="Actions">
          <IconButton
            aria-label="Free Stock actions"
            aria-controls={menuAnchor ? "free-stock-actions" : undefined}
            aria-expanded={Boolean(menuAnchor)}
            aria-haspopup="menu"
            size="small"
            onClick={(event) => setMenuAnchor(event.currentTarget)}
          >
            <Menu size={20} />
          </IconButton>
        </Tooltip>
      </Stack>

      <MuiMenu
        id="free-stock-actions"
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        sx={{
          "& .MuiListItemIcon-root": {
            minWidth: "auto",
            mr: 0.85,
          },
        }}
      >
        <MenuItem
          disabled={downloading}
          onClick={() => menuAction(() => void onDownload(true))}
        >
          <ListItemIcon>
            <FileSpreadsheet size={17} />
          </ListItemIcon>
          <ListItemText>{admin ? "DOWNLOAD RESERVATION TEMPLATE" : "DOWNLOAD TEMPLATE"}</ListItemText>
        </MenuItem>

        <MenuItem
          onClick={() =>
            menuAction(() => onUpload(admin ? "stock" : "reservation"))
          }
        >
          <ListItemIcon>
            <Upload size={17} />
          </ListItemIcon>
          <ListItemText>{admin ? "UPLOAD STOCK EXCEL" : "UPLOAD EXCEL"}</ListItemText>
        </MenuItem>

        {admin && (
          <MenuItem onClick={() => menuAction(() => onUpload("reservation"))}>
            <ListItemIcon><Upload size={17} /></ListItemIcon>
            <ListItemText>IMPORT RESERVATIONS</ListItemText>
          </MenuItem>
        )}

        <MenuItem
          disabled={pending || downloading || !hasData}
          onClick={() => menuAction(() => void onDownload(false))}
        >
          <ListItemIcon>
            <Download size={17} />
          </ListItemIcon>
          <ListItemText>
            {downloading ? "DOWNLOADING..." : "EXPORT EXCEL"}
          </ListItemText>
        </MenuItem>

        <MenuItem
          disabled={
            pending ||
            !selectedRows.length ||
            !selectedRows.every((row) => row.canReserve)
          }
          onClick={() => menuAction(() => onReserve(selectedRows))}
        >
          <ListItemIcon>
            <LockKeyhole size={17} />
          </ListItemIcon>
          <ListItemText>RESERVE SELECTED</ListItemText>
        </MenuItem>

        {admin && (
          <MenuItem
            disabled={
              pending || !selectedRows.length ||
              !selectedRows.every((row) => row.canTransfer && row.reservationId !== null)
            }
            onClick={() => menuAction(() => onTransfer(
              selectedRows.flatMap((row) => row.reservationId === null ? [] : [row.reservationId]),
            ))}
          >
            <ListItemIcon><ArrowRightLeft size={17} /></ListItemIcon>
            <ListItemText>TRANSFER RESERVATIONS</ListItemText>
          </MenuItem>
        )}

        <MenuItem
          disabled={
            pending ||
            !selectedRows.length ||
            !selectedRows.every((row) => row.canRelease)
          }
          onClick={() => menuAction(() => onRelease(selectedRows))}
        >
          <ListItemIcon>
            <Unlock size={17} />
          </ListItemIcon>
          <ListItemText>RELEASE RESERVED</ListItemText>
        </MenuItem>

        {admin && (
          <MenuItem onClick={() => menuAction(() => onHistory(true))}>
            <ListItemIcon>
              <History size={17} />
            </ListItemIcon>
            <ListItemText>UPLOAD HISTORY</ListItemText>
          </MenuItem>
        )}
      </MuiMenu>
    </>
  );
}

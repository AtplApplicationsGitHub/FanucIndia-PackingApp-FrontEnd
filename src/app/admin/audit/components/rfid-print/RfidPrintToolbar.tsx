"use client";

import { useEffect, useState } from "react";

import { Box, Paper, InputBase, IconButton, Tooltip } from "@mui/material";

import { Plus, Printer, Trash2 } from "lucide-react";

import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";

import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";

import dayjs from "dayjs";
import CommonButton from "@/common/components/CommonButton";
import ExcelUploadButton from "../shared/ExcelUploadButton";
import { showGlobalMessage } from "../../utils/shared/auditEvents";

type Props = {
  search: string;
  fromDate: string;
  toDate: string;
  selectedCount: number;
  uploading: boolean;
  loading: boolean;
  onSearchChange: (value: string) => void;
  onFromDateChange: (value: string) => void;
  onToDateChange: (value: string) => void;
  onUpload: (file: File) => void;
  onAdd: () => void;
  onPrint: () => void;
  onDelete: () => void;
};

export default function RfidPrintToolbar({
  search,
  fromDate,
  toDate,
  selectedCount,
  uploading,
  loading,
  onSearchChange,
  onFromDateChange,
  onToDateChange,
  onUpload,
  onAdd,
  onPrint,
  onDelete,
}: Props) {
  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  const handleClearFilters = () => {
    setSearchInput("");
    onSearchChange("");
    onFromDateChange("");
    onToDateChange("");
  };

  const dateFieldSx = {
    width: 185,
    "& .MuiInputBase-root": {
      height: 40,
      fontSize: "14px",
    },
  };

  return (
    <Box sx={{ px: 2, pb: 0.1, mt: 0 }}>
      <Box sx={{ display: "flex", justifyContent: "center" }}>
        <Paper
          elevation={0}
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexWrap: "wrap",
            gap: 1,
            px: 2,
            py: 1,
            borderRadius: 2,
            border: "1px solid",
            borderColor: "divider",
            bgcolor: "background.paper",
          }}
        >
          {/* Search filter */}
          <Box
            component="form"
            onSubmit={(e) => {
              e.preventDefault();
              onSearchChange(searchInput.trim().replace(/\s+/g, " "));
            }}
            sx={{
              p: "2px 4px",
              display: "flex",
              alignItems: "center",
              width: { xs: "100%", sm: 230 },
              border: 1,
              borderColor: (t) =>
                t.palette.mode === "dark"
                  ? "rgba(255, 255, 255, 0.23)"
                  : "#e0e0e0",
              borderRadius: "4px",
              height: 40,
              boxSizing: "border-box",
              bgcolor: "background.paper",
            }}
          >
            <InputBase
              sx={{
                ml: 1,
                flex: 1,
                minWidth: 0,
                fontSize: "14px",
              }}
              placeholder="Search"
              inputProps={{
                "aria-label": "search RFID tags",
              }}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />

            {searchInput && (
              <IconButton
                type="button"
                sx={{ p: "5px" }}
                aria-label="clear search"
                onClick={() => {
                  setSearchInput("");
                  onSearchChange("");
                }}
              >
                <ClearIcon sx={{ fontSize: 20 }} />
              </IconButton>
            )}

            <IconButton type="submit" sx={{ p: "5px" }} aria-label="search">
              <SearchIcon sx={{ fontSize: 20 }} />
            </IconButton>
          </Box>

          {/* Date range filter */}
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
              label="FROM"
              format="DD-MM-YYYY"
              value={fromDate ? dayjs(fromDate) : null}
              disableFuture
              maxDate={toDate ? dayjs(toDate) : undefined}
              onChange={(value, context) => {
                if (context.validationError) return;

                const date = value ? value.format("YYYY-MM-DD") : "";

                onFromDateChange(date);
              }}
              slotProps={{
                textField: {
                  size: "small",
                  sx: dateFieldSx,
                },
              }}
            />

            <DatePicker
              label="TO"
              format="DD-MM-YYYY"
              value={toDate ? dayjs(toDate) : null}
              disableFuture
              minDate={fromDate ? dayjs(fromDate) : undefined}
              onChange={(value, context) => {
                if (context.validationError) return;

                const date = value ? value.format("YYYY-MM-DD") : "";

                onToDateChange(date);
              }}
              slotProps={{
                textField: {
                  size: "small",
                  sx: dateFieldSx,
                },
              }}
            />
          </LocalizationProvider>

          {/* Clear all filters */}
          <Tooltip title="Clear all filters" arrow>
            <IconButton
              onClick={handleClearFilters}
              sx={{
                p: 0.5,
                color: "text.secondary",
              }}
            >
              <ClearIcon sx={{ fontSize: 20 }} />
            </IconButton>
          </Tooltip>

          {/* Excel upload */}
          <ExcelUploadButton
            file={null}
            disabled={uploading}
            onChange={(file) => {
              if (file) onUpload(file);
            }}
            onError={(message) => showGlobalMessage(message, "error")}
            uploadTooltip="Upload an Excel file with two columns."
          />

          {/* Manual add */}
          <CommonButton
            startIcon={<Plus size={16} />}
            disabled={uploading}
            onClick={onAdd}
          >
            ADD
          </CommonButton>

          {/* Bulk print */}
          <CommonButton
            startIcon={<Printer size={16} />}
            disabled={loading || uploading || selectedCount === 0}
            onClick={onPrint}
          >
            PRINT
          </CommonButton>

          <CommonButton
            startIcon={<Trash2 size={16} />}
            disabled={loading || uploading || selectedCount === 0}
            onClick={onDelete}
          >
            DELETE
          </CommonButton>
        </Paper>
      </Box>
    </Box>
  );
}

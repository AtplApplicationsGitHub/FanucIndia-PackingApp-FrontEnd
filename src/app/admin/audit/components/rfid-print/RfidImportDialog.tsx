"use client";

import { useState } from "react";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Typography,
  Box,
  IconButton,
} from "@mui/material";

import { FileSpreadsheet, X } from "lucide-react";

import CommonButton from "@/common/components/CommonButton";

import type { RfidExcelData, RfidImportMapping } from "../../types/rfidPrint";

type Props = {
  data: RfidExcelData;
  uploading: boolean;
  onClose: () => void;
  onImport: (mapping: RfidImportMapping, print?: boolean) => void;
  open: boolean;
};

export default function RfidImportDialog({
  data,
  uploading,
  onClose,
  onImport,
  open,
}: Props) {
  const [textColumn, setTextColumn] = useState(1);
  const tagColumn = textColumn === 1 ? 2 : 1;

  const previewRow = data.rows[0];

  const previewText = previewRow?.[textColumn - 1] ?? "";
  const previewTag = previewRow?.[tagColumn - 1] ?? "";

  const handleImport = (print = false) => {
    onImport(
      {
        displayTextColumn: textColumn,
        tagNumberColumn: tagColumn,
      },
      print,
    );
  };

  return (
    <Dialog
      open={open}
      transitionDuration={0}
      disableEscapeKeyDown
      onClose={(_, reason) => {
        if (reason === "backdropClick") return;
        onClose();
      }}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle
        sx={{
          textAlign: "center",
          fontWeight: 700,
          color: "error.main",
          position: "relative",
        }}
      >
        MAP EXCEL COLUMNS
        <IconButton
          onClick={onClose}
          size="small"
          disabled={uploading}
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
        {/* Uploaded Excel file */}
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

          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant="body2"
              fontWeight={600}
              noWrap
              sx={{ fontSize: 14, lineHeight: 2.5 }}
              title={data.fileName}
            >
              {data.fileName}
            </Typography>
          </Box>
        </Box>

        {/* Column mapping */}
        <Box sx={{ display: "grid", gap: 2, mt: 2 }}>
          <TextField
            select
            fullWidth
            size="small"
            label="Display Text"
            value={textColumn}
            onChange={(e) => {
              const value = Number(e.target.value);
              setTextColumn(value);
            }}
          >
            {data.columns.map((column) => (
              <MenuItem key={column.index} value={column.index}>
                {column.label}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            fullWidth
            size="small"
            label="RFID Tag Number"
            value={tagColumn}
            onChange={(e) => {
              const value = Number(e.target.value);
              setTextColumn(value === 1 ? 2 : 1);
            }}
          >
            {data.columns.map((column) => (
              <MenuItem key={column.index} value={column.index}>
                {column.label}
              </MenuItem>
            ))}
          </TextField>
        </Box>

        {/* Live label preview */}
        <Box
          sx={{
            mt: 1.2,
            p: 1,
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
          }}
        >
          <Typography
            variant="subtitle2"
            fontWeight={700}
            textAlign="center"
            sx={{ mb: 0.5 }}
          >
            LABEL PREVIEW
          </Typography>

          <Box
            sx={{
              width: "100%",
              maxWidth: 400,
              mx: "auto",
              boxSizing: "border-box",
              border: "1.5px solid #000",
              bgcolor: "#fff",
              color: "#000",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: 0.2,
              p: 1.2,
            }}
          >
            <Typography
              sx={{
                fontSize: 15,
                overflowWrap: "anywhere",
              }}
            >
              Display Text: <strong>{previewText || "-"}</strong>
            </Typography>

            <Typography
              sx={{
                fontSize: 15,
                overflowWrap: "anywhere",
              }}
            >
              RFID: <strong>{previewTag || "-"}</strong>
            </Typography>
          </Box>
        </Box>
      </DialogContent>
      <DialogActions>
        <CommonButton disabled={uploading} onClick={() => handleImport(false)}>
          {uploading ? "IMPORTING..." : "IMPORT"}
        </CommonButton>

        <CommonButton disabled={uploading} onClick={() => handleImport(true)}>
          IMPORT AND PRINT
        </CommonButton>
      </DialogActions>
    </Dialog>
  );
}

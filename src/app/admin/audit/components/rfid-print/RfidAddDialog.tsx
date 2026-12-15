"use client";

import { useState } from "react";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Box,
  Typography,
} from "@mui/material";

import { X } from "lucide-react";

import CommonButton from "@/common/components/CommonButton";

import type { RfidTagInput } from "../../types/rfidPrint";

type Props = {
  onClose: () => void;
  onSave: (data: RfidTagInput) => void;
  onPrint: (data: RfidTagInput) => void;
  uploading: boolean;
  open: boolean;
};

export default function RfidAddDialog({
  onClose,
  onSave,
  onPrint,
  uploading,
  open,
}: Props) {
  const [tagName, setTagName] = useState("");
  const [tagNumber, setTagNumber] = useState("");

  return (
    <Dialog
      open={open}
      transitionDuration={0}
      disableEscapeKeyDown
      onClose={(_, reason) => {
        if (uploading || reason === "backdropClick") return;
        onClose();
      }}
      fullWidth
      maxWidth="xs"
    >
      <DialogTitle
        sx={{
          textAlign: "center",
          fontWeight: 700,
          color: "error.main",
          position: "relative",
        }}
      >
        ADD RFID TAG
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

      <DialogContent
        dividers
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 1.5,
        }}
      >
        <TextField
          autoFocus
          fullWidth
          size="small"
          label="Display Text"
          value={tagName}
          onChange={(e) => setTagName(e.target.value)}
        />

        <TextField
          fullWidth
          required
          size="small"
          label="Tag Number"
          value={tagNumber}
          onChange={(e) => setTagNumber(e.target.value)}
          sx={{
            "& .MuiFormLabel-asterisk": {
              color: "error.main",
            },
          }}
        />

        {/* Live label preview */}
        <Box
          sx={{
            p: 2,
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
            bgcolor: "background.default",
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
              gap: 1,
              p: 2,
            }}
          >
            <Typography
              sx={{
                fontSize: 15,
                overflowWrap: "anywhere",
              }}
            >
              Display Text: <strong>{tagName || "-"}</strong>
            </Typography>

            <Typography
              sx={{
                fontSize: 15,
                overflowWrap: "anywhere",
              }}
            >
              RFID: <strong>{tagNumber || "-"}</strong>
            </Typography>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions>
        <CommonButton
          disabled={uploading || !tagNumber.trim()}
          onClick={() => onSave({ tagName, tagNumber })}
        >
          {uploading ? "SAVING..." : "SAVE"}
        </CommonButton>

        <CommonButton
          disabled={uploading || !tagNumber.trim()}
          onClick={() => onPrint({ tagName, tagNumber })}
        >
          SAVE AND PRINT
        </CommonButton>
      </DialogActions>
    </Dialog>
  );
}

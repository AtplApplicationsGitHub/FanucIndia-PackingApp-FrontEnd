"use client";

import { useState } from "react";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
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

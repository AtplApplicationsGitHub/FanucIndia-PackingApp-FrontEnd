"use client";

import { useEffect, useState } from "react";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  Box,
} from "@mui/material";

import CommonButton from "@/common/components/CommonButton";

import { API, fetchWithAuth } from "@/common/lib/endpoints";
import { showGlobalMessage } from "../../utils/shared/auditEvents";

type Printer = {
  id: number;
  name: string;
};

type Props = {
  rowIds: number[];
  count?: number;
  submitting?: boolean;
  onClose: () => void;
  onPrint: (printerId: number, rowIds: number[]) => void;
};

export default function RfidPrinterDialog({
  rowIds,
  count = rowIds.length,
  submitting = false,
  onClose,
  onPrint,
}: Props) {
  const [printers, setPrinters] = useState<Printer[]>([]);
  const [printerId, setPrinterId] = useState<number | "">("");
  const [loading, setLoading] = useState(true);

  const [preferenceKey, setPreferenceKey] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const loadPrinters = async () => {
      try {
        const user = JSON.parse(localStorage.getItem("user") || "{}");

        const key = user.id ? `rfid_printer_pref_${user.id}` : "";

        if (!controller.signal.aborted) setPreferenceKey(key);

        const response = await fetchWithAuth(API.LOOKUP.PRINTERS, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Failed to load printers.");
        }

        const json = await response.json();

        const data: Printer[] = Array.isArray(json) ? json : [];

        const saved = key ? Number(localStorage.getItem(key)) : 0;

        if (controller.signal.aborted) return;

        setPrinters(data);

        if (data.some((printer) => printer.id === saved)) {
          setPrinterId(saved);
        }
      } catch {
        if (!controller.signal.aborted) {
          showGlobalMessage("Failed to load printers.", "error");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    void loadPrinters();

    return () => {
      controller.abort();
    };
  }, []);

  return (
    <Dialog
      open
      transitionDuration={0}
      disableEscapeKeyDown={submitting}
      onClose={() => {
        if (!submitting) {
          onClose();
        }
      }}
      maxWidth="xs"
      fullWidth
    >
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 1,
          fontWeight: 700,
          color: "error.main",
        }}
      >
        PRINT
        <Box
          sx={{
            minWidth: 26,
            height: 26,
            px: 0.5,
            borderRadius: "50px",
            bgcolor: "#FFD600",
            color: "#000",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 13,
            fontWeight: 700,
          }}
        >
          {count}
        </Box>
      </DialogTitle>
      <DialogContent dividers>
        <FormControl fullWidth size="small">
          <InputLabel>Printer</InputLabel>

          <Select
            label="Printer"
            value={printerId}
            disabled={loading || submitting}
            onChange={(e) => {
              const value = Number(e.target.value);

              setPrinterId(value);

              if (preferenceKey) {
                localStorage.setItem(preferenceKey, String(value));
              }
            }}
          >
            {printers.map((printer) => (
              <MenuItem key={printer.id} value={printer.id}>
                {printer.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Typography variant="caption" color="text.secondary">
          {loading
            ? "Loading printers..."
            : printers.length === 0
              ? "No printers found."
              : ""}
        </Typography>
      </DialogContent>
      <DialogActions>
        <CommonButton disabled={submitting} onClick={onClose}>
          CANCEL
        </CommonButton>

        <CommonButton
          disabled={loading || submitting || printerId === ""}
          onClick={() => {
            if (printerId !== "") {
              onPrint(printerId, rowIds);
            }
          }}
        >
          {submitting ? "PROCESSING..." : "PRINT"}
        </CommonButton>
      </DialogActions>
    </Dialog>
  );
}

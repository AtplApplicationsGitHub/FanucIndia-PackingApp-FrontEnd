"use client";

import { useEffect, useState } from "react";
import { Autocomplete, TextField } from "@mui/material";
import { freeStockApi } from "../../../services/freeStock.service";
import type { FreeStockRecipient } from "../../../types/freeStock";
  
type Props = {
  mode: "reserve" | "transfer";
  value: number | undefined;
  onChange: (id: number | undefined) => void;
  disabled?: boolean;
};

type Option = { id?: number; label: string };

export default function FreeStockRecipientField({ mode, value, onChange, disabled }: Props) {
  const [recipients, setRecipients] = useState<FreeStockRecipient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    void freeStockApi.recipients(controller.signal)
      .then(({ data }) => {
        if (!controller.signal.aborted) setRecipients(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("Unable to load recipients. Reopen this dialog to retry.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const options: Option[] = recipients
    .filter((user) => mode === "transfer" || user.role === "SALES")
    .map((user) => ({
      id: user.id,
      label: `${user.name} (${user.role === "ADMIN" ? "Admin" : user.salesZone?.name ?? "Sales"}) · ${user.email}`,
    }));
  if (mode === "reserve") options.unshift({ label: "Myself" });

  return (
    <Autocomplete
      fullWidth
      size="small"
      disabled={disabled}
      loading={loading}
      options={options}
      value={options.find((option) => option.id === value) ?? null}
      isOptionEqualToValue={(option, selected) => option.id === selected.id}
      onChange={(_event, option) => onChange(option?.id)}
      renderInput={(params) => (
        <TextField
          {...params}
          label={mode === "reserve" ? "Reserve for" : "Transfer to"}
          error={Boolean(error)}
          helperText={error}
        />
      )}
      sx={{ mt: 1, mb: 2 }}
    />
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { Autocomplete, TextField } from "@mui/material";
import { freeStockApi } from "../../../../services/freeStock.service";
import type { FreeStockRecipient } from "../../../../types/freeStock";

type Props = {
  mode: "reserve" | "transfer";
  value: number | undefined;
  onChange: (id: number | undefined, label?: string) => void;
  disabled?: boolean;
  selfId?: number;
};

type Option = { id?: number; label: string };

const MYSELF: Option = { label: "Myself" };
const MIN_SEARCH_LENGTH = 3;
const SEARCH_DELAY = 300;

export default function FreeStockRecipientField({
  mode,
  value,
  onChange,
  disabled,
  selfId,
}: Props) {
  const [recipients, setRecipients] = useState<FreeStockRecipient[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [inputValue, setInputValue] = useState("");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<Option | null>(null);

  const term = search.trim();

  useEffect(() => {
    setRecipients([]);
    setError("");

    if (term.length < MIN_SEARCH_LENGTH || disabled) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    setLoading(true);

    const timer = setTimeout(() => {
      void freeStockApi
        .recipients(controller.signal, term)
        .then(({ data }) => {
          if (!controller.signal.aborted) {
            setRecipients(data);
          }
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setError("Unable to load recipients. Please try again.");
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setLoading(false);
          }
        });
    }, SEARCH_DELAY);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term, disabled]);

  const options = useMemo(() => {
    const list: Option[] = recipients
      .filter((user) => mode === "transfer" || user.role === "SALES")
      .map((user) => ({
        id: user.id,
        label: `${user.name} (${user.role === "ADMIN" ? "Admin" : (user.salesZone?.name ?? "Sales")}) · ${user.email}`,
      }));

    if (mode === "reserve") {
      list.unshift(MYSELF);
    }

    if (mode === "transfer" && selfId !== undefined) {
      list.unshift({
        id: selfId,
        label: "Myself",
      });
    }

    return list;
  }, [recipients, mode, selfId]);

  const selected =
    options.find((option) => option.id === value) ??
    (selectedOption?.id === value ? selectedOption : null);

  const availableOptions =
    selected && !options.some((option) => option.id === selected.id)
      ? [...options, selected]
      : options;

  const searching = term.length >= MIN_SEARCH_LENGTH;

  return (
    <Autocomplete
      fullWidth
      size="small"
      disabled={disabled}
      loading={loading}
      loadingText="Searching..."
      noOptionsText={
        term.length < MIN_SEARCH_LENGTH
          ? "Enter at least 3 characters"
          : "No users found"
      }
      options={availableOptions}
      value={selected}
      inputValue={inputValue}
      onInputChange={(_event, text, reason) => {
        setInputValue(text);

        if (reason === "input") {
          setRecipients([]);
          setSearch(text);
          setOpen(true);
        } else {
          setSearch("");
        }
      }}
      open={open && !disabled}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      forcePopupIcon={false}
      filterOptions={() => {
        if (searching) {
          return options.filter((option) => option.id !== undefined);
        }

        // Empty box: offer "Myself". With 1-2 letters, show the 3-character hint.
        if (
          mode === "transfer" &&
          term === "" &&
          selfId !== undefined &&
          value !== selfId
        ) {
          return options.filter((option) => option.id === selfId);
        }

        return [];
      }}
      isOptionEqualToValue={(option, selected) => option.id === selected.id}
      onChange={(_event, option) => {
        setSelectedOption(option);
        setSearch("");
        setOpen(false);
        onChange(option?.id, option?.label);
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          label={mode === "reserve" ? "Reserve for" : "Transfer to"}
          error={Boolean(error)}
          helperText={error}
        />
      )}
      slotProps={{
        paper: {
          sx: {
            "& .MuiAutocomplete-listbox": {
              py: 0.25,
              maxHeight: 240,
              overflowY: "auto",
            },
            "& .MuiAutocomplete-listbox .MuiAutocomplete-option": {
              minHeight: 30,
              py: 0.25,
              px: 1.75,
              fontSize: 14,
            },
          },
        },
      }}
      sx={{ mt: 1, mb: 2 }}
    />
  );
}

"use client";

import { Box, Paper, Tab, Tabs, useTheme } from "@mui/material";
import type { IbdPrintFilter } from "../../types/ibd";

type Props = {
  value: IbdPrintFilter;
  onChange: (value: IbdPrintFilter) => void;
  disabled?: boolean;
};

const TABS: { value: IbdPrintFilter; label: string }[] = [
  { value: "ALL", label: "ALL" },
  { value: "PRINTED", label: "PRINTED" },
  { value: "NOT_PRINTED", label: "NOT PRINTED" },
];

export default function IbdPrintFilterTabs({
  value,
  onChange,
  disabled = false,
}: Props) {
  const theme = useTheme();

  return (
    <Box sx={{ px: 2, mt: -1, pb: 2 }}>
      <Paper
        elevation={2}
        sx={{
          width: "fit-content",
          maxWidth: "100%",
          mx: "auto",
          borderRadius: 1,
          bgcolor: theme.palette.primary.main,
          overflow: "hidden",
        }}
      >
        <Tabs
          value={value}
          onChange={(_, next: IbdPrintFilter) => onChange(next)}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
          textColor="inherit"
          aria-label="Print status"
          sx={{
            minHeight: 48,
            px: 2,
            "& .MuiTab-root": {
              fontWeight: 700,
              fontSize: 14,
              color: "#000",
              opacity: 0.6,
              minHeight: 48,
              px: 3,
              textTransform: "uppercase",
              "&.Mui-selected": {
                opacity: 1,
              },
            },
            "& .MuiTabs-indicator": {
              bgcolor: "#000",
              height: 3,
            },
          }}
        >
          {TABS.map((tab) => (
            <Tab
              key={tab.value}
              label={tab.label}
              value={tab.value}
              disabled={disabled}
            />
          ))}
        </Tabs>
      </Paper>
    </Box>
  );
}

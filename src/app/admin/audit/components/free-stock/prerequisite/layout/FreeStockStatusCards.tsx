"use client";

import { Box, Paper, Typography } from "@mui/material";
import {
  Layers3,
  Box as BoxIcon,
  Bookmark,
  // LockKeyhole,
  UserRoundCheck,
  ListOrdered,
} from "lucide-react";

import type {
  FreeStockFilters,
  FreeStockStatusSummary,
  FreeStockSummaryItem,
} from "../../../../types/freeStock";

type Props = {
  status: FreeStockFilters["status"];
  summary: FreeStockStatusSummary | null;
  onChange: (status: FreeStockFilters["status"]) => void;
  mine: boolean;
  myReservations: FreeStockSummaryItem | null;
  onMineChange: (value: boolean) => void;
  distinctSoRequiredQty: string | null;
  onDistinctSoClick: () => void;
  distinctSoSelected?: boolean;
  admin: boolean;
};

const CARDS = [
  { key: "ALL", title: "Total Qty", Icon: Layers3 },
  { key: "OPEN", title: "Open", Icon: BoxIcon },
  { key: "RESERVED", title: "Reserved", Icon: Bookmark },
  // { key: "CLOSED", title: "Closed", Icon: LockKeyhole },
] as const;

export default function FreeStockStatusCards({
  status,
  summary,
  onChange,
  mine,
  myReservations,
  onMineChange,
  distinctSoRequiredQty,
  onDistinctSoClick,
  distinctSoSelected = false,
  admin,
}: Props) {
  const distinctSoCard = {
    key: "DISTINCT_SO" as const,
    title: admin ? "SO Required Qty" : "My SO Required Qty",
    Icon: ListOrdered,
  };

  const cards = [
    distinctSoCard,
    {
      key: "MINE" as const,
      title: "My Reservations",
      Icon: UserRoundCheck,
    },
    ...CARDS,
  ];

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "repeat(1, minmax(0, 1fr))",
          sm: "repeat(2, minmax(0, 1fr))",
          lg: "repeat(5, minmax(0, 1fr))",
        },
        gap: 1,
        mb: 1.2,
      }}
    >
      {cards.map((card) => {
        const isMine = card.key === "MINE";
        const isDistinctSo = card.key === "DISTINCT_SO";

        const isSelected = isDistinctSo
          ? distinctSoSelected
          : !distinctSoSelected &&
            (isMine ? mine : !mine && status === card.key);

        const metrics = isDistinctSo
          ? null
          : isMine
            ? myReservations
            : summary?.[card.key];

        const quantity = isDistinctSo
          ? (distinctSoRequiredQty ?? "-")
          : (metrics?.stockQty ?? "-");
        const availableQty = summary?.OPEN.stockQty ?? "-";

        const quantityLabel = isDistinctSo
          ? "Required Qty"
          : card.key === "OPEN"
            ? "Available Qty"
            : "Reserved Qty";

        const Icon = card.Icon;

        const handleClick = () => {
          if (isDistinctSo) {
            onDistinctSoClick();
          } else if (isMine) {
            onMineChange(true);
          } else {
            onChange(card.key);
          }
        };

        return (
          <Paper
            key={card.key}
            variant="outlined"
            role="button"
            tabIndex={0}
            aria-pressed={isSelected}
            aria-label={
              card.key === "ALL"
                ? `Total Qty: ${quantity}, Available Qty: ${availableQty}`
                : `${card.title}: ${quantityLabel} ${quantity}`
            }
            onClick={handleClick}
            onKeyDown={(event) => {
              if (
                event.target === event.currentTarget &&
                (event.key === "Enter" || event.key === " ")
              ) {
                event.preventDefault();
                handleClick();
              }
            }}
            sx={(theme) => ({
              px: 1.5,
              py: 0.8,
              minWidth: 0,
              borderRadius: 2,
              height: "100%",
              display: "flex",
              alignItems: "center",
              gap: 1,
              cursor: "pointer",

              // Same styling as Audit Planning cards
              bgcolor: "background.paper",

              borderColor: isSelected ? theme.palette.primary.main : undefined,

              boxShadow: isSelected
                ? `0 0 0 1px ${theme.palette.primary.main}`
                : "none",

              transition: "border-color 0.15s, box-shadow 0.15s",

              "&:hover": {
                borderColor: theme.palette.primary.main,
              },

              "&:focus-visible": {
                outline: `3px solid ${theme.palette.primary.main}`,
                outlineOffset: 2,
              },
            })}
          >
            {/* Keep the original title/value layout for each card. */}
            <Box
              sx={{
                minWidth: 0,
                flex: 1,
                display: "flex",
                alignItems: "center",
                gap: card.key === "ALL" ? 1.25 : 0,
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  sx={{
                    fontSize: 14,
                    fontWeight: 600,
                    color: "text.primary",
                    lineHeight: 1.2,
                    mb: 0.5,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {card.title}
                </Typography>

                <Typography
                  sx={{
                    fontSize: 22,
                    fontWeight: 800,
                    lineHeight: 1.1,
                    color: "text.primary",
                    fontVariantNumeric: "tabular-nums",
                    whiteSpace: "nowrap",
                  }}
                >
                  {quantity}
                </Typography>
              </Box>

              {card.key === "ALL" && (
                <Box
                  sx={{
                    minWidth: 0,
                    borderLeft: 1,
                    borderColor: "divider",
                    pl: 1.25,
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: "text.primary",
                      lineHeight: 1.2,
                      mb: 0.5,
                      whiteSpace: "nowrap",
                    }}
                  >
                    Available Qty
                  </Typography>

                  <Typography
                    sx={{
                      fontSize: 22,
                      fontWeight: 800,
                      lineHeight: 1.1,
                      color: "text.primary",
                      fontVariantNumeric: "tabular-nums",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {availableQty}
                  </Typography>
                </Box>
              )}
            </Box>

            {/* Right: yellow icon */}
            <Box
              sx={{
                width: 38,
                height: 40,
                flexShrink: 0,
                bgcolor: "primary.main",
                color: "primary.contrastText",
                borderRadius: 1,
                display: "grid",
                placeItems: "center",
              }}
            >
              <Icon size={18} strokeWidth={1.9} />
            </Box>
          </Paper>
        );
      })}
    </Box>
  );
}

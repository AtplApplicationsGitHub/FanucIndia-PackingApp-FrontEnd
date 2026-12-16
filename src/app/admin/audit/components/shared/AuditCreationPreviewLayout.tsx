import { Box } from "@mui/material";
import type { ReactNode } from "react";

type Props = {
  toolbar: ReactNode;
  children: ReactNode;
};

export default function AuditCreationPreviewLayout({ toolbar, children }: Props) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr)",
        width: "fit-content",
        maxWidth: "100%",
        mx: "auto",
      }}
    >
      {toolbar}
      {/* Let the toolbar set the width, even when the preview has long values. */}
      <Box sx={{ contain: "inline-size", minWidth: 0 }}>{children}</Box>
    </Box>
  );
}

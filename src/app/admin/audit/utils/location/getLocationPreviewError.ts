import type { LocationAuditPreview } from "../../types/locationAudit";

const MAX_LINES = 10;

export function getLocationPreviewError(p: LocationAuditPreview): string {
  const lines = [
    ...p.errors.map(
      (e) =>
        `Row ${e.rowNumber}${e.storageBin ? ` (${e.storageBin})` : ""}: ${e.errors.join(", ")}`,
    ),
    ...p.bins
      .filter((b) => b.masterBarcode === null)
      .map((b) => `${b.storageBin}: ${b.issues.join(", ")}`),
  ];
  if (lines.length === 0) return "The Excel file could not be validated.";
  const shown = lines.slice(0, MAX_LINES);
  if (lines.length > MAX_LINES)
    shown.push(`...and ${lines.length - MAX_LINES} more`);
  return shown.join("\n");
}

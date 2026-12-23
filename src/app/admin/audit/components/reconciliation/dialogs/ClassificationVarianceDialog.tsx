"use client";

import AuditTableDialog from "../../shared/AuditTableDialog";
import type { ReconClassificationSummary } from "../../../types/reconciliation";

type Props = {
  open: boolean;
  classifications: ReconClassificationSummary[];
  onClose: () => void;
};

export default function ClassificationVarianceDialog({
  open,
  classifications,
  onClose,
}: Props) {
  return (
    <AuditTableDialog
      open={open}
      title="CLASSIFICATION WISE VARIANCE"
      width={1000}
      columns={[
        { label: "Classification" },
        { label: "Expected" },
        { label: "Found" },
        { label: "Missing" },
        { label: "Pending" },
        { label: "Open" },
        { label: "Resolved" },
      ]}
      rows={classifications.map((item) => [
        item.classification?.trim() || "Empty",
        item.expected,
        item.found,
        item.missing ?? "—",
        item.pending,
        item.openVariances,
        item.resolvedVariances,
      ])}
      emptyText="No classifications found."
      onClose={onClose}
    />
  );
}

"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  alpha,
  Alert,
  Autocomplete,
  Box,
  Chip,
  CircularProgress,
  Paper,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { Users } from "lucide-react";

import CommonButton from "@/common/components/CommonButton";
import AuditCreationPreviewLayout from "../shared/AuditCreationPreviewLayout";
import ExcelUploadButton from "../shared/ExcelUploadButton";
import BomAssignPreview from "../bom/BomAssignPreview";
import OperatorListDialog from "../bom/OperatorListDialog";
import { useLocationSearch } from "../../hooks/location-audit/useLocationSearch";
import { useAuditOperators } from "../../hooks/shared/useAuditOperators";
import { useCreateLocationAudit } from "../../hooks/location-audit/useCreateLocationAudit";
import { usePreviewLocationAudit } from "../../hooks/location-audit/usePreviewLocationAudit";
import { planningRoute } from "../../utils/auditRoutes";
import { getLocationPreviewError } from "../../utils/location-audit/getLocationPreviewError";
import type { AuditOperator, AuditRow } from "../../types/audit";
import type { LocationAuditPreview } from "../../types/locationAudit";

type OperatorOption = AuditOperator & { accessLocationAudit: boolean };

const MAX_LEN = 255;

const showError = (message: string) =>
  window.dispatchEvent(
    new CustomEvent("show-global-message", {
      detail: { message, severity: "error" },
    }),
  );

const UPLOAD_HINT =
  "Upload a .xlsx file with SO No, Bin Location and YD Number columns. The selected operator is assigned to all locations.";

export default function CreateLocationAuditForm() {
  const router = useRouter();

  const { createLocationAudit, loading: creating } = useCreateLocationAudit();
  const { previewLocationAudit, loading } = usePreviewLocationAudit();

  const [auditName, setAuditName] = useState("");
  const [plantCode, setPlantCode] = useState("");
  const [operator, setOperator] = useState<OperatorOption | null>(null);
  const plants = useLocationSearch<string>("plants");
  const users = useLocationSearch<OperatorOption>("operators");
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const [parsed, setParsed] = useState<LocationAuditPreview | null>(null);
  const [operatorsOpen, setOperatorsOpen] = useState(false);
  const { operators: operatorList, loading: operatorsLoading } =
    useAuditOperators(operatorsOpen, "location");

  const parseToken = useRef(0);

  const reportError = (message: string) => {
    setError(message);
    showError(message);
  };

  const previewRows = useMemo<AuditRow[]>(
    () =>
      (parsed?.bins ?? []).flatMap((bin) =>
        bin.expectedOrders.map((order) => ({
          storage: bin.storageBin,
          materialCode: order.soNo,
          quantity: 0,
          excelRow: order.rowNumber,
          ydNumber: order.ydNumber,
        })),
      ),
    [parsed],
  );
  const locationCount = parsed?.bins.length ?? 0;

  const cleanName = auditName.replace(/\s+/g, " ").trim();
  const cleanPlant = plantCode.trim();

  const nameError = !cleanName
    ? "Audit name is required"
    : cleanName.length > MAX_LEN
      ? `Audit name must be at most ${MAX_LEN} characters`
      : "";
  const plantError = !cleanPlant ? "Select a Plant Code" : "";
  const operatorError = !operator?.accessLocationAudit ? "Select an Operator" : "";

  const busy = creating || loading;
  const locked = !!parsed;

  const goBack = () => {
    parseToken.current += 1;
    setError("");
    setParsed(null);
  };

  const handleFileChange = (selected: File | null) => {
    if (parsed || creating || loading) return;
    parseToken.current += 1;
    setError("");
    setFile(selected);
    setParsed(null);
  };

  const handlePreview = async () => {
    setTouched(true);
    setError("");
    if (busy) return;
    if (nameError) return reportError(nameError);
    if (plantError) return reportError(plantError);
    if (operatorError) return reportError(operatorError);
    if (!file) return reportError("Please upload the Excel file.");
    const token = ++parseToken.current;
    try {
      const preview = await previewLocationAudit(file, cleanPlant);
      if (token !== parseToken.current) return;

      // row errors / bins missing in Location Master -> show them, no preview
      if (!preview.canAssign)
        return reportError(getLocationPreviewError(preview));

      setParsed(preview);
    } catch (err) {
      if (token !== parseToken.current) return;
      reportError(
        err instanceof Error ? err.message : "Unable to read the Excel file.",
      );
    }
  };

  const confirmAudit = async () => {
    setTouched(true);
    setError("");
    if (
      !parsed ||
      !file ||
      nameError ||
      plantError ||
      !operator?.accessLocationAudit ||
      busy
    )
      return;

    try {
      await createLocationAudit({
        file,
        auditName: cleanName,
        plantCode: cleanPlant,
        binOperators: parsed.bins.map(({ storageBin }) => ({
          storageBin,
          operatorId: operator.id,
        })),
      });
      router.replace(planningRoute("location"));
    } catch (err) {
      goBack();
      reportError(
        err instanceof Error ? err.message : "Failed to create Location audit.",
      );
    }
  };

  return (
    <Box sx={{ width: "100%" }}>
      <Box sx={{ px: 2, pt: 0, pb: 2, mt: -1 }}>
        <AuditCreationPreviewLayout
          toolbar={
            <Paper
              elevation={0}
              sx={(t) => ({
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 1,
                px: 2,
                py: 1,
                borderRadius: 2,
                border: `1px solid ${t.palette.divider}`,
                boxShadow: "0 1px 2px rgba(16, 24, 40, 0.05)",
                bgcolor: "background.paper",
              })}
            >
              {parsed && (
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Typography
                    component="h2"
                    sx={{
                      fontWeight: 700,
                      fontSize: 18,
                      letterSpacing: 0.5,
                      color: "error.main",
                      textAlign: "center",
                      lineHeight: 1.3,
                    }}
                  >
                    AUDIT PREVIEW
                  </Typography>
                  <Chip
                    size="small"
                    label={`${locationCount} ${locationCount === 1 ? "location" : "locations"}`}
                    sx={(t) => ({
                      fontWeight: 600,
                      bgcolor: alpha(t.palette.primary.main, 0.3),
                    })}
                  />
                </Box>
              )}

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 1.5,
                }}
              >
                {/* AUDIT NAME */}
                <TextField
                  size="small"
                  label="Audit name"
                  name="auditName"
                  required
                  autoComplete="off"
                  value={auditName}
                  disabled={busy}
                  error={touched && !!nameError}
                  onChange={(e) => {
                    if (locked || busy) return;
                    setAuditName(e.target.value.slice(0, MAX_LEN));
                  }}
                  slotProps={{ input: { readOnly: locked } }}
                  sx={{
                    width: { xs: "100%", sm: 300 },
                    "& .MuiFormLabel-asterisk": { color: "error.main" },
                  }}
                />

                <Autocomplete
                  {...plants}
                  size="small"
                  value={plantCode || null}
                  onChange={(_, code) => setPlantCode(code ?? "")}
                  disabled={busy}
                  readOnly={locked}
                  sx={{
                    width: { xs: "100%", sm: 180 },
                    "& .MuiFormLabel-asterisk": { color: "error.main" },
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Plant Code"
                      required
                      error={touched && !!plantError}
                    />
                  )}
                />

                <Autocomplete
                  {...users}
                  size="small"
                  value={operator}
                  onChange={(_, user) => setOperator(user)}
                  getOptionLabel={(user) => user.name}
                  getOptionKey={(user) => user.id}
                  getOptionDisabled={(user) => !user.accessLocationAudit}
                  isOptionEqualToValue={(a, b) => a.id === b.id}
                  disabled={busy}
                  sx={{
                    width: { xs: "100%", sm: 240 },
                    "& .MuiFormLabel-asterisk": { color: "error.main" },
                  }}
                  renderOption={({ key, ...props }, user) => (
                    <li key={key} {...props}>
                      <Box sx={{ overflowWrap: "anywhere" }}>
                        {user.name}
                        <Typography variant="body2" color="text.secondary">
                          {user.email}
                        </Typography>
                        {!user.accessLocationAudit && (
                          <Typography variant="caption">
                            No Location Audit access
                          </Typography>
                        )}
                      </Box>
                    </li>
                  )}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Operator"
                      placeholder="Assign all bins"
                      required
                      error={touched && !!operatorError}
                    />
                  )}
                />

                {/* EXCEL UPLOAD */}
                <Box sx={{ minWidth: 0, display: "flex", alignItems: "center" }}>
                  <ExcelUploadButton
                    file={file}
                    onChange={handleFileChange}
                    onError={reportError}
                    disabled={busy}
                    readOnly={locked}
                    uploadTooltip={UPLOAD_HINT}
                    hint="Required: .xlsx file with SO No, Bin Location, YD Number and Operator ID (optional)"
                  />
                </Box>

                {!parsed && (
                  <CommonButton
                    onClick={handlePreview}
                    disabled={
                      !file ||
                      !!nameError ||
                      !!plantError ||
                      !!operatorError ||
                      busy
                    }
                  >
                    {loading ? (
                      <CircularProgress size={20} color="inherit" />
                    ) : (
                      "UPLOAD"
                    )}
                  </CommonButton>
                )}

                <CommonButton onClick={goBack} disabled={!parsed || creating}>
                  BACK
                </CommonButton>

                <Tooltip
                  arrow
                  title={
                    parsed && operatorError ? "Select an Operator to release the audit" : ""
                  }
                >
                  <span>
                    <CommonButton
                      onClick={confirmAudit}
                      disabled={!parsed || busy || !!operatorError}
                    >
                      {creating ? (
                        <CircularProgress size={20} color="inherit" />
                      ) : (
                        "RELEASE AUDIT"
                      )}
                    </CommonButton>
                  </span>
                </Tooltip>

                <Tooltip arrow title="Operator list (User IDs)">
                  <span>
                    <CommonButton
                      aria-label="Operator list"
                      onClick={() => setOperatorsOpen(true)}
                      sx={{ minWidth: 40, px: 1 }}
                    >
                      <Users size={18} />
                    </CommonButton>
                  </span>
                </Tooltip>
              </Box>

              {parsed && (
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    gap: 1,
                    flexWrap: "wrap",
                    width: "100%",
                  }}
                >
                  {[
                    ["Excel rows", parsed.uploadedRows],
                    ["Bins", locationCount],
                    ["Expected SOs", parsed.expectedOrderCount],
                  ].map(([label, count]) => (
                    <Chip
                      key={label}
                      size="small"
                      label={`${label}: ${count}`}
                      sx={(t) => ({
                        fontWeight: 600,
                        bgcolor: alpha(t.palette.primary.main, 0.2),
                      })}
                    />
                  ))}
                </Box>
              )}
            </Paper>
          }
        >
          {error && (
            <Alert
              severity="error"
              sx={{ mt: 1.5, whiteSpace: "pre-line" }}
              onClose={() => setError("")}
            >
              {error}
            </Alert>
          )}

          {loading && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 1.5 }}>
              <CircularProgress size={18} />
              <Typography variant="body2" color="text.secondary">
                Checking bins against Location Master and operators...
              </Typography>
            </Box>
          )}

          <Box sx={{ mt: 1.5 }}>
            <BomAssignPreview
              key={parsed ? "parsed" : "empty"}
              rows={previewRows}
              disabled={!parsed}
              showOperatorColumn={false}
              detailTitle="EXPECTED SOs"
              detailColumns={[{ label: "SO No" }, { label: "YD Number" }]}
              detailRow={(r) => [r.materialCode, r.ydNumber ?? "-"]}
              detailEmptyText="No expected SOs found."
            />
          </Box>
        </AuditCreationPreviewLayout>

        <OperatorListDialog
          open={operatorsOpen}
          operators={operatorList}
          loading={operatorsLoading}
          onClose={() => setOperatorsOpen(false)}
        />
      </Box>
    </Box>
  );
}

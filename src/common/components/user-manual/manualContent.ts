export type ManualRole = "ADMIN" | "SALES";
export type ManualFigure = {
  title: string;
  columns?: string[];
  rows?: string[][];
  flow?: string[];
  action?: string;
  caption: string;
};
export type ManualSection = {
  id: string;
  title: string;
  steps: string[];
  figure?: ManualFigure;
  note?: string;
};
export type ManualTopic = {
  id: string;
  group: string;
  title: string;
  description: string;
  path: string;
  href: string;
  prerequisites: string[];
  sections: ManualSection[];
  related?: string[];
};

const planning = "/admin/audit/planning";
const auditPath = "AUDIT → AUDIT PLANNING";
const auditReview: ManualSection = {
  id: "review",
  title: "Review and close the audit",
  steps: [
    "After the operator submits the scan results, open the matching audit from Audit Planning.",
    "Review the expected and scanned counts, accuracy and discrepancies. Filter the records to focus on items requiring review.",
    "Use Review on an individual discrepancy, or select multiple discrepancies and choose Review from Actions. Enter the decision, SAP follow-up (as applicable) and remarks, then save.",
    "When all discrepancies have been resolved, choose Close Audit under Actions and confirm. Use Download Report to save the audit report.",
  ],
  figure: {
    title: "Reconciliation",
    columns: ["Expected", "Scanned", "Missing", "Mismatch"],
    rows: [["10", "9", "1", "0"]],
    action: "Actions → Review / Download Report / Close Audit",
    caption: "Illustrative summary. The review compares the planned records with the uploaded results.",
  },
};
const lifecycle: ManualTopic = {
  id: "planning",
  group: "Audit workflows",
  title: "Audit planning & reconciliation",
  description: "Follow an audit from creation to review and closure. This workflow is common to all four audit types.",
  path: auditPath,
  href: planning,
  prerequisites: ["Operators must have access to the relevant audit module.", "Prepare the Excel file for the audit type before creating an audit."],
  sections: [
    {
      id: "planning-list",
      title: "Choose an audit and track its progress",
      steps: [
        "Open AUDIT, then AUDIT PLANNING. Select the card for Cycle Count, BOM / 4th Axis Audit, Location Audit or Free Stock.",
        "Select CREATE on the required audit card to open its creation form. Complete the required information, upload the Excel and release the audit.",
        "Use the search, date and status filters in the planning list to find an audit. Select its Audit ID to open the detail and reconciliation page.",
        "The operator downloads the assigned audit in the mobile app, scans the items and uploads the results. Track the status from the planning list.",
      ],
      figure: {
        title: "Audit status journey",
        flow: ["Assigned", "In progress", "Reconciliation pending", "Closed"],
        caption: "Assigned: ready for the operator. In progress: audit underway. Reconciliation pending: ready for review. Closed: review completed.",
      },
    },
    {
      id: "reconciliation",
      title: "Understand the reconciliation screen",
      steps: [
        "Open the Audit ID. Check the audit details, status, operator and reconciliation summary.",
        "Use the location-wise variance for location-based audits, or classification-wise variance for the Free Stock RFID audit, to understand where discrepancies occurred.",
        "Use the category, search and status filters to find relevant records. Review is available after the audit results are ready for reconciliation.",
        "For an assigned audit, use the available options on the planning list to manage the assignment or delete an audit that is no longer needed.",
      ],
      figure: {
        title: "Reconciliation categories",
        columns: ["Category", "Meaning"],
        rows: [["Valid / Matched", "Expected item found correctly"], ["Mismatch", "Scanned result differs from expected"], ["Missing", "Expected item was not found"], ["Unexpected", "Item not expected in the audit"]],
        caption: "Category names depend on the audit type. Free Stock RFID uses Matched, Missing and Mismatch.",
      },
    },
    auditReview,
  ],
  related: ["cycle", "bom", "location", "rfid-audit"],
};
const bom: ManualTopic = {
  id: "bom", group: "Audit workflows", title: "BOM / 4th Axis Audit",
  description: "Verify the expected material quantities against the physical stock in each storage bin.",
  path: auditPath + " → BOM / 4th Axis Audit",
  href: planning + "?tab=bom",
  prerequisites: ["A BOM Excel (.xlsx) containing storage bins, material codes and expected quantities.", "Material barcode mappings must be maintained for scanning, and operators must have BOM audit access."],
  sections: [
    {
      id: "create", title: "Create the audit",
      steps: [
        "Select CREATE on the BOM / 4th Axis Audit card. Enter the Audit name.",
        "Choose the Excel file and click UPLOAD. Include StorageBin, Material and Qty; Operator, Cert. No. (YD) and Batch can be included when available.",
        "Check the AUDIT PREVIEW. Expand the storage bins to review their materials and quantities. Assign an operator to every bin using the operator selector.",
        "Click RELEASE AUDIT. The operator receives the assigned locations in the mobile app.",
      ],
      figure: { title: "Sample BOM Excel", columns: ["StorageBin", "Material", "Qty"], rows: [["BIN-01", "A1", "3"], ["BIN-01", "B1", "2"], ["BIN-02", "C1", "1"]], action: "UPLOAD → Assign operators → RELEASE AUDIT", caption: "The preview groups materials by storage bin. Use the actual BOM file format." },
    },
    { id: "scan", title: "Track the scan and review the stock", steps: ["The operator downloads the audit and completes the scanning location by location. The expected quantity is taken from the uploaded Excel. Separate audits are assigned to each selected operator.", "Open the audit from the planning list and compare expected versus scanned quantities using the location and category filters.", "Valid records match the expected stock. Review Mismatch, Missing and Unexpected records as required."], figure: { title: "Example material comparison", columns: ["Bin", "Material", "Expected", "Scanned"], rows: [["BIN-01", "A1", "3", "3"], ["BIN-01", "B1", "2", "1"]], caption: "A1 matches the planned quantity; B1 requires review." } },
    auditReview,
  ],
  related: ["planning", "cycle"],
};
const cycle: ManualTopic = {
  id: "cycle", group: "Audit workflows", title: "Cycle Count",
  description: "Check physical stock in storage bins associated with qualifying sales orders for the selected issue date range.",
  path: auditPath + " → Cycle Count",
  href: planning + "?tab=cycle_count",
  prerequisites: ["Excel in the BOM audit format with StorageBin, Material and Qty; Operator ID is optional.", "Relevant sales order issue data must be available for the chosen date range."],
  sections: [
    { id: "create", title: "Create the cycle count audit", steps: ["Select CREATE on the Cycle Count card and enter the Audit name.", "Select FROM and TO using the Issue Updated Date range (up to one month). Choose the Excel and click UPLOAD.", "The system finds sales orders with more than one storage bin in the selected range, and includes only their bins that are also in the Excel. Expected material quantities come from the Excel.", "Review the selection counts and AUDIT PREVIEW. Assign operators to the included bins and click RELEASE AUDIT. The system creates an audit for each operator’s assigned locations."], figure: { title: "How locations are selected", columns: ["Bin in Excel", "Qualifying SO bin", "Included"], rows: [["BIN-01", "Yes", "Yes"], ["BIN-02", "Yes", "Yes"], ["BIN-03", "No", "No"]], caption: "Only matching bins are included in the audit. Example assumes the sales orders qualify for the selected dates." } },
    { id: "scan", title: "Track the count", steps: ["The operator downloads the audit and scans each assigned storage bin.", "Open its Audit ID to check the location-wise variance and compare expected and scanned material quantities.", "Use the discrepancy filters to identify stock requiring review."], figure: { title: "Location-wise count", columns: ["Bin", "Expected", "Scanned"], rows: [["BIN-01", "5", "5"], ["BIN-02", "4", "3"]], caption: "Example: BIN-02 has a difference that needs reconciliation." } },
    auditReview,
  ], related: ["planning", "bom"],
};
const location: ManualTopic = {
  id: "location", group: "Audit workflows", title: "Location Audit",
  description: "Verify that the expected sales-order items are physically present in their assigned rack or storage bin.",
  path: auditPath + " → Location Audit",
  href: planning + "?tab=location",
  prerequisites: ["Maintain the plant, rack number and Master Barcode in Location Master.", "Prepare an Excel containing SO No, Bin Location and YD Number. An operator with Location Audit access is required."],
  sections: [
    { id: "create", title: "Create the location audit", steps: ["Select CREATE on the Location Audit card and enter the Audit name.", "Select the Plant Code and Operator. The selected operator is assigned to all locations in this audit.", "Choose the Excel file and click UPLOAD. Review the locations and order counts in the preview; the bins are checked against Location Master for the selected plant.", "Click RELEASE AUDIT to assign the audit to the operator."], figure: { title: "Sample Location Audit Excel", columns: ["SO No", "Bin Location", "YD Number"], rows: [["100001", "RACK-01", "YD001"], ["100002", "RACK-01", "YD002"], ["100003", "RACK-02", "YD003"]], action: "Select plant & operator → UPLOAD → RELEASE AUDIT", caption: "The rack numbers must correspond to the selected plant in Location Master." } },
    { id: "scan", title: "Verify scanned rack contents", steps: ["The operator downloads the assigned audit, selects the rack or identifies it using its Master Barcode, then scans the items.", "Open the audit when the results are uploaded. Use the location filter and variance summary to compare expected and actual records in each rack.", "Review missing, unexpected or mismatched items before closing the audit."], figure: { title: "Example rack comparison", columns: ["Rack", "Expected YD", "Result"], rows: [["RACK-01", "YD001", "Valid"], ["RACK-01", "YD002", "Missing"], ["RACK-02", "YD003", "Valid"]], caption: "The example shows an expected item not found in its rack." } },
    auditReview,
  ], related: ["planning"],
};
const rfidAudit: ManualTopic = {
  id: "rfid-audit", group: "Audit workflows", title: "Free Stock (RFID Audit)",
  description: "Verify individually identifiable RFID-tagged items catalogue-wise. This is separate from Free Stock reservations.",
  path: auditPath + " → Free Stock",
  href: planning + "?tab=free_stock",
  prerequisites: ["Create and attach RFID labels using RFID TAG PRINT. Each physical item has its own Tag ID.", "The Cat.No must exist in the material barcode master as an ERP Code or Mapping Barcode and have active RFID tag records.", "Prepare an Excel with the Cat.No values to audit."],
  sections: [
    { id: "create", title: "Create a catalogue-wise audit", steps: ["Select CREATE on the Free Stock audit card. Enter the Audit name and select the Operator.", "Choose the Excel and click UPLOAD. If the file has multiple columns, select the Cat.No Column in the mapping dialog and click UPLOAD.", "Review the catalogue-wise expected tag counts. Each catalogue number includes all its active unique Tag IDs; you do not need to provide Tag IDs in the Excel.", "Click RELEASE AUDIT. The operator can download the expected catalogue and tag list on the mobile device."], figure: { title: "Excel to audit preview", columns: ["Cat.No in Excel", "Active RFID records", "Expected tags"], rows: [["A1", "3 unique Tag IDs", "3"], ["B1", "2 unique Tag IDs", "2"], ["Total", "", "5"]], caption: "Two catalogue numbers become five individually identifiable audit items." } },
    { id: "scan", title: "Track catalogue-wise scanning", steps: ["The operator downloads the audit, searches or selects a catalogue, then starts RFID scanning.", "Pending means an expected tag has not yet been scanned. Matched means the expected tag was found. Mismatch indicates a scanned tag that is not expected for that catalogue.", "The operator completes the catalogues and uploads the audit. In the web reconciliation, check matched, missing and mismatch counts and use the classification filter."], figure: { title: "Example scan summary for A1", columns: ["Expected", "Matched", "Pending", "Mismatch"], rows: [["3", "2", "1", "0"]], caption: "An expected tag still not found when submitted is reported as missing in reconciliation." } },
    { id: "delete-missing", title: "Remove missing RFID tags", steps: ["Open the reconciliation page after the operator submits the audit. Check the Missing records.", "Click Delete Tags beside the Status filter and confirm the deletion in the confirmation dialog.", "The system removes the audit's missing Tag IDs from the active RFID Tag Print records. The previous audit remains available for review, and those deleted Tag IDs will not be included in future audits."], figure: { title: "Missing tag cleanup", columns: ["Cat.No", "Tag (illustrative)", "Result", "RFID record"], rows: [["A1", "…001", "Matched", "Retained"], ["A1", "…002", "Matched", "Retained"], ["A1", "…003", "Missing", "Removed"]], action: "Delete Tags → Confirm", caption: "All missing tags in this audit are targeted; matched tags and audit history are retained." } },
    auditReview,
  ], related: ["rfid-print", "planning"],
};
const ibd: ManualTopic = {
  id: "ibd", group: "Label printing", title: "IBD Information Printing",
  description: "Upload the inbound delivery Excel and print labels for an entire file or selected rows.",
  path: "AUDIT → IBD PRINT",
  href: "/admin/audit/ibd",
  prerequisites: ["Use the approved .xlsx IBD format with the configured header names in row 1.", "A configured, reachable label printer with the IBD label format must be available."],
  sections: [
    { id: "upload", title: "Upload and find the invoice", steps: ["Open IBD PRINT under AUDIT. Choose the inbound delivery Excel using the upload button.", "The main table shows the file name, invoice number, row count, uploaded by/at and printed by/at.", "Search by file or invoice number and use the date filter. Click the Invoice Number hyperlink (or View in Actions) to open the file details."], figure: { title: "Main page", columns: ["File name", "Invoice No.", "Rows", "Printed at"], rows: [["IBD.xlsx", "INV-001", "5", "—"]], action: "ALL | PRINTED | NOT PRINTED", caption: "The invoice number is a link to the detailed Excel records." }, note: "Default required headers: Model, Customer name, Customer Machine Model, IMPD, Vendor OA No, Inv., Inv date, Case no, SAP SO No, Weight. Optional: Inbound De, Material N, FIL PO Date, Refill. Follow your configured IBD template." },
    { id: "print", title: "Print a full file or selected labels", steps: ["To print the file from the main page, open its Actions menu and choose Print.", "To print individual labels instead, open the invoice details. Select one or more rows using the checkboxes and click PRINT.", "Select the printer in the PRINT dialog and confirm PRINT. Wait for the print result; the print history records successful jobs."], figure: { title: "Detailed page", columns: ["Select", "SAP SO No", "Case no", "Customer name"], rows: [["✓", "100001", "12", "Customer A"], ["", "100002", "13", "Customer B"], ["✓", "100003", "14", "Customer C"]], action: "PRINT (2) → Select printer → PRINT", caption: "Select only the rows for which labels are required." } },
    { id: "filters", title: "View print status and history", steps: ["ALL displays every record, PRINTED displays successfully printed records, and NOT PRINTED displays records awaiting successful printing.", "On the main page, PRINTED identifies a file that was successfully printed as a whole or whose individual rows have all been successfully printed. On the detailed page, the tabs reflect each row's print status.", "Open Logs from the file Actions menu or the print history icon on the detail row to see print history."], figure: { title: "Illustrative print status", columns: ["Invoice", "Rows printed", "Main page tab"], rows: [["INV-001", "5 of 5", "Printed"], ["INV-002", "2 of 5", "Not Printed"]], caption: "A successful print of the complete file also marks it printed." } },
  ], related: ["rfid-print"],
};
const rfidPrint: ManualTopic = {
  id: "rfid-print", group: "Label printing", title: "RFID Tag Printing",
  description: "Create unique RFID labels, print them, and maintain the RFID records used by Free Stock RFID audits.",
  path: "AUDIT → RFID TAG PRINT", href: "/admin/audit/rfid-print",
  prerequisites: ["The RFID label printer and label format must be configured.", "Know the Tag Number (catalogue number) for each physical item to be tagged."],
  sections: [
    { id: "manual", title: "Add an individual RFID tag", steps: ["Open RFID TAG PRINT and click ADD.", "Enter the Display Text if required and the mandatory Tag Number. Check the label preview.", "Click SAVE to create a tag without printing, or SAVE AND PRINT to create it and choose a printer.", "Every new entry receives a unique Tag ID, even when the Tag Number is the same."], figure: { title: "RFID tag records", columns: ["Tag Name", "Tag Number", "Tag ID (shortened)"], rows: [["Stock", "A1", "…001"], ["Stock", "A1", "…002"], ["Stock", "B1", "…003"]], caption: "The Tag Number represents the catalogue; the unique Tag ID identifies the physical item." } },
    { id: "bulk", title: "Import multiple tags from Excel", steps: ["Prepare an Excel with two columns: display text and tag number, with a row for each physical item.", "Click UPLOAD EXCEL and select the file. In MAP EXCEL COLUMNS select Display Text and RFID Tag Number from the Excel columns.", "Verify the label preview. Click IMPORT to save the entries, or IMPORT AND PRINT to also select the printer and print the labels."], figure: { title: "Sample RFID Excel", columns: ["Text", "Tag"], rows: [["Stock", "A1"], ["Stock", "A1"], ["Stock", "B1"]], action: "Map columns → IMPORT / IMPORT AND PRINT", caption: "Repeated numbers intentionally create separate RFID records." } },
    { id: "manage", title: "Search, print and delete tags", steps: ["Use Search and the FROM / TO filters to locate RFID records.", "To print a single tag, choose Print from its Actions menu. For multiple tags, select the rows and click PRINT; select the printer and confirm.", "Use Logs in the Actions menu to view the print history.", "Choose Delete from a row's Actions menu to remove one tag, or select one or more rows and click DELETE. Confirm the deletion."], figure: { title: "RFID tag list", columns: ["Select", "Tag Number", "Tag ID (shortened)"], rows: [["✓", "A1", "…001"], ["", "A1", "…002"], ["✓", "B1", "…003"]], action: "PRINT | DELETE", caption: "Selection is by individual tag record, not by catalogue number." } },
  ], related: ["rfid-audit", "ibd"],
};

export function getManualTopics(role: ManualRole): ManualTopic[] {
  const admin = role === "ADMIN";
  const freeStock: ManualTopic = {
    id: "stock", group: "Stock management", title: "Free Stock Management",
    description: "View available SAP stock, reserve material against sales orders, and manage existing reservations.",
    path: "FREE STOCK",
    href: admin ? "/admin/dashboard?view=free_stock" : "/sales/dashboard?view=free_stock",
    prerequisites: ["The latest SAP stock list must have been uploaded by an Admin.", "Keep material codes, required quantities and sales order numbers ready."],
    sections: [
      ...(admin ? [{
        id: "upload-stock", title: "Upload SAP stock (Admin)",
        steps: ["Open FREE STOCK from the main navigation. In the actions menu choose UPLOAD STOCK and select the complete current SAP stock Excel.", "The file uses the configured SAP headers, including StorageBin, Material, Batch and Stock. Check the upload preview and review the displayed row information.", "Confirm the upload. Review the updated stock totals and use UPLOAD HISTORY to see previous imports."],
        figure: { title: "Example SAP stock rows", columns: ["StorageBin", "Material", "Batch", "Stock"], rows: [["BIN-01", "A1", "B001", "10"], ["BIN-02", "A1", "B002", "6"]], action: "UPLOAD STOCK → Preview → Confirm", caption: "Import the complete stock report using the configured SAP format." },
      }] : []),
      { id: "view", title: "Understand stock and reservation views", steps: [
        "Open FREE STOCK. Use Total Qty to see the stock overview, Open for available stock and Reserved for existing reservations.",
        admin ? "My Reservations shows your own reservations. SO Required Qty groups reservations by sales order; select an SO to view its details." : "My Reservations shows your own reservations. My SO Required Qty groups your reservations by sales order; open an SO to see the reserved materials.",
        "Use Search to locate materials or batches and the available filters to narrow the list. In reservation views use Zone and Reserved Days where available. Select the View details icon to inspect the stock or reservation.",
        "Choose EXPORT EXCEL from the actions menu to download the current stock or reservation view.",
      ], figure: { title: "Stock view example", columns: ["Material", "Batch", "Stock", "Status"], rows: [["A1", "B001", "10", "Open"], ["A1", "B002", "6", "Reserved"]], caption: "The cards switch the records shown in the table." } },
      { id: "reserve", title: "Reserve selected stock manually", steps: [
        "Select the Open card and search for the required material. Select the desired material and batch rows.",
        "Choose RESERVE SELECTED from the actions menu. In the dialog enter Requested Qty and SO Number for each selected row.",
        admin ? "Choose the intended reservation owner when applicable. Click Preview, review the proposed reservation, then click Confirm Reservation." : "Click Preview, review the proposed reservation, then click Confirm Reservation to reserve the material for yourself.",
        "View the newly reserved records under the reservation or SO Required Qty view. The selected batch is used for manual reservation.",
      ], figure: { title: "Reserve Selected Stock", columns: ["Material", "Batch", "Unreserved Qty", "Requested Qty", "SO Number"], rows: [["A1", "B001", "10", "3", "100001"]], action: "RESERVE SELECTED → Review → Confirm", caption: "Choose stock rows first, then enter the quantity and sales order." } },
      { id: "bulk", title: "Import reservations using Excel", steps: [
        admin ? "Choose DOWNLOAD RESERVATION TEMPLATE from the actions menu." : "Choose DOWNLOAD TEMPLATE from the actions menu.",
        "Fill Material, Qty and SO Number for each requested material, and save the Excel.",
        "Choose IMPORT RESERVATIONS, select the file and preview the proposed allocation. Review the quantities, batches and sales orders before confirming.",
        "Confirm the reservation and check the reservation list or SO quantity view.",
      ], figure: { title: "Reservation template", columns: ["Material", "Qty", "SO Number"], rows: [["A1", "3", "100001"], ["B1", "2", "100002"]], action: "IMPORT RESERVATIONS → Preview → Confirm", caption: "The application proposes stock allocation for the requested materials." } },
      ...(admin ? [{
        id: "transfer", title: "Transfer reservations (Admin)", steps: ["Open the Reserved view and select the active reservations to transfer.", "Choose TRANSFER RESERVATIONS from the actions menu and select the receiving Admin or Sales user.", "Review the selected reservations and confirm the transfer. The reservation remains active under the new owner."],
        figure: { title: "Transfer example", columns: ["Material", "SO Number", "Current owner", "New owner"], rows: [["A1", "100001", "Sales A", "Sales B"]], action: "TRANSFER RESERVATIONS → Confirm", caption: "The selected reservations are transferred in full; stock is not released." },
      }] : []),
      { id: "release", title: "Release reserved stock", steps: [
        admin ? "Open Reserved or My Reservations and select the active reservation rows you want to release." : "Open your reserved records and select the reservations you want to release.",
        "Choose RELEASE RESERVED in the actions menu, or use the Release reservation icon on a single eligible row. Review the selected records in the dialog and confirm.",
        "The released stock becomes available for reservation again. Review the Open and SO quantity views to confirm the updated records.",
      ], figure: { title: "Reservation lifecycle", flow: ["Open stock", "Reserve against SO", "Reserved", "Release to Open"], caption: "Release removes the active reservation so stock can be reserved again." } },
    ],
  };
  return admin ? [lifecycle, cycle, bom, location, rfidAudit, ibd, rfidPrint, freeStock] : [freeStock];
}

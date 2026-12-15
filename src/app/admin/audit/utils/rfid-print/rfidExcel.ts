import type { RfidExcelData } from "../../types/rfidPrint";

export async function parseRfidExcel(file: File): Promise<RfidExcelData> {
  const ExcelJS = (await import("exceljs")).default;

  const workbook = new ExcelJS.Workbook();

  await workbook.xlsx.load(await file.arrayBuffer());

  const worksheet = workbook.worksheets[0];

  if (!worksheet) {
    throw new Error("Unable to read the Excel worksheet.");
  }

  const headerRow = worksheet.getRow(1);

  const columns = [1, 2].map((index) => ({
    index,
    label: headerRow.getCell(index).text || `Column ${index}`,
  }));

  const rows: string[][] = [];

  worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
    if (rowNumber === 1) return;

    rows.push([row.getCell(1).text, row.getCell(2).text]);
  });

  return {
    file,
    fileName: file.name,
    columns,
    rows,
  };
}

const xlsx = require('xlsx');

/**
 * Parses an Excel file (.xls, .xlsx) and returns its headers, JSON data rows, and row count.
 * @param {string} filePath - Absolute path to the excel file.
 * @returns {Object} { headers: string[], data: Object[], rowCount: number }
 */
const parseExcel = (filePath) => {
  const workbook = xlsx.readFile(filePath);
  
  // Check if workbook contains sheets
  if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
    throw new Error('Excel file has no sheets.');
  }
  
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  
  // Convert worksheet to an array of objects
  // defval: null ensures keys are created for columns even if they are empty in some rows
  const data = xlsx.utils.sheet_to_json(worksheet, { defval: null });
  
  if (data.length === 0) {
    return {
      headers: [],
      data: [],
      rowCount: 0
    };
  }
  
  // Find all unique keys across all rows to extract headers
  const headersSet = new Set();
  data.forEach((row) => {
    Object.keys(row).forEach((key) => {
      headersSet.add(key);
    });
  });
  
  const headers = Array.from(headersSet);
  
  return {
    headers,
    data,
    rowCount: data.length
  };
};

module.exports = parseExcel;

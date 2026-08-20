import { RawProduct, EnrichedProduct } from '../types';

export interface CsvParseResult {
  rows: RawProduct[];
  columns: string[];
  totalRows: number;
  hasRequiredFields: boolean;
  missingRequiredFields: string[];
  detectedOptionalFields: string[];
  previewRows: RawProduct[];
}

const REQUIRED_FIELDS = ['Mfg_Part_Num', 'Part_Desc', 'Part_Manuf'];
const OPTIONAL_FIELDS = ['E1_Brand', 'Unilog_Brand', 'DIB_Brand'];

/**
 * Robust CSV parser supporting quotes, commas, and multi-line values
 */
export function parseCsvString(csvText: string): CsvParseResult {
  const lines: string[] = [];
  let currentLine = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    const nextChar = csvText[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentLine += '"';
        i++; // skip escaped quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if ((char === '\r' && nextChar === '\n') || char === '\n' || char === '\r') {
      if (inQuotes) {
        currentLine += '\n';
      } else {
        if (currentLine.trim()) {
          lines.push(currentLine);
        }
        currentLine = '';
        if (char === '\r' && nextChar === '\n') i++;
      }
    } else {
      currentLine += char;
    }
  }
  if (currentLine.trim()) {
    lines.push(currentLine);
  }

  if (lines.length === 0) {
    return {
      rows: [],
      columns: [],
      totalRows: 0,
      hasRequiredFields: false,
      missingRequiredFields: REQUIRED_FIELDS,
      detectedOptionalFields: [],
      previewRows: [],
    };
  }

  // Parse header
  const headerCols = splitCsvRow(lines[0]).map(c => c.trim().replace(/^"|"$/g, ''));
  const rows: RawProduct[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = splitCsvRow(lines[i]).map(v => v.trim().replace(/^"|"$/g, ''));
    if (values.length === 0 || (values.length === 1 && values[0] === '')) continue;

    const rowObj: RawProduct = {
      Mfg_Part_Num: '',
      Part_Desc: '',
      Part_Manuf: '',
    };

    headerCols.forEach((col, idx) => {
      rowObj[col] = values[idx] || '';
    });

    // Fallbacks for standard headers
    if (!rowObj.Mfg_Part_Num && rowObj['Part_Num']) rowObj.Mfg_Part_Num = rowObj['Part_Num'];
    if (!rowObj.Mfg_Part_Num && rowObj['MPN']) rowObj.Mfg_Part_Num = rowObj['MPN'];
    if (!rowObj.Part_Desc && rowObj['Description']) rowObj.Part_Desc = rowObj['Description'];
    if (!rowObj.Part_Manuf && rowObj['Manufacturer']) rowObj.Part_Manuf = rowObj['Manufacturer'];

    if (rowObj.Mfg_Part_Num || rowObj.Part_Desc) {
      rows.push(rowObj);
    }
  }

  const missingRequired = REQUIRED_FIELDS.filter(rf => !headerCols.includes(rf));
  const detectedOptional = OPTIONAL_FIELDS.filter(of => headerCols.includes(of));

  return {
    rows,
    columns: headerCols,
    totalRows: rows.length,
    hasRequiredFields: missingRequired.length === 0,
    missingRequiredFields: missingRequired,
    detectedOptionalFields: detectedOptional,
    previewRows: rows.slice(0, 10),
  };
}

function splitCsvRow(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

/**
 * Converts enriched products into a clean exportable CSV matching required delivery specifications
 */
export function exportEnrichedProductsToCsv(products: EnrichedProduct[]): string {
  const headers = [
    'Mfg_Part_Num',
    'Part_Manuf',
    'Canonical_Manufacturer',
    'Canonical_Brand',
    'Department',
    'Class',
    'Fine',
    'Classpath',
    'Product_Type',
    'Attributes_JSON',
    'Invoice_Description',
    'Mobile_Description',
    'Product_Title',
    'Short_Description',
    'Long_Description',
    'Confidence_Overall',
    'Confidence_Level',
    'Validation_Status',
    'Needs_Review',
  ];

  const escapeCell = (val: any): string => {
    if (val === undefined || val === null) return '""';
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = products.map(p => {
    const attrSummary: Record<string, string> = {};
    for (const [k, v] of Object.entries(p.attributes || {})) {
      if (v && v.normalizedValue) {
        attrSummary[k] = v.normalizedValue;
      }
    }

    return [
      escapeCell(p.raw.Mfg_Part_Num),
      escapeCell(p.raw.Part_Manuf),
      escapeCell(p.canonicalManufacturer.normalized),
      escapeCell(p.canonicalBrand.normalized),
      escapeCell(p.classification.department),
      escapeCell(p.classification.class),
      escapeCell(p.classification.fine),
      escapeCell(p.classification.classpath),
      escapeCell(p.classification.productType),
      escapeCell(JSON.stringify(attrSummary)),
      escapeCell(p.descriptions.invoiceDescription),
      escapeCell(p.descriptions.mobileDescription),
      escapeCell(p.descriptions.productTitle),
      escapeCell(p.descriptions.shortDescription),
      escapeCell(p.descriptions.longDescription),
      escapeCell(p.confidence.overall),
      escapeCell(p.confidence.level),
      escapeCell(p.validation.status),
      escapeCell(p.status === 'needs_review' ? 'YES' : 'NO'),
    ].join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}

/**
 * Downloads a string as a CSV file in the browser
 */
export function downloadCsvFile(content: string, filename: string = 'enriched_products.csv') {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

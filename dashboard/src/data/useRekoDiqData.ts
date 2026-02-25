import { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';

const REKO_DIQ_FILENAME = 'Reko_Diq_Project_Data (4) (1).xlsx';
const XLSX_URL = '/' + encodeURIComponent(REKO_DIQ_FILENAME);

function str(v: unknown): string {
  if (v == null) return '';
  return String(v).trim();
}
function num(v: unknown): number | null {
  if (v == null || v === '') return null;
  const n = typeof v === 'number' ? v : parseFloat(String(v).replace(/,/g, ''));
  return Number.isFinite(n) ? n : null;
}

/** One row from a sheet, keys from header row. */
export type RekoDiqSheetRow = Record<string, unknown>;

export interface MiningLeaseDetail {
  'Permit No.': string;
  'Lease Name': string;
  'Surface Area (km²)': number | null;
  'Expiry Year': string;
}

export interface MiningLeaseCoordinate {
  'Permit No.': string;
  'Point No.': number | null;
  'Northing (UTM)': number | null;
  'Easting (UTM)': number | null;
  Latitude: number | null;
  Longitude: number | null;
}

export interface RekoDiqData {
  companies: RekoDiqSheetRow[];
  resources: RekoDiqSheetRow[];
  projectValuation: RekoDiqSheetRow[];
  projectStatus: RekoDiqSheetRow[];
  legalDisputes: RekoDiqSheetRow[];
  consultants: RekoDiqSheetRow[];
  miningLeaseDetails: MiningLeaseDetail[];
  miningLeaseCoordinates: MiningLeaseCoordinate[];
}

function sheetToObjects(ws: XLSX.WorkSheet): RekoDiqSheetRow[] {
  const rows = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, defval: '' });
  if (rows.length < 1) return [];

  // Find the first non-empty row to use as header
  let headerIndex = 0;
  while (headerIndex < rows.length && (!rows[headerIndex] || (rows[headerIndex] as any[]).every(v => str(v) === ''))) {
    headerIndex++;
  }
  if (headerIndex >= rows.length) return [];

  const headerRow = rows[headerIndex] as string[];
  const headers = headerRow.map((h, i) => str(h) || `Col${i + 1}`);
  const result: RekoDiqSheetRow[] = [];

  for (let i = headerIndex + 1; i < rows.length; i++) {
    const row = rows[i] as unknown[];
    if (!row) continue;
    const obj: Record<string, unknown> = {};
    let hasData = false;
    headers.forEach((h, j) => {
      const v = row[j];
      if (v !== undefined && v !== null && String(v).trim() !== '') {
        obj[h] = v;
        hasData = true;
      }
    });
    if (hasData) result.push(obj);
  }
  return result;
}

function parseMiningLeaseSheet(ws: XLSX.WorkSheet): {
  details: MiningLeaseDetail[];
  coordinates: MiningLeaseCoordinate[];
} {
  const rows = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, defval: '' });
  const details: MiningLeaseDetail[] = [];
  const coordinates: MiningLeaseCoordinate[] = [];

  // Lease summary: look for rows that looks like summary (usually starts early)
  // Search rows 3 to 15 for something that has a permit-like string in first col
  for (let i = 3; i < Math.min(rows.length, 16); i++) {
    const row = rows[i] as unknown[];
    if (row && str(row[0]) && (str(row[0]).includes('-') || str(row[0]).length > 2)) {
      // Avoid headers
      const first = str(row[0]).toLowerCase();
      if (first.includes('permit') || first.includes('point') || first.includes('east') || first.includes('north')) continue;

      details.push({
        'Permit No.': str(row[0]),
        'Lease Name': str(row[1]),
        'Surface Area (km²)': num(row[2]),
        'Expiry Year': str(row[3])
      });
    }
  }

  // Coordinates: Usually starts after a header row that contains 'Point No.' or similar
  let coordHeaderIndex = -1;
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i] as any[];
    if (r && r.some(v => str(v).toLowerCase().includes('point no'))) {
      coordHeaderIndex = i;
      break;
    }
  }

  if (coordHeaderIndex !== -1) {
    const coordHeaders = rows[coordHeaderIndex] as string[];
    for (let i = coordHeaderIndex + 1; i < rows.length; i++) {
      const row = rows[i] as unknown[];
      if (!row || (str(row[0]) === '' && str(row[1]) === '')) continue;
      const permit = str(row[0]);
      if (!permit) continue;

      const coord: Record<string, any> = {
        'Permit No.': permit,
        'Point No.': num(row[1]),
        'Northing (UTM)': num(row[2]),
        'Easting (UTM)': num(row[3]),
        Latitude: num(row[4]),
        Longitude: num(row[5]),
      };

      for (let j = 6; j < Math.min(row.length, 15); j++) {
        const h = str(coordHeaders[j]) || `Extra_${j}`;
        if (row[j] != null && str(row[j]) !== '') {
          coord[h] = row[j];
        }
      }
      coordinates.push(coord as MiningLeaseCoordinate);
    }
  }

  return { details, coordinates };
}

export function useRekoDiqData() {
  const [data, setData] = useState<RekoDiqData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    setLoading(true);
    fetch(XLSX_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load: ${res.status}`);
        return res.arrayBuffer();
      })
      .then((buffer) => {
        const wb = XLSX.read(buffer, { type: 'array' });

        // Helper to find sheet by loose name matching
        const findSheet = (name: string) => {
          const lower = name.toLowerCase().replace(/[\s_-]/g, '');
          const key = wb.SheetNames.find(s => s.toLowerCase().replace(/[\s_-]/g, '') === lower);
          return key ? wb.Sheets[key] : null;
        };

        const miningWs = findSheet('Mining Lease DetailsCoordinates');
        const { details, coordinates } = miningWs
          ? parseMiningLeaseSheet(miningWs)
          : { details: [], coordinates: [] };

        setData({
          companies: sheetToObjects(findSheet('Companies') || wb.Sheets[wb.SheetNames[0]] || {} as any),
          resources: sheetToObjects(findSheet('Resources') || {} as any),
          projectValuation: sheetToObjects(findSheet('Project Valuation') || findSheet('Valuation') || {} as any),
          projectStatus: sheetToObjects(findSheet('Project Status') || findSheet('Status') || {} as any),
          legalDisputes: sheetToObjects(findSheet('Legal Disputes') || findSheet('Legal') || {} as any),
          consultants: sheetToObjects(findSheet('Consultants') || {} as any),
          miningLeaseDetails: details,
          miningLeaseCoordinates: coordinates,
        });
      })
      .catch((err) => {
        console.error('Excel Load Error:', err);
        setError(err instanceof Error ? err : new Error(String(err)));
      })
      .finally(() => setLoading(false));
  }, []);

  return { data, loading, error };
}

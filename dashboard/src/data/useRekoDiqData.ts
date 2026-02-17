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
  if (rows.length < 2) return [];
  const headerRow = rows[0] as string[];
  const headers = headerRow.map((h, i) => str(h) || `Col${i + 1}`);
  const result: RekoDiqSheetRow[] = [];
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i] as unknown[];
    const obj: Record<string, unknown> = {};
    headers.forEach((h, j) => {
      const v = row[j];
      if (v !== undefined && v !== null && String(v).trim() !== '') obj[h] = v;
    });
    if (Object.keys(obj).length > 0) result.push(obj);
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
  // Lease summary: row 3 = header, rows 4-5 = data (Permit No., Lease Name, Surface Area, Expiry Year)
  if (rows.length > 5) {
    const r4 = rows[4] as unknown[];
    const r5 = rows[5] as unknown[];
    if (r4 && str(r4[0])) details.push({ 'Permit No.': str(r4[0]), 'Lease Name': str(r4[1]), 'Surface Area (km²)': num(r4[2]), 'Expiry Year': str(r4[3]) });
    if (r5 && str(r5[0])) details.push({ 'Permit No.': str(r5[0]), 'Lease Name': str(r5[1]), 'Surface Area (km²)': num(r5[2]), 'Expiry Year': str(r5[3]) });
  }
  // Coordinates: row 9 = header, row 10+ = data
  const coordHeader = (rows[9] as unknown[]) || [];
  const coordKeys = ['Permit No.', 'Point No.', 'Northing (UTM)', 'Easting (UTM)', 'Latitude', 'Longitude'];
  for (let i = 10; i < rows.length; i++) {
    const row = rows[i] as unknown[];
    if (!row || str(row[0]) === '' && str(row[1]) === '') continue;
    const permit = str(row[0]);
    if (!permit) continue;
    coordinates.push({
      'Permit No.': permit,
      'Point No.': num(row[1]),
      'Northing (UTM)': num(row[2]),
      'Easting (UTM)': num(row[3]),
      Latitude: num(row[4]),
      Longitude: num(row[5]),
    });
  }
  return { details, coordinates };
}

export function useRekoDiqData() {
  const [data, setData] = useState<RekoDiqData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(XLSX_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load: ${res.status}`);
        return res.arrayBuffer();
      })
      .then((buffer) => {
        const head = String.fromCharCode(...new Uint8Array(buffer).slice(0, 30)).toLowerCase();
        if (head.trimStart().startsWith('<!') || head.includes('<html')) {
          throw new Error('File not found. Ensure ' + REKO_DIQ_FILENAME + ' is in the public folder.');
        }
        const wb = XLSX.read(buffer, { type: 'array' });
        const miningWs = wb.Sheets['Mining Lease DetailsCoordinates'];
        const { details: miningLeaseDetails, coordinates: miningLeaseCoordinates } = miningWs
          ? parseMiningLeaseSheet(miningWs)
          : { details: [], coordinates: [] };

        setData({
          companies: wb.Sheets['Companies'] ? sheetToObjects(wb.Sheets['Companies']) : [],
          resources: wb.Sheets['Resources'] ? sheetToObjects(wb.Sheets['Resources']) : [],
          projectValuation: wb.Sheets['Project_Valuation'] ? sheetToObjects(wb.Sheets['Project_Valuation']) : [],
          projectStatus: wb.Sheets['Project_Status'] ? sheetToObjects(wb.Sheets['Project_Status']) : [],
          legalDisputes: wb.Sheets['Legal Disputes'] ? sheetToObjects(wb.Sheets['Legal Disputes']) : [],
          consultants: wb.Sheets['Consultants'] ? sheetToObjects(wb.Sheets['Consultants']) : [],
          miningLeaseDetails,
          miningLeaseCoordinates,
        });
      })
      .catch((err) => setError(err instanceof Error ? err : new Error(String(err))))
      .finally(() => setLoading(false));
  }, []);

  return { data, loading, error };
}

import { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import type { HydrologyRecord, HydrologyCategory } from '../types/hydrology';

const HYDROLOGY_FILENAME = 'Hydrology_data.xlsx';
const XLSX_URL = '/' + encodeURIComponent(HYDROLOGY_FILENAME);

function parseNum(v: unknown): number | null {
  if (v == null || v === '') return null;
  const n = typeof v === 'number' ? v : parseFloat(String(v).replace(/,/g, ''));
  return Number.isFinite(n) ? n : null;
}

function str(v: unknown): string {
  if (v == null) return '';
  return String(v).trim();
}

function detectSection(row: unknown[]): HydrologyCategory | null {
  const a = str(row?.[0]);
  const b = str(row?.[1]);
  const t = (a + ' ' + b).toLowerCase();
  if (/community|traditional water/i.test(t)) return 'Community';
  if (/security|government water/i.test(t)) return 'Security';
  if (/mine|industrial water/i.test(t)) return 'Mining';
  if (/strategic|anchors/i.test(t)) return 'Other';
  return null;
}

function isHeaderRow(row: unknown[]): boolean {
  const first = str(row?.[0]).toLowerCase();
  const concat = (row ?? []).map((c) => str(c).toLowerCase()).join(' ');
  return (
    first.includes('hbp census') ||
    first === 'name' ||
    first.includes('bore id') ||
    (concat.includes('easting') && concat.includes('northing'))
  );
}

function isEmptyRow(row: unknown[]): boolean {
  return !row?.length || row.every((c) => c == null || String(c).trim() === '');
}

function normalizeStatus(v: unknown): string {
  const s = String(v ?? '').trim().toLowerCase();
  if (s.includes('non') || s.includes('not') || s.includes('unfunctional')) return 'Non Functional';
  if (s.includes('functional')) return 'Functional';
  return 'N/A';
}

function excelDateToStr(v: unknown): string {
  if (v == null || v === '' || String(v).toLowerCase().includes('functional')) return 'none';
  if (typeof v === 'number' && v > 10000) {
    // Basic Excel serial to JS date
    const d = new Date(Math.round((v - 25569) * 86400 * 1000));
    return d.toLocaleDateString('en-GB'); // DD/MM/YYYY
  }
  const s = String(v).trim();
  // If it's a date string like 23/09/2023, keep it
  if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(s)) return s;
  return s || 'none';
}

/** Parse Excel sheet by sections (Community, Security, Mining) into HydrologyRecord[]. */
function parseSheetBySections(ws: XLSX.WorkSheet): HydrologyRecord[] {
  const rows = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, defval: null });
  const records: HydrologyRecord[] = [];
  let category: HydrologyCategory | null = null;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i] ?? [];

    const section = detectSection(row);
    if (section !== null) {
      category = section;
      continue;
    }

    if (category === null) continue;

    if (isHeaderRow(row)) {
      continue;
    }

    if (isEmptyRow(row)) continue;

    if (category === 'Community') {
      records.push({
        category: 'Community',
        'HBP Census Location ID': str(row[0]) || 'none',
        'Easting (UTM WGS 84)': parseNum(row[1]),
        'Northing (UTM WGS 84)': parseNum(row[2]),
        'Settlement Name': str(row[3]) || 'none',
        'Type of Water Source': str(row[4]) || 'none',
        Status: normalizeStatus(row[5]),
        DateCaptured: excelDateToStr(row[6]),
        Latitude: parseNum(row[6]),
        Longitude: parseNum(row[7]),
      });
    } else if (category === 'Security') {
      records.push({
        category: 'Security',
        'HBP Census Location ID': str(row[0]) || 'none',
        'Easting (UTM WGS 84)': parseNum(row[2]),
        'Northing (UTM WGS 84)': parseNum(row[3]),
        'Settlement Name': str(row[0]) || 'none',
        'Type of Water Source': str(row[1]) || 'none',
        Status: normalizeStatus(row[4]),
        DateCaptured: excelDateToStr(row[5]),
        Latitude: parseNum(row[6]),
        Longitude: parseNum(row[7]),
      });
    } else if (category === 'Mining') {
      // Logic: If column 5 or 6 has dates, but row[5] is definitely not 'functional', it's N/A.
      // Based on screenshot: ID=0, Settlement=1, Type=2, Easting=3, Northing=4, Status=5, Date=6
      const rawStatus = row[5];
      const rawDate = row[6];

      records.push({
        category: 'Mining',
        'HBP Census Location ID': str(row[0]) || 'none',
        'Easting (UTM WGS 84)': parseNum(row[3]),
        'Northing (UTM WGS 84)': parseNum(row[4]),
        'Settlement Name': str(row[1] ?? '') || 'none',
        'Type of Water Source': str(row[2] ?? '') || 'none',
        Status: normalizeStatus(rawStatus),
        DateCaptured: excelDateToStr(rawDate),
        Latitude: parseNum(row[7]),
        Longitude: parseNum(row[8]),
      });
    }
  }

  return records.filter(
    (r) =>
      (r['HBP Census Location ID'] !== 'none' && r['HBP Census Location ID'] !== '') ||
      (r['Settlement Name'] !== 'none' && r['Settlement Name'] !== '') ||
      (r['Type of Water Source'] !== 'none' && r['Type of Water Source'] !== '')
  );
}

export function useHydrologyData() {
  const [records, setRecords] = useState<HydrologyRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(XLSX_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load data: ${res.status}`);
        return res.arrayBuffer();
      })
      .then((buffer) => {
        const arr = new Uint8Array(buffer);
        const head = String.fromCharCode(...arr.slice(0, 30)).toLowerCase();
        if (head.trimStart().startsWith('<!') || head.includes('<html')) {
          throw new Error(
            'Server returned HTML (file not found?). Ensure ' +
            HYDROLOGY_FILENAME +
            ' is in the dashboard public folder.'
          );
        }
        const wb = XLSX.read(buffer, { type: 'array' });
        const sheetName = wb.SheetNames?.[0] ?? 'Water sources';
        const ws = wb.Sheets?.[sheetName];
        if (!ws) {
          throw new Error('Excel file has no sheets or sheet is empty.');
        }
        const data = parseSheetBySections(ws);
        setRecords(data);
      })
      .catch((err) => setError(err instanceof Error ? err : new Error(String(err))))
      .finally(() => setLoading(false));
  }, []);

  return { records, loading, error };
}

import { useState } from 'react';
import type { RekoDiqData, RekoDiqSheetRow } from '../../data/useRekoDiqData';

type TabId = keyof Omit<RekoDiqData, 'miningLeaseDetails' | 'miningLeaseCoordinates'> | 'miningLease' | 'coordinates';

const TABS: { id: TabId; label: string }[] = [
  { id: 'companies', label: 'Companies' },
  { id: 'resources', label: 'Mineral resources' },
  { id: 'miningLease', label: 'Lease summary' },
  { id: 'coordinates', label: 'Lease boundary coordinates' },
  { id: 'projectValuation', label: 'Valuation' },
  { id: 'projectStatus', label: 'Project status' },
  { id: 'legalDisputes', label: 'Legal disputes' },
  { id: 'consultants', label: 'Consultants' },
];

function formatCell(v: unknown): string {
  if (v == null || v === '') return '—';
  if (typeof v === 'number') return Number.isInteger(v) ? v.toLocaleString() : v.toFixed(4);
  return String(v);
}

function GenericTable({ rows }: { rows: RekoDiqSheetRow[]; title: string }) {
  if (rows.length === 0) return <p className="text-sm text-slate-500">No data</p>;
  const headers = Array.from(new Set(rows.flatMap((r) => Object.keys(r))))
    .filter(Boolean)
    .slice(0, 12);

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200">
      <table className="w-full border-collapse text-[0.8125rem]">
        <thead>
          <tr className="bg-slate-50/80">
            {headers.map((h) => (
              <th
                key={h}
                className="whitespace-nowrap px-3 py-2 text-left text-[0.7rem] font-semibold uppercase tracking-wider text-slate-500"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.slice(0, 100).map((row, i) => (
            <tr key={i} className="border-t border-slate-100 hover:bg-slate-50/50">
              {headers.map((h) => {
                const value = row[h];
                const cellContent = formatCell(value);
                const headerLower = h.toLowerCase();

                // Add hyperlink logic for Company Name
                if (headerLower.includes('company_name') || headerLower === 'name' || headerLower === 'company name') {
                  // Find website column
                  const websiteKey = Object.keys(row).find((k) => k.toLowerCase().includes('website'));
                  const rawUrl = websiteKey ? String(row[websiteKey]).trim() : '';
                  
                  // Ensure protocol
                  let url = rawUrl;
                  if (url && url.toLowerCase() !== 'n/a' && !url.startsWith('http') && url.includes('.')) {
                    url = `https://${url}`;
                  }

                  if (url && url.toLowerCase() !== 'n/a' && url.startsWith('http')) {
                    return (
                      <td key={h} className="max-w-[200px] truncate px-3 py-2">
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="font-semibold text-indigo-600 underline decoration-indigo-200 underline-offset-2 transition-all hover:text-indigo-800 hover:decoration-indigo-500"
                        >
                          {cellContent}
                        </a>
                      </td>
                    );
                  }
                }

                return (
                  <td key={h} className="max-w-[200px] truncate px-3 py-2 text-slate-700">
                    {cellContent}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length > 100 && (
        <p className="border-t border-slate-100 px-3 py-2 text-xs text-slate-500">
          Showing first 100 of {rows.length} rows
        </p>
      )}
    </div>
  );
}

interface RekoDiqSectionProps {
  data: RekoDiqData;
}

export function RekoDiqSection({ data }: RekoDiqSectionProps) {
  const [tab, setTab] = useState<TabId>('companies');
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className="mt-8 rounded-xl border border-slate-200/90 bg-white p-6 shadow-sm transition-all duration-300">
      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div>
          <h3 className="text-xl font-bold tracking-tight text-slate-900">
            Reko Diq Project Details
          </h3>
          {!showDetails && (
            <p className="mt-1 text-sm text-slate-500">
              Access comprehensive project data, including company profiles, resources, and valuation.
            </p>
          )}
        </div>
        
        <button
          type="button"
          onClick={() => setShowDetails(!showDetails)}
          className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-all
            ${showDetails 
              ? 'bg-slate-100 text-slate-600 hover:bg-slate-200' 
              : 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:scale-[1.02] active:scale-95'
            }`}
        >
          {showDetails ? 'Hide Project Tables' : 'View Project Data'}
        </button>
      </div>

      {showDetails && (
        <div className="mt-6 animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="mb-4 flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-slate-50/50 p-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                  tab === t.id ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200' : 'text-slate-600 hover:bg-white/80'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          
          <div className="min-h-[200px] overflow-hidden">
            {tab === 'companies' && <GenericTable rows={data.companies} title="Companies" />}
            {tab === 'resources' && <GenericTable rows={data.resources} title="Resources" />}
            {tab === 'miningLease' && (
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full border-collapse text-[0.8125rem]">
                  <thead>
                    <tr className="bg-slate-50/80">
                      <th className="px-3 py-2 text-left text-[0.7rem] font-semibold uppercase text-slate-500">Permit No.</th>
                      <th className="px-3 py-2 text-left text-[0.7rem] font-semibold uppercase text-slate-500">Lease name</th>
                      <th className="px-3 py-2 text-left text-[0.7rem] font-semibold uppercase text-slate-500">Surface (km²)</th>
                      <th className="px-3 py-2 text-left text-[0.7rem] font-semibold uppercase text-slate-500">Expiry</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.miningLeaseDetails.map((r, i) => (
                      <tr key={i} className="border-t border-slate-100 hover:bg-slate-50/50">
                        <td className="px-3 py-2 font-medium text-slate-900">{r['Permit No.']}</td>
                        <td className="px-3 py-2 text-slate-700">{r['Lease Name']}</td>
                        <td className="px-3 py-2 tabular-nums text-slate-700">{formatCell(r['Surface Area (km²)'])}</td>
                        <td className="px-3 py-2 text-slate-700">{r['Expiry Year']}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {tab === 'coordinates' && (
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full border-collapse text-[0.8125rem]">
                  <thead>
                    <tr className="bg-slate-50/80">
                      <th className="px-3 py-2 text-left text-[0.7rem] font-semibold uppercase text-slate-500">Permit</th>
                      <th className="px-3 py-2 text-left text-[0.7rem] font-semibold uppercase text-slate-500">Point</th>
                      <th className="px-3 py-2 text-right text-[0.7rem] font-semibold uppercase text-slate-500">Latitude</th>
                      <th className="px-3 py-2 text-right text-[0.7rem] font-semibold uppercase text-slate-500">Longitude</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.miningLeaseCoordinates.slice(0, 200).map((r, i) => (
                      <tr key={i} className="border-t border-slate-100 hover:bg-slate-50/50">
                        <td className="px-3 py-2 font-medium text-slate-900">{r['Permit No.']}</td>
                        <td className="px-3 py-2 tabular-nums text-slate-700">{formatCell(r['Point No.'])}</td>
                        <td className="px-3 py-2 text-right tabular-nums text-slate-700">{formatCell(r.Latitude)}</td>
                        <td className="px-3 py-2 text-right tabular-nums text-slate-700">{formatCell(r.Longitude)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {data.miningLeaseCoordinates.length > 200 && (
                  <p className="border-t border-slate-100 px-3 py-2 text-xs text-slate-500">Showing first 200 of {data.miningLeaseCoordinates.length} points</p>
                )}
              </div>
            )}
            {tab === 'projectValuation' && <GenericTable rows={data.projectValuation} title="Project valuation" />}
            {tab === 'projectStatus' && <GenericTable rows={data.projectStatus} title="Project status" />}
            {tab === 'legalDisputes' && <GenericTable rows={data.legalDisputes} title="Legal disputes" />}
            {tab === 'consultants' && <GenericTable rows={data.consultants} title="Consultants" />}
          </div>
        </div>
      )}
    </div>
  );
}

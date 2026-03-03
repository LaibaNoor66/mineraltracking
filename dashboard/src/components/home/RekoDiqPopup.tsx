import { useState } from 'react';
import { useMap } from 'react-leaflet';
import type { RekoDiqData } from '../../data/useRekoDiqData';

interface RekoDiqPopupProps {
  data: RekoDiqData;
  permit: string;
}

export function RekoDiqPopup({ data, permit }: RekoDiqPopupProps) {
  const map = useMap();
  const [activeTab, setActiveTab] = useState<'status' | 'companies' | 'valuation' | 'consultants' | 'resources' | 'legal'>('status');

  const tabs = [
    { id: 'status', label: 'Status' },
    { id: 'companies', label: 'Companies' },
    { id: 'valuation', label: 'Valuation' },
    { id: 'consultants', label: 'Consultants' },
    { id: 'resources', label: 'Resources' },
    { id: 'legal', label: 'Legal' },
  ] as const;

  // Helper: Fuzzy find value in object by key keywords
  const getVal = (obj: any, keywords: string[], fallback: string = 'N/A') => {
    if (!obj) return fallback;
    const keys = Object.keys(obj);
    for (const k of keywords) {
      if (obj[k] !== undefined) return String(obj[k]);
    }
    const key = keys.find(k => {
      const lowerK = k.toLowerCase();
      return keywords.some(kw => lowerK.includes(kw.toLowerCase()));
    });
    return key ? String(obj[key]) : fallback;
  };

  const renderContent = () => {
    const filterByPermit = (arr: any[]) => {
      if (!permit || !arr || arr.length === 0) return arr;
      const query = permit.toUpperCase().replace(/\s/g, '');
      return arr.filter(item => {
        const itemPermit = String(
          item['Permit No.'] || item['Lease No.'] || item['Lease'] || item['Permit'] || 
          Object.values(item).find(v => String(v).includes('ML-') || String(v).includes('EL-') || String(v).includes('SL-')) || ''
        ).toUpperCase().replace(/\s/g, '');
        return itemPermit === '' || itemPermit.includes(query) || query.includes(itemPermit);
      });
    };

    const cleanPermit = permit.toUpperCase().replace(/\s/g, '');
    const pointInfo = data.miningLeaseCoordinates.find(c => 
      String(c['Permit No.'] || '').toUpperCase().replace(/\s/g, '').includes(cleanPermit)
    );

    switch (activeTab) {
      case 'status':
        const statusData = filterByPermit(data.projectStatus);
        const getFieldVal = (nameKeywords: string[]) => {
          let row = statusData.find(s => {
            const f = String(s.field || '').toLowerCase().trim();
            return nameKeywords.some(kw => f === kw.toLowerCase().trim());
          });
          if (!row) {
            row = statusData.find(s => {
              const f = String(s.field || '').toLowerCase();
              return nameKeywords.some(kw => f.includes(kw.toLowerCase()));
            });
          }
          return row ? String(row.status_estimate || 'N/A').replace(/‑/g, '-') : 'N/A';
        };

        return (
          <div className="space-y-5 animate-card-in py-1">
            <div className="space-y-4 text-[13px] leading-[1.5] text-[#475569]">
              <div>
                <span className="font-bold text-[#334155]">Status:</span> 
                <span> {getFieldVal(['Status'])}</span>
              </div>
              <div>
                <span className="font-bold text-[#334155]">Start Date (Construction start):</span> 
                <span> {getFieldVal(['Start Date', 'Construction start'])}</span>
              </div>
              <div>
                <span className="font-bold text-[#334155]">Expected First Production (Completion date of Phase 1 / Start of operations):</span> 
                <span> {getFieldVal(['First Production', 'Phase 1', 'Start of operations'])}</span>
              </div>
              <div>
                <span className="font-bold text-[#334155]">Expected Completion Date (Full project / ramp-up to full capacity):</span> 
                <span> {getFieldVal(['Expected Completion', 'Full project', 'ramp-up'])}</span>
              </div>
              <div>
                <span className="font-bold text-[#334155]">Last Updated Date (Status info):</span> 
                <span> {getFieldVal(['Last Updated', 'Updated Date', 'Last Updated Date'])}</span>
              </div>
              <div>
                <span className="font-bold text-[#334155]">Reason for Delay (if any):</span> 
                <span> {getFieldVal(['Delay', 'Reason'])}</span>
              </div>
              <div>
                <span className="font-bold text-[#334155]">Notes / Remarks:</span> 
                <span className="whitespace-pre-line"> {getFieldVal(['Notes', 'Remarks'])}</span>
              </div>
              
              {pointInfo && getVal(pointInfo, ['Description', 'Profile'], '') !== '' && (
                <div className="mt-4 pt-4 border-t border-slate-100 italic">
                  <span className="font-bold text-[#334155] not-italic">Location Profile:</span> 
                  <span> {getVal(pointInfo, ['Description', 'Profile'])}</span>
                </div>
              )}
            </div>
            {statusData.length === 0 && <div className="text-slate-400 italic">No detailed status records discovered.</div>}
          </div>
        );
      case 'companies':
        const companyData = filterByPermit(data.companies);
        const ensureHttp = (u: string) => {
          if (!u || u.toLowerCase() === 'n/a') return '';
          let trimmed = u.trim();
          if (!trimmed.startsWith('http') && trimmed.includes('.')) {
            return `https://${trimmed}`;
          }
          return trimmed;
        };

        return (
          <div className="space-y-4 animate-card-in py-1">
            {companyData.length > 0 ? companyData.map((c, i) => (
              <div key={i} className="rounded-2xl border border-slate-200 bg-[#f8fafc]/50 p-6 shadow-sm">
                <div className="font-bold text-[#1e293b] text-[16px] mb-1">
                  {(() => {
                    const name = getVal(c, ['Company Name', 'Name', 'Partner']);
                    const rawUrl = getVal(c, ['Website', 'WEBSITE'], '');
                    const url = ensureHttp(rawUrl);
                    if (url && url.startsWith('http')) {
                      return (
                        <a 
                          href={url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="text-indigo-600 hover:text-indigo-800 underline decoration-indigo-200 hover:decoration-indigo-500 transition-all underline-offset-4"
                        >
                          {name}
                        </a>
                      );
                    }
                    return name;
                  })()}
                </div>
                <div className="text-[14px] text-[#64748b] leading-relaxed">
                  <span className="font-semibold text-slate-400 mr-2">Type:</span> 
                  {getVal(c, ['Type', 'Category', 'Entity'])}
                </div>
              </div>
            )) : <div className="text-slate-400 italic">No company records discovered.</div>}
          </div>
        );
      case 'valuation':
        const valuationData = filterByPermit(data.projectValuation);
        return (
          <div className="space-y-4 animate-card-in py-1">
            {valuationData.length > 0 ? valuationData.map((v, i) => {
              const metric = getVal(v, ['Metric', 'Metric Name', 'Item']);
              let val = v.value_estimate || v.Value || v.Amount;
              if (val === undefined) {
                val = getVal(v, ['Value Estimate', 'Estimation', 'Amount', '$']);
              }
              
              return (
                <div key={i} className="text-[13px] leading-[1.5]">
                  <div className="flex flex-wrap items-baseline gap-x-1.5">
                    <span className="font-bold text-[#334155]">{metric}:</span>
                    <span className="text-[#475569]">{String(val).replace(/‑/g, '-')}</span>
                  </div>
                </div>
              );
            }) : <div className="text-slate-400 italic">No valuation records discovered.</div>}
          </div>
        );
      case 'consultants':
        const consultantData = filterByPermit(data.consultants);
        return (
          <div className="space-y-4 animate-card-in py-1">
            {consultantData.length > 0 ? consultantData.map((c, i) => (
              <div key={i} className="rounded-2xl border border-slate-200 bg-[#f8fafc]/50 p-6 shadow-sm border-l-4 border-l-[#f59e0b]">
                <div className="font-bold text-[#1e293b] text-[16px] mb-1">
                  {getVal(c, ['Consultant Name', 'Firm', 'Name'])}
                </div>
                <div className="text-[14px] text-[#64748b] leading-relaxed">
                  {getVal(c, ['Role', 'Scope', 'Work'])}
                </div>
              </div>
            )) : <div className="text-slate-400 italic">No consultant records discovered.</div>}
          </div>
        );
      case 'resources':
        const resourceData = filterByPermit(data.resources);
        return (
          <div className="space-y-4 animate-card-in py-1">
            {resourceData.length > 0 ? resourceData.map((r, i) => {
              const name = getVal(r, ['resource_name', 'Resource Name', 'Name', 'Mineral']);
              const qty = getVal(r, ['resource_quantity', 'Quantity', 'Reserve', 'Amount']);
              let grade = getVal(r, ['resource_grade', 'Grade', 'Estimate']);
              
              if (!isNaN(Number(grade)) && Number(grade) < 1 && Number(grade) > 0) {
                grade = (Number(grade) * 100).toFixed(2) + '%';
              }

              return (
                <div key={i} className="rounded-2xl border border-slate-200 bg-[#f8fafc]/50 p-6 shadow-sm">
                  <div className="font-bold text-[#1e293b] text-[16px] mb-1">
                    {name}
                  </div>
                  <div className="text-[14px] text-[#64748b] leading-relaxed">
                    {qty} {grade !== 'N/A' && `(${grade})`}
                  </div>
                </div>
              );
            }) : <div className="text-slate-400 italic">No resource records discovered.</div>}
          </div>
        );
      case 'legal':
        const legalData = filterByPermit(data.legalDisputes);
        return (
          <div className="space-y-4 animate-card-in py-1">
            {legalData.length > 0 ? legalData.map((l, i) => (
              <div key={i} className="rounded-2xl border border-slate-200 bg-[#f8fafc]/50 p-6 shadow-sm">
                <div className="font-bold text-[#1e293b] text-[16px] leading-tight mb-3">
                  {getVal(l, ['Dispute Type', 'Case', 'Dispute'])}
                </div>
                <div className="space-y-1 text-[14px] text-[#64748b] leading-relaxed">
                  <div>Status: {getVal(l, ['Status'])}</div>
                  <div>Complainant: {getVal(l, ['Plaintiff/Complainant', 'Complainant'])}</div>
                  <div>Defendant: {getVal(l, ['Defendant/Respondent', 'Defendant'])}</div>
                </div>
              </div>
            )) : <div className="text-slate-400 italic">No legal records discovered.</div>}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="w-full max-w-[min(calc(100vw-2rem),320px)] min-w-0 sm:min-w-[400px] sm:max-w-[600px] lg:max-w-[700px] overflow-visible rounded-2xl bg-white shadow-2xl pl-1 sm:pl-0">
      <div className="relative bg-white border-b border-slate-100 pl-5 pr-10 py-2.5 sm:px-6 sm:py-3 sm:pr-12">
        <button
          type="button"
          onClick={() => map.closePopup()}
          className="absolute right-2 top-2.5 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:outline focus:ring-2 focus:ring-[#07406b] sm:right-3 sm:top-4"
          aria-label="Close"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
        <h3 className="text-base font-bold text-slate-900 tracking-tight sm:text-[18px]">Reko Dik</h3>
        <p className="text-[11px] text-slate-500 font-medium mt-0.5 sm:text-[12.5px] sm:mt-1">Point 1 ({permit})</p>
      </div>
      
      <div className="flex flex-col sm:flex-row h-[min(70vh,320px)] sm:h-[400px] lg:min-h-[480px]">
        <div className="flex flex-row sm:flex-col w-full sm:w-[140px] sm:min-w-[140px] flex-shrink-0 bg-[#f8fafc] border-b sm:border-b-0 sm:border-r border-slate-100 overflow-x-auto sm:overflow-visible">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 px-3 py-2.5 sm:py-3.5 text-center sm:text-left text-[11px] sm:text-[12px] font-bold transition-all relative whitespace-nowrap
                ${activeTab === tab.id 
                  ? 'text-[#f59e0b] bg-white border-b-2 border-[#f59e0b] sm:border-b-0 sm:translate-x-[1px]' 
                  : 'text-slate-400 hover:text-slate-600 hover:bg-slate-200/30'}`}
            >
              {activeTab === tab.id && (
                <div className="hidden sm:block absolute left-0 top-[15%] bottom-[15%] w-[4px] bg-[#f59e0b] rounded-r-full" />
              )}
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-4 pl-5 pt-3 pb-3 sm:p-5 sm:pt-4 sm:pb-4 custom-scrollbar bg-white text-[13px] sm:text-[13px]">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}

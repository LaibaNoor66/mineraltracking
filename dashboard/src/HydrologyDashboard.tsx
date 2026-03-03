import { useState, useMemo } from 'react';
import { useHydrologyData } from './data/useHydrologyData';
import { useRekoDiqData } from './data/useRekoDiqData';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { HydrologyFilters, type CategoryFilterValue } from './components/hydrology/HydrologyFilters';
import { HydrologyKpiCards } from './components/hydrology/HydrologyKpiCards';
import { HydrologyMap } from './components/hydrology/HydrologyMap';
import { HydrologyCharts } from './components/hydrology/HydrologyCharts';
import { HydrologyTable } from './components/hydrology/HydrologyTable';
import { MineralNewsSidebar } from './components/hydrology/MineralNewsSidebar';
import { RekoDiqSection } from './components/hydrology/RekoDiqSection';

export function HydrologyDashboard() {
  const { records, loading, error } = useHydrologyData();
  const { data: rekoDiqData, loading: rekoDiqLoading, error: rekoDiqError } = useRekoDiqData();
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilterValue>('All');

  const filteredRecords = useMemo(() => {
    if (categoryFilter === 'All' || categoryFilter === 'Reko Diq') return records;
    return records.filter((r) => r.category === categoryFilter);
  }, [records, categoryFilter]);

  const showMiningLeaseOnMap = categoryFilter === 'All' || categoryFilter === 'Reko Diq';

  if (loading) {
    return (
      <DashboardLayout
        title="Hydrology"
      >
        <div className="space-y-6">
          <div className="flex gap-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="skeleton h-24 flex-1 rounded-xl" />
            ))}
          </div>
          <div className="skeleton h-8 w-64 rounded-lg" />
          <div className="skeleton h-[320px] w-full rounded-xl" />
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout
        title="Hydrology"
      >
        <div className="rounded-xl border border-red-200 bg-red-50 px-6 py-8 text-center">
          <p className="font-semibold text-red-700">Failed to load hydrology data</p>
          <p className="mt-2 text-sm text-red-600">{error.message}</p>
          <p className="mt-3 text-xs text-slate-500">
            Ensure Hydrology_data.xlsx is in the dashboard public folder and the app is served (e.g. npm run dev).
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
          >
            Try again
          </button>
        </div>
      </DashboardLayout>
    );
  }

  if (records.length === 0) {
    return (
      <DashboardLayout
        title="Hydrology"
      >
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-6 py-8 text-center">
          <p className="font-semibold text-amber-800">No data loaded</p>
          <p className="mt-2 text-sm text-amber-700">
            No water source records were found. Check that the Excel file has a sheet with the expected section headers (e.g. Community, Security, Mining).
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Hydrology"
    >
      <HydrologyFilters
        category={categoryFilter}
        onCategoryChange={setCategoryFilter}
        resultCount={filteredRecords.length}
      />
      {filteredRecords.length === 0 ? (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-6 py-6 text-center">
          <p className="font-semibold text-amber-800">No water points match this category</p>
          <p className="mt-1 text-sm text-amber-700">Try another category or show all.</p>
          <button
            type="button"
            onClick={() => setCategoryFilter('All')}
            className="mt-3 rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-amber-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
          >
            Show all
          </button>
        </div>
      ) : (
        <>
      <HydrologyKpiCards records={filteredRecords} />
      <section className="mb-5 grid min-h-0 grid-cols-1 gap-3 sm:mb-8 sm:gap-4 lg:min-h-[88vh] lg:grid-cols-[1fr_minmax(320px,400px)] lg:gap-4 lg:items-stretch xl:grid-cols-[1fr_360px]">
        <div className="flex min-h-[240px] min-w-0 flex-col pt-2 sm:min-h-[420px] sm:pt-3 lg:min-h-[78vh]">
          <HydrologyMap
            records={categoryFilter === 'Reko Diq' ? [] : filteredRecords}
            miningLeaseCoordinates={showMiningLeaseOnMap ? (rekoDiqData?.miningLeaseCoordinates ?? []) : []}
            rekoDiqData={rekoDiqData}
          />
        </div>
        <aside className="flex min-h-[280px] w-full min-w-0 flex-col overflow-y-auto pt-3 sm:min-h-[520px] sm:pt-4 lg:min-h-0 lg:pt-14">
          <MineralNewsSidebar />
        </aside>
      </section>
      <HydrologyCharts records={filteredRecords} showCategoryChart={categoryFilter === 'All' || categoryFilter === 'Reko Diq'} />
      <HydrologyTable records={filteredRecords} />
        </>
      )}

      {rekoDiqLoading && (
        <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
          Loading Reko Diq project…
        </div>
      )}
      {rekoDiqError && (
        <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Reko Diq: {rekoDiqError.message}. Add <code className="rounded bg-amber-100 px-1">Reko_Diq_Project_Data (4) (1).xlsx</code> to the public folder.
        </div>
      )}
      {rekoDiqData && <RekoDiqSection data={rekoDiqData} />}
    </DashboardLayout>
  );
}

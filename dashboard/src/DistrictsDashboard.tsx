import { useState, useMemo } from 'react';
import { useDistrictsData } from './data/useDistrictsData';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { DistrictsFilters, type DistrictsFiltersState } from './components/districts/DistrictsFilters';
import { DistrictsKpiCards } from './components/districts/DistrictsKpiCards';
import { DistrictsCharts } from './components/districts/DistrictsCharts';
import { DistrictsTable } from './components/districts/DistrictsTable';
import { DistrictsMap } from './components/districts/DistrictsMap';
import type { District } from './types/district';

const DEFAULT_FILTERS: DistrictsFiltersState = {
  search: '',
  literacy: 'all',
  water: 'all',
};

function applyFilters(districts: District[], filters: DistrictsFiltersState): District[] {
  let list = districts;
  const q = filters.search.trim().toLowerCase();
  if (q) {
    list = list.filter(
      (d) =>
        d.district.toLowerCase().includes(q) ||
        (d.major_crops && d.major_crops.toLowerCase().includes(q))
    );
  }
  if (filters.literacy !== 'all') {
    list = list.filter((d) => {
      const v = d.literacy_rate_overall ?? -1;
      if (filters.literacy === 'below50') return v >= 0 && v < 50;
      if (filters.literacy === '50to70') return v >= 50 && v < 70;
      if (filters.literacy === 'above70') return v >= 70;
      return true;
    });
  }
  if (filters.water !== 'all') {
    list = list.filter((d) => {
      const v = d.improved_drinking_water ?? -1;
      if (filters.water === 'below50') return v >= 0 && v < 50;
      if (filters.water === '50to80') return v >= 50 && v < 80;
      if (filters.water === 'above80') return v >= 80;
      return true;
    });
  }
  return list;
}

export function DistrictsDashboard() {
  const { districts, loading, error } = useDistrictsData();
  const [filters, setFilters] = useState<DistrictsFiltersState>(DEFAULT_FILTERS);

  const filteredDistricts = useMemo(
    () => applyFilters(districts, filters),
    [districts, filters]
  );

  if (loading) {
    return (
      <DashboardLayout title="Balochistan Districts" >
        <div className="space-y-6">
          <div className="flex gap-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="skeleton h-24 flex-1 rounded-xl" />
            ))}
          </div>
          <div className="skeleton h-[400px] w-full rounded-xl" />
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout title="Balochistan Districts" >
        <div className="rounded-xl border border-red-200 bg-red-50 px-6 py-8 text-center">
          <p className="font-semibold text-red-700">Failed to load district data</p>
          <p className="mt-2 text-sm text-red-600">{error.message}</p>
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

  return (
    <DashboardLayout title="Balochistan Districts" >
      <DistrictsFilters
        filters={filters}
        onFiltersChange={setFilters}
        resultCount={filteredDistricts.length}
        totalCount={districts.length}
      />
      <DistrictsKpiCards districts={filteredDistricts} />
      <section className="mb-8">
        <DistrictsMap />
      </section>
      <DistrictsCharts districts={filteredDistricts} />
      <DistrictsTable districts={filteredDistricts} />
    </DashboardLayout>
  );
}

import { useAcledData } from './data/useAcledData';
import { FilterProvider } from './context/FilterContext';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { FilterBar } from './components/layout/FilterBar';
import { KpiCards } from './components/layout/KpiCards';
import { EventsOverTimeChart } from './components/charts/EventsOverTimeChart';
import { FatalitiesOverTimeChart } from './components/charts/FatalitiesOverTimeChart';
import { DisorderTypePieChart } from './components/charts/DisorderTypePieChart';
import { EventsTable } from './components/table/EventsTable';
import { EventsMap } from './components/map/EventsMap';

function DashboardContent() {
  return (
    <>
      <FilterBar />
      <KpiCards />
      <div className="mb-4 flex flex-col gap-3 sm:mb-6 sm:gap-6">
        <div className="grid min-h-[280px] gap-3 sm:min-h-[480px] sm:gap-6 md:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)] md:[grid-template-rows:minmax(420px,55vh)]">
          <div className="flex min-h-[240px] min-w-0 flex-col overflow-hidden sm:min-h-[300px] md:min-h-0">
            <EventsMap />
          </div>
          <div className="flex min-h-0 flex-col overflow-hidden">
            <EventsOverTimeChart />
          </div>
        </div>
        <div className="grid gap-3 sm:gap-6 md:grid-cols-2 [grid-template-rows:minmax(200px,1fr)] sm:[grid-template-rows:minmax(240px,1fr)]">
          <div className="min-h-0 overflow-hidden">
            <FatalitiesOverTimeChart />
          </div>
          <div className="min-h-0 overflow-hidden">
            <DisorderTypePieChart />
          </div>
        </div>
      </div>
      <EventsTable />
    </>
  );
}

export function AcledDashboard() {
  const { events, loading, error } = useAcledData();

  if (loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <div className="skeleton h-10 w-48 rounded-lg" />
          <div className="flex gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton h-20 flex-1 rounded-xl" />
            ))}
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="skeleton h-[320px] rounded-xl" />
            <div className="skeleton h-[320px] rounded-xl" />
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="rounded-xl border border-red-200 bg-red-50 px-6 py-8 text-center">
          <p className="font-semibold text-red-700">Failed to load ACLED data</p>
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
    <DashboardLayout>
      <FilterProvider events={events}>
        <DashboardContent />
      </FilterProvider>
    </DashboardLayout>
  );
}

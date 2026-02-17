import { useState, useEffect } from 'react';
import Papa from 'papaparse';
import type { District } from '../types/district';

const CSV_URL = '/balochistan_districts_cleaned.csv';

function parseNum(s: string): number | null {
  if (s == null || s.trim() === '') return null;
  const n = parseFloat(s.replace(/,/g, ''));
  return Number.isFinite(n) ? n : null;
}

function parseRow(row: Record<string, string>): District {
  return {
    district: (row.district ?? '').trim(),
    total_population: parseNum(row.total_population ?? ''),
    male_population: parseNum(row.male_population ?? ''),
    female_population: parseNum(row.female_population ?? ''),
    population_density: parseNum(row.population_density ?? ''),
    households: parseNum(row.households ?? ''),
    avg_household_size: parseNum(row.avg_household_size ?? ''),
    growth_rate: parseNum(row.growth_rate ?? ''),
    literacy_rate_overall: parseNum(row.literacy_rate_overall ?? ''),
    male_literacy_rate: parseNum(row.male_literacy_rate ?? ''),
    female_literacy_rate: parseNum(row.female_literacy_rate ?? ''),
    primary_schools: parseNum(row.primary_schools ?? ''),
    secondary_schools: parseNum(row.secondary_schools ?? ''),
    higher_ed_institutions: parseNum(row.higher_ed_institutions ?? ''),
    intermediate_colleges: parseNum(row.intermediate_colleges ?? ''),
    degree_colleges: parseNum(row.degree_colleges ?? ''),
    student_enrollment_schools: parseNum(row.student_enrollment_schools ?? ''),
    student_enrollment_colleges: parseNum(row.student_enrollment_colleges ?? ''),
    teachers_schools: parseNum(row.teachers_schools ?? ''),
    teachers_colleges: parseNum(row.teachers_colleges ?? ''),
    electricity_coverage: parseNum(row.electricity_coverage ?? ''),
    improved_drinking_water: parseNum(row.improved_drinking_water ?? ''),
    natural_gas_coverage: parseNum(row.natural_gas_coverage ?? ''),
    road_network: parseNum(row.road_network ?? ''),
    black_top_roads_km: parseNum(row.black_top_roads_km ?? ''),
    shingle_roads_km: parseNum(row.shingle_roads_km ?? ''),
    hospitals: parseNum(row.hospitals ?? ''),
    rural_health_centers: parseNum(row.rural_health_centers ?? ''),
    basic_health_units: parseNum(row.basic_health_units ?? ''),
    dispensaries: parseNum(row.dispensaries ?? ''),
    total_doctors: parseNum(row.total_doctors ?? ''),
    hospital_beds: parseNum(row.hospital_beds ?? ''),
    maternal_mortality_rate: parseNum(row.maternal_mortality_rate ?? ''),
    infant_mortality_rate: parseNum(row.infant_mortality_rate ?? ''),
    unemployment_rate: parseNum(row.unemployment_rate ?? ''),
    mpi_poverty_index: parseNum(row.mpi_poverty_index ?? ''),
    average_income: parseNum(row.average_income ?? ''),
    cultivated_area: parseNum(row.cultivated_area ?? ''),
    irrigation_coverage: parseNum(row.irrigation_coverage ?? ''),
    livestock: parseNum(row.livestock ?? ''),
    major_crops: (row.major_crops ?? '').trim(),
    total_area_km2: parseNum(row.total_area_km2 ?? ''),
    latitude: parseNum(row.latitude ?? ''),
    longitude: parseNum(row.longitude ?? ''),
    data_source: (row.data_source ?? '').trim(),
    data_year: (row.data_year ?? '').trim(),
  };
}

export function useDistrictsData() {
  const [districts, setDistricts] = useState<District[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetch(CSV_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load data: ${res.status}`);
        return res.text();
      })
      .then((text) => {
        const parsed = Papa.parse<Record<string, string>>(text, { header: true, skipEmptyLines: true });
        const data = (parsed.data ?? [])
          .map(parseRow)
          .filter((d) => d.district.trim() !== '');
        setDistricts(data);
      })
      .catch((err) => setError(err instanceof Error ? err : new Error(String(err))))
      .finally(() => setLoading(false));
  }, []);

  return { districts, loading, error };
}

/** Section in the Hydrology Excel (Water sources sheet). */
export type HydrologyCategory = 'Community' | 'Security' | 'Mining' | 'Other';

/** One row from Hydrology data (Water sources sheet), normalized across sections. */
export interface HydrologyRecord {
  category: HydrologyCategory;
  'HBP Census Location ID': string;
  'Easting (UTM WGS 84)': number | null;
  'Northing (UTM WGS 84)': number | null;
  'Settlement Name': string;
  'Type of Water Source': string;
  Status: string;
  DateCaptured: string;
  Latitude: number | null;
  Longitude: number | null;
}

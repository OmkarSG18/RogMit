export type FacilityType =
  | 'PHC'
  | 'CHC'
  | 'Taluk Hospital'
  | 'District Hospital'
  | 'Specialty / Teaching Hospital'
  | 'Other Public Hospital';

export interface FacilityRecord {
  id: string;
  name: string;
  type: FacilityType;
  district: string;
  taluk: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  phone: string | null;
  sourceName: string;
  sourceUrl: string;
  retrievedAt: string;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface FacilitySearchFilter {
  district: string;
  taluk: string;
  type: string;
  query: string;
  userLocation: Coordinates | null;
}

export interface FacilitySearchResult {
  facility: FacilityRecord;
  approxDistanceKm: number | null;
}

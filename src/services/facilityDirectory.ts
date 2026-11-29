import type {
  Coordinates,
  FacilityRecord,
  FacilitySearchFilter,
  FacilitySearchResult,
} from '../types/facility';

export async function loadKarnatakaFacilities(): Promise<FacilityRecord[]> {
  const mod = await import('../data/karnatakaFacilities.json');
  return mod.default as FacilityRecord[];
}

export function getDistricts(facilities: FacilityRecord[]): string[] {
  return Array.from(new Set(facilities.map((f) => f.district))).sort((a, b) =>
    a.localeCompare(b)
  );
}

export function getTaluksForDistrict(
  facilities: FacilityRecord[],
  district: string
): string[] {
  const filtered = district
    ? facilities.filter((f) => f.district === district)
    : facilities;
  return Array.from(
    new Set(
      filtered
        .map((f) => f.taluk)
        .filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
    )
  ).sort((a, b) => a.localeCompare(b));
}

export function getFacilityTypes(facilities: FacilityRecord[]): string[] {
  return Array.from(new Set(facilities.map((f) => f.type))).sort((a, b) =>
    a.localeCompare(b)
  );
}

export function calculateApproxDistanceKm(
  a: Coordinates,
  b: Coordinates
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);
  const h =
    sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return Math.round(R * c * 10) / 10;
}

export function filterFacilities(
  facilities: FacilityRecord[],
  filter: FacilitySearchFilter
): FacilitySearchResult[] {
  const queryNorm = filter.query.trim().toLowerCase();

  const matched = facilities.filter((f) => {
    if (filter.district && f.district !== filter.district) return false;
    if (filter.taluk && f.taluk !== filter.taluk) return false;
    if (filter.type && f.type !== filter.type) return false;
    if (queryNorm) {
      const hay = `${f.name} ${f.taluk ?? ''} ${f.district}`.toLowerCase();
      if (!hay.includes(queryNorm)) return false;
    }
    return true;
  });

  const withDistance: FacilitySearchResult[] = matched.map((facility) => {
    const approxDistanceKm =
      filter.userLocation &&
      facility.latitude !== null &&
      facility.longitude !== null
        ? calculateApproxDistanceKm(filter.userLocation, {
            latitude: facility.latitude,
            longitude: facility.longitude,
          })
        : null;
    return { facility, approxDistanceKm };
  });

  if (filter.userLocation) {
    withDistance.sort((a, b) => {
      if (a.approxDistanceKm !== null && b.approxDistanceKm !== null) {
        return a.approxDistanceKm - b.approxDistanceKm;
      }
      if (a.approxDistanceKm !== null) return -1;
      if (b.approxDistanceKm !== null) return 1;
      return a.facility.name.localeCompare(b.facility.name);
    });
  }

  return withDistance;
}

export function buildMapsDirectionsUrl(facility: FacilityRecord): string {
  if (facility.latitude !== null && facility.longitude !== null) {
    return `https://www.google.com/maps/search/?api=1&query=${facility.latitude},${facility.longitude}`;
  }
  const queryParts = [facility.name, facility.taluk, facility.district, 'Karnataka']
    .filter(Boolean)
    .join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(queryParts)}`;
}

export function buildTelUrl(phone: string | null): string | null {
  if (!phone || !phone.trim()) return null;
  const cleaned = phone.replace(/[^\d+]/g, '');
  return cleaned ? `tel:${cleaned}` : null;
}

export type LocationResult =
  | { status: 'granted'; coords: Coordinates }
  | { status: 'denied' | 'unavailable' | 'timeout' };

export function requestBrowserLocation(): Promise<LocationResult> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.geolocation ||
    typeof navigator.geolocation.getCurrentPosition !== 'function'
  ) {
    return Promise.resolve({ status: 'unavailable' });
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          status: 'granted',
          coords: {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          },
        });
      },
      (err) => {
        if (err.code === 1) {
          resolve({ status: 'denied' });
        } else if (err.code === 3) {
          resolve({ status: 'timeout' });
        } else {
          resolve({ status: 'unavailable' });
        }
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 0 }
    );
  });
}

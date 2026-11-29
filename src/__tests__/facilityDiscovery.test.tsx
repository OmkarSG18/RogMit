import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';
import { getUIStrings, LOCALE_MAP } from '../config/i18n';
import facilitiesData from '../data/karnatakaFacilities.json';
import {
  buildMapsDirectionsUrl,
  buildTelUrl,
  calculateApproxDistanceKm,
  filterFacilities,
  getDistricts,
  getTaluksForDistrict,
} from '../services/facilityDirectory';
import type { FacilityRecord } from '../types/facility';
import type { LanguageCode } from '../types/triage';

const ALL_LANGS: LanguageCode[] = ['kn', 'en', 'hi', 'mr', 'ta', 'te', 'bn'];

describe('RogMit V2 Stage 2 — Karnataka Facility Dataset & Directory Service', () => {
  const facilities = facilitiesData as FacilityRecord[];

  it('validates all records in karnatakaFacilities.json have provenance fields and no fabricated placeholders', () => {
    expect(facilities.length).toBeGreaterThanOrEqual(20);
    const districts = getDistricts(facilities);
    expect(districts.length).toBeGreaterThanOrEqual(8);

    for (const f of facilities) {
      expect(f.id.trim().length).toBeGreaterThan(0);
      expect(f.name.trim().length).toBeGreaterThan(0);
      expect(f.district.trim().length).toBeGreaterThan(0);
      expect(f.sourceName.trim().length).toBeGreaterThan(0);
      expect(f.sourceUrl).toMatch(/^https:\/\/.+\.nic\.in\//);
      expect(f.retrievedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('filters by district, taluk, facility type, name search, and handles empty results', () => {
    const mysuru = filterFacilities(facilities, {
      district: 'Mysuru',
      taluk: '',
      type: '',
      query: '',
      userLocation: null,
    });
    expect(mysuru.length).toBeGreaterThan(0);
    expect(mysuru.every((r) => r.facility.district === 'Mysuru')).toBe(true);

    const mysuruTaluks = getTaluksForDistrict(facilities, 'Mysuru');
    expect(mysuruTaluks).toContain('Hunsur');

    const phcs = filterFacilities(facilities, {
      district: 'Mysuru',
      taluk: 'Hunsur',
      type: 'PHC',
      query: 'Hosuru',
      userLocation: null,
    });
    expect(phcs).toHaveLength(1);
    expect(phcs[0].facility.name).toContain('Hosuru Gate');

    const empty = filterFacilities(facilities, {
      district: 'Mysuru',
      taluk: '',
      type: '',
      query: 'NonExistentHospitalXYZ',
      userLocation: null,
    });
    expect(empty).toHaveLength(0);
  });

  it('handles missing contact details and missing coordinates safely', () => {
    expect(buildTelUrl(null)).toBeNull();
    expect(buildTelUrl('')).toBeNull();
    expect(buildTelUrl('08222-211022')).toBe('tel:08222211022');

    const noCoordFacility = facilities.find(
      (f) => f.latitude === null && f.longitude === null
    )!;
    const url = buildMapsDirectionsUrl(noCoordFacility);
    expect(url).toContain('https://www.google.com/maps/search/?api=1&query=');
    expect(url).toContain(encodeURIComponent(noCoordFacility.district));
  });

  it('sorts facilities by approximate distance when coordinates are available', () => {
    const withCoords: FacilityRecord[] = [
      {
        ...facilities[0],
        id: 'far',
        name: 'Far Facility',
        latitude: 15.3647,
        longitude: 75.124,
      },
      {
        ...facilities[1],
        id: 'near',
        name: 'Near Facility',
        latitude: 12.98,
        longitude: 77.59,
      },
    ];
    const bengaluruCenter = { latitude: 12.9716, longitude: 77.5946 };
    expect(
      calculateApproxDistanceKm(bengaluruCenter, {
        latitude: 12.98,
        longitude: 77.59,
      })
    ).toBeLessThan(5);

    const sorted = filterFacilities(withCoords, {
      district: '',
      taluk: '',
      type: '',
      query: '',
      userLocation: bengaluruCenter,
    });
    expect(sorted[0].facility.id).toBe('near');
    expect(sorted[0].approxDistanceKm).not.toBeNull();
    expect(sorted[1].facility.id).toBe('far');
  });

  it('has complete 7-language translations for facilities with no English fallback in Kannada', () => {
    for (const lang of ALL_LANGS) {
      const s = getUIStrings(lang);
      expect(s.facilities.sectionTitle.trim().length).toBeGreaterThan(0);
      expect(s.facilities.staticDataNotice.trim().length).toBeGreaterThan(0);
      if (lang !== 'en') {
        expect(s.facilities.sectionTitle).not.toBe(
          LOCALE_MAP.en.facilities.sectionTitle
        );
        expect(s.facilities.redEmergencyNotice).not.toBe(
          LOCALE_MAP.en.facilities.redEmergencyNotice
        );
      }
    }
  });
});

describe('RogMit V2 Stage 2 — Facility Discovery UI Integration', () => {
  it('keeps RED emergency instructions prominent, handles location permission denied, and preserves selected district across language switches', async () => {
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: vi.fn((_ok, err) => err({ code: 1 })),
      },
    });

    render(<App />);
    const kn = getUIStrings('kn');
    const en = getUIStrings('en');

    // Navigate through RED symptom flow in Kannada
    fireEvent.click(screen.getByRole('button', { name: kn.orTypeInstead }));
    fireEvent.change(screen.getByLabelText(kn.symptomStage.title), {
      target: { value: 'ತೀವ್ರ ಎದೆ ನೋವು' },
    });
    fireEvent.click(screen.getByRole('button', { name: kn.continueButton }));
    fireEvent.click(screen.getByRole('button', { name: kn.continueButton }));
    for (let i = 0; i < 4; i += 1) {
      fireEvent.click(screen.getByRole('button', { name: kn.followUpStage.no }));
    }

    // Emergency 108/112 banner is immediately visible before facility panel is even opened
    expect(
      screen.getByText(kn.outcomeStage.emergencyCallHint)
    ).toBeInTheDocument();

    // Open Facility Discovery panel
    fireEvent.click(
      screen.getByRole('button', { name: kn.facilities.openButton })
    );

    await waitFor(() => {
      expect(
        screen.getByLabelText(kn.facilities.districtLabel)
      ).toBeInTheDocument();
    });

    // RED emergency warning inside facility panel is shown
    expect(
      screen.getByText(kn.facilities.redEmergencyNotice)
    ).toBeInTheDocument();

    // Select Mysuru district
    fireEvent.change(screen.getByLabelText(kn.facilities.districtLabel), {
      target: { value: 'Mysuru' },
    });
    expect(
      screen.getByText('Adaguru Primary Health Centre')
    ).toBeInTheDocument();

    // Test location permission denied -> graceful fallback notice
    fireEvent.click(
      screen.getByRole('button', { name: kn.facilities.useLocationButton })
    );
    await waitFor(() => {
      expect(
        screen.getByText(kn.facilities.locationDeniedNotice)
      ).toBeInTheDocument();
    });

    // Switch language to English -> selected district ('Mysuru') is preserved
    fireEvent.change(screen.getByLabelText(kn.languageLabel), {
      target: { value: 'en' },
    });
    expect(
      (screen.getByLabelText(en.facilities.districtLabel) as HTMLSelectElement)
        .value
    ).toBe('Mysuru');
    expect(
      screen.getByText(en.facilities.staticDataNotice)
    ).toBeInTheDocument();
  });
});

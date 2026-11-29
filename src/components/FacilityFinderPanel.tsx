import {
  Building2,
  ExternalLink,
  MapPin,
  Navigation,
  Phone,
  Search,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { UIStrings } from '../config/languages';
import {
  buildMapsDirectionsUrl,
  buildTelUrl,
  filterFacilities,
  getDistricts,
  getFacilityTypes,
  getTaluksForDistrict,
  loadKarnatakaFacilities,
  requestBrowserLocation,
} from '../services/facilityDirectory';
import type { Coordinates, FacilityRecord } from '../types/facility';
import type { TriageLevel } from '../types/triage';

interface FacilityFinderPanelProps {
  strings: UIStrings;
  triageLevel: TriageLevel;
  selectedDistrict: string;
  onSelectDistrict: (district: string) => void;
}

export function FacilityFinderPanel({
  strings,
  triageLevel,
  selectedDistrict,
  onSelectDistrict,
}: FacilityFinderPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [facilities, setFacilities] = useState<FacilityRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedTaluk, setSelectedTaluk] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null);
  const [locationNotice, setLocationNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || facilities.length > 0) return;
    let active = true;
    setIsLoading(true);
    loadKarnatakaFacilities()
      .then((data) => {
        if (active) setFacilities(data);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [facilities.length, isOpen]);

  const districts = useMemo(() => getDistricts(facilities), [facilities]);
  const taluks = useMemo(
    () => getTaluksForDistrict(facilities, selectedDistrict),
    [facilities, selectedDistrict]
  );
  const facilityTypes = useMemo(
    () => getFacilityTypes(facilities),
    [facilities]
  );

  const results = useMemo(
    () =>
      filterFacilities(facilities, {
        district: selectedDistrict,
        taluk: selectedTaluk,
        type: selectedType,
        query: searchQuery,
        userLocation,
      }),
    [facilities, searchQuery, selectedDistrict, selectedTaluk, selectedType, userLocation]
  );

  const handleUseLocation = async () => {
    const res = await requestBrowserLocation();
    if (res.status === 'granted') {
      setUserLocation(res.coords);
      setLocationNotice(strings.facilities.locationGrantedNotice);
    } else if (res.status === 'denied') {
      setLocationNotice(strings.facilities.locationDeniedNotice);
    } else {
      setLocationNotice(strings.facilities.locationUnavailableNotice);
    }
  };

  return (
    <div className="mt-5 rounded-2xl border border-[#C2D9CC] bg-[#F4F8F5] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Building2
            className="mt-0.5 h-5 w-5 shrink-0 text-[#0B5D3B]"
            aria-hidden="true"
          />
          <div>
            <h3 className="text-sm font-extrabold text-[#073D27]">
              {strings.facilities.sectionTitle}
            </h3>
            <p className="mt-0.5 text-xs text-[#425B4E]">
              {strings.facilities.sectionSubtitle}
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
          className="rounded-xl border border-[#0B5D3B] bg-white px-4 py-2 text-xs font-bold text-[#0B5D3B] transition hover:bg-[#E2F2EA]"
        >
          {isOpen
            ? strings.facilities.hideButton
            : strings.facilities.openButton}
        </button>
      </div>

      {isOpen && (
        <div className="mt-4 space-y-4 border-t border-[#D7E6DD] pt-4">
          {triageLevel === 'red' && (
            <p
              role="alert"
              className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-bold text-[#991B1B]"
            >
              {strings.facilities.redEmergencyNotice}
            </p>
          )}

          {isLoading ? (
            <p className="text-sm font-semibold text-[#425B4E]">
              {strings.facilities.loadingLabel}
            </p>
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="facility-district"
                    className="block text-xs font-bold text-[#073D27]"
                  >
                    {strings.facilities.districtLabel}
                  </label>
                  <select
                    id="facility-district"
                    value={selectedDistrict}
                    onChange={(e) => {
                      onSelectDistrict(e.target.value);
                      setSelectedTaluk('');
                    }}
                    className="mt-1 h-10 w-full rounded-xl border border-[#C2D9CC] bg-white px-3 text-sm text-[#0E2419]"
                  >
                    <option value="">{strings.facilities.allDistricts}</option>
                    {districts.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="facility-taluk"
                    className="block text-xs font-bold text-[#073D27]"
                  >
                    {strings.facilities.talukLabel}
                  </label>
                  <select
                    id="facility-taluk"
                    value={selectedTaluk}
                    onChange={(e) => setSelectedTaluk(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-[#C2D9CC] bg-white px-3 text-sm text-[#0E2419]"
                  >
                    <option value="">{strings.facilities.allTaluks}</option>
                    {taluks.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="facility-type"
                    className="block text-xs font-bold text-[#073D27]"
                  >
                    {strings.facilities.typeLabel}
                  </label>
                  <select
                    id="facility-type"
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-[#C2D9CC] bg-white px-3 text-sm text-[#0E2419]"
                  >
                    <option value="">{strings.facilities.allTypes}</option>
                    {facilityTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative min-w-48 flex-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#425B4E]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={strings.facilities.searchPlaceholder}
                    aria-label={strings.facilities.searchPlaceholder}
                    className="h-10 w-full rounded-xl border border-[#C2D9CC] bg-white pl-9 pr-3 text-sm text-[#0E2419]"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleUseLocation}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#C2D9CC] bg-white px-3.5 text-xs font-bold text-[#073D27] hover:border-[#0B5D3B]"
                >
                  <Navigation className="h-3.5 w-3.5 text-[#0B5D3B]" aria-hidden="true" />
                  {strings.facilities.useLocationButton}
                </button>
              </div>

              {locationNotice && (
                <p
                  role="status"
                  className="rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-[#073D27]"
                >
                  {locationNotice}
                </p>
              )}

              {results.length === 0 ? (
                <div className="rounded-xl bg-white p-4 text-center">
                  <p className="text-sm font-medium text-[#425B4E]">
                    {strings.facilities.emptyResults}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectDistrict('');
                      setSelectedTaluk('');
                      setSelectedType('');
                      setSearchQuery('');
                    }}
                    className="mt-2.5 rounded-xl border border-[#0B5D3B] bg-[#F4F8F5] px-4 py-1.5 text-xs font-bold text-[#0B5D3B] hover:bg-[#E2F2EA]"
                  >
                    {strings.facilities.allDistricts}
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {results.map(({ facility, approxDistanceKm }) => {
                    const telUrl = buildTelUrl(facility.phone);
                    const mapsUrl = buildMapsDirectionsUrl(facility);
                    return (
                      <article
                        key={facility.id}
                        className="rounded-2xl border border-[#D7E6DD] bg-white p-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h4 className="text-sm font-extrabold text-[#073D27]">
                              {facility.name}
                            </h4>
                            <p className="mt-0.5 text-xs font-semibold text-[#425B4E]">
                              {facility.district}
                              {facility.taluk ? ` • ${facility.taluk}` : ''}
                            </p>
                          </div>
                          <span className="rounded-full bg-[#E2F2EA] px-2.5 py-0.5 text-xs font-bold text-[#0B5D3B]">
                            {facility.type}
                          </span>
                        </div>

                        <p className="mt-2 flex items-start gap-1.5 text-xs text-[#425B4E]">
                          <MapPin
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0B5D3B]"
                            aria-hidden="true"
                          />
                          <span>
                            {facility.address ||
                              strings.facilities.addressUnavailable}
                          </span>
                        </p>

                        {approxDistanceKm !== null && (
                          <p className="mt-1 text-xs font-bold text-[#0B5D3B]">
                            {strings.facilities.approxDistanceLabel}: ~
                            {approxDistanceKm} km
                          </p>
                        )}

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          {telUrl ? (
                            <a
                              href={telUrl}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B5D3B] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#073D27]"
                            >
                              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                              {strings.facilities.callButton}: {facility.phone}
                            </a>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#D7E6DD] bg-[#F4F8F5] px-3 py-1.5 text-xs font-medium text-[#425B4E]">
                              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                              {strings.facilities.phoneUnavailable}
                            </span>
                          )}

                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#0B5D3B] bg-white px-3 py-1.5 text-xs font-bold text-[#0B5D3B] hover:bg-[#E2F2EA]"
                          >
                            <ExternalLink
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            {strings.facilities.directionsButton}
                          </a>
                        </div>

                        <p className="mt-2.5 text-[11px] text-[#425B4E]">
                          {strings.facilities.sourceLabel}:{' '}
                          <a
                            href={facility.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline hover:text-[#073D27]"
                          >
                            {facility.sourceName}
                          </a>{' '}
                          • {strings.facilities.verifiedDateLabel}:{' '}
                          {facility.retrievedAt}
                        </p>
                      </article>
                    );
                  })}
                </div>
              )}

              <p className="text-[11px] leading-relaxed text-[#425B4E]">
                {strings.facilities.staticDataNotice}
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}

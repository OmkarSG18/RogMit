import { HeartPulse, History, Globe } from 'lucide-react';
import { LANGUAGE_LIST, type UIStrings } from '../config/languages';
import type { LanguageCode } from '../types/triage';

interface HeaderProps {
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  strings: UIStrings;
  savedCount: number;
  onOpenSaved: () => void;
  onGoHome: () => void;
}

export function Header({
  language,
  onLanguageChange,
  strings,
  savedCount,
  onOpenSaved,
  onGoHome,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#D7E6DD] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-3 rounded-xl text-left transition hover:opacity-90"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0B5D3B] text-white shadow-sm">
            <HeartPulse className="h-6 w-6" aria-hidden="true" />
          </span>
          <span>
            <span className="block text-lg font-bold tracking-tight text-[#073D27] sm:text-xl">
              {strings.appName}
            </span>
            <span className="block text-xs font-medium text-[#425B4E]">
              {strings.appTagline}
            </span>
          </span>
        </button>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="relative flex items-center">
            <Globe
              className="pointer-events-none absolute left-2.5 h-4 w-4 text-[#0B5D3B]"
              aria-hidden="true"
            />
            <select
              aria-label={strings.languageLabel}
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
              className="h-10 rounded-xl border border-[#C2D9CC] bg-[#F4F8F5] pl-8 pr-3 text-sm font-semibold text-[#073D27] transition hover:border-[#0B5D3B]"
            >
              {LANGUAGE_LIST.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeName} ({lang.englishName}
                  {lang.isPrimary ? '' : ' • Beta'})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onOpenSaved}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#C2D9CC] bg-white px-3 text-sm font-semibold text-[#073D27] shadow-2xs transition hover:border-[#0B5D3B] hover:bg-[#F4F8F5]"
          >
            <History className="h-4 w-4 text-[#0B5D3B]" aria-hidden="true" />
            <span className="hidden sm:inline">{strings.savedSummariesButton}</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0B5D3B] px-1.5 text-xs font-bold text-white">
              {savedCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}

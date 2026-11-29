import type { LanguageCode } from '../types/triage';
import type { UIStrings } from './languages';
import { bnStrings } from './locales/bn';
import { enStrings } from './locales/en';
import { hiStrings } from './locales/hi';
import { knStrings } from './locales/kn';
import { mrStrings } from './locales/mr';
import { taStrings } from './locales/ta';
import { teStrings } from './locales/te';

export const LOCALE_MAP: Record<LanguageCode, UIStrings> = {
  kn: knStrings,
  en: enStrings,
  hi: hiStrings,
  mr: mrStrings,
  ta: taStrings,
  te: teStrings,
  bn: bnStrings,
};

export function getUIStrings(language: LanguageCode): UIStrings {
  return LOCALE_MAP[language];
}

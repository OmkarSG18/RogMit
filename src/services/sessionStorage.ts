import type { SavedSummary } from '../types/triage';

const STORAGE_KEY = 'rogmit_saved_summaries_v1';

export interface SessionStorageService {
  listSummaries(): SavedSummary[];
  saveSummary(summary: SavedSummary): SavedSummary[];
  deleteSummary(id: string): SavedSummary[];
  clearAll(): void;
}

class LocalSessionStorageService implements SessionStorageService {
  listSummaries(): SavedSummary[] {
    if (typeof window === 'undefined' || !window.localStorage) {
      return [];
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as SavedSummary[]) : [];
    } catch {
      return [];
    }
  }

  saveSummary(summary: SavedSummary): SavedSummary[] {
    const existing = this.listSummaries().filter((item) => item.id !== summary.id);
    const updated = [summary, ...existing].slice(0, 30);
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    }
    return updated;
  }

  deleteSummary(id: string): SavedSummary[] {
    const updated = this.listSummaries().filter((item) => item.id !== id);
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    }
    return updated;
  }

  clearAll(): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }
}

export const sessionStorageService: SessionStorageService =
  new LocalSessionStorageService();

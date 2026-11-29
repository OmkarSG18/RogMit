import type { ReassessmentRecord, SavedSummary } from '../types/triage';

const STORAGE_KEY = 'rogmit_saved_summaries_v1';

export interface SessionStorageService {
  listSummaries(): SavedSummary[];
  saveSummary(summary: SavedSummary): SavedSummary[];
  appendReassessment(
    summaryId: string,
    record: ReassessmentRecord
  ): SavedSummary[];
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
    const normalized: SavedSummary = {
      ...summary,
      schemaVersion: summary.schemaVersion ?? 2,
      reassessments: summary.reassessments ?? [],
    };
    const existing = this.listSummaries().filter(
      (item) => item.id !== normalized.id
    );
    const updated = [normalized, ...existing].slice(0, 30);
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    }
    return updated;
  }

  appendReassessment(
    summaryId: string,
    record: ReassessmentRecord
  ): SavedSummary[] {
    const existing = this.listSummaries();
    const updated = existing.map((item) => {
      if (item.id !== summaryId) return item;
      const prevHistory = item.reassessments ?? [];
      return {
        ...item,
        schemaVersion: 2,
        reassessments: [...prevHistory, record],
      };
    });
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

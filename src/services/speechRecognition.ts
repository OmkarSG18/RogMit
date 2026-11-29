import type { AnswerValue, LanguageCode } from '../types/triage';

export type SpeechErrorCode =
  | 'not-supported'
  | 'permission-denied'
  | 'no-speech'
  | 'audio-capture'
  | 'network'
  | 'empty-transcript'
  | 'start-failed'
  | 'unknown';

export interface SpeechRecognitionCallbacks {
  onInterimResult?: (transcript: string) => void;
  onFinalResult?: (transcript: string) => void;
  onError?: (errorCode: SpeechErrorCode, message: string) => void;
  onTimeout?: () => void;
  onEnd?: () => void;
  maxDurationMs?: number;
}

export interface SpeechRecognitionService {
  isSupported(): boolean;
  start(lang: string, callbacks: SpeechRecognitionCallbacks): boolean;
  stop(): void;
  abort(): void;
}

interface BrowserSpeechRecognitionEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface BrowserSpeechRecognitionErrorEvent {
  error: string;
  message?: string;
}

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((event: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type SpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

const DEFAULT_MAX_DURATION_MS = 60_000;

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

function mapBrowserError(error: string): SpeechErrorCode {
  switch (error) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'permission-denied';
    case 'no-speech':
      return 'no-speech';
    case 'audio-capture':
      return 'audio-capture';
    case 'network':
      return 'network';
    default:
      return 'unknown';
  }
}

class WebSpeechRecognitionService implements SpeechRecognitionService {
  private recognition: BrowserSpeechRecognition | null = null;
  private durationTimer: ReturnType<typeof setTimeout> | null = null;
  private receivedTranscript = false;
  private hadError = false;

  isSupported(): boolean {
    return getSpeechRecognitionConstructor() !== null;
  }

  private clearTimer(): void {
    if (this.durationTimer !== null) {
      clearTimeout(this.durationTimer);
      this.durationTimer = null;
    }
  }

  start(lang: string, callbacks: SpeechRecognitionCallbacks): boolean {
    const RecognitionCtor = getSpeechRecognitionConstructor();
    if (!RecognitionCtor) {
      callbacks.onError?.(
        'not-supported',
        'Speech recognition is not supported in this browser.'
      );
      return false;
    }

    this.abort();
    this.receivedTranscript = false;
    this.hadError = false;

    try {
      const instance = new RecognitionCtor();
      instance.lang = lang;
      instance.continuous = true;
      instance.interimResults = true;
      instance.maxAlternatives = 1;

      instance.onresult = (event: BrowserSpeechRecognitionEvent) => {
        let interim = '';
        let finalText = '';

        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          const text = result[0]?.transcript ?? '';
          if (result.isFinal) {
            finalText += ` ${text}`;
          } else {
            interim += ` ${text}`;
          }
        }

        if (interim.trim()) {
          this.receivedTranscript = true;
          callbacks.onInterimResult?.(interim.trim());
        }
        if (finalText.trim()) {
          this.receivedTranscript = true;
          callbacks.onFinalResult?.(finalText.trim());
        }
      };

      instance.onerror = (event: BrowserSpeechRecognitionErrorEvent) => {
        this.hadError = true;
        this.clearTimer();
        const code = mapBrowserError(event.error);
        callbacks.onError?.(
          code,
          event.message || `Speech recognition error: ${event.error}`
        );
      };

      instance.onend = () => {
        this.clearTimer();
        const wasEmpty = !this.receivedTranscript && !this.hadError;
        this.recognition = null;
        if (wasEmpty) {
          callbacks.onError?.('empty-transcript', 'No speech detected.');
        }
        callbacks.onEnd?.();
      };

      this.recognition = instance;
      const maxDuration = callbacks.maxDurationMs ?? DEFAULT_MAX_DURATION_MS;
      this.durationTimer = setTimeout(() => {
        callbacks.onTimeout?.();
        this.stop();
      }, maxDuration);

      instance.start();
      return true;
    } catch (error) {
      this.clearTimer();
      const message =
        error instanceof Error ? error.message : 'Could not start microphone.';
      callbacks.onError?.('start-failed', message);
      this.recognition = null;
      return false;
    }
  }

  stop(): void {
    this.clearTimer();
    try {
      this.recognition?.stop();
    } catch {
      // Ignore stop errors if recognition has already ended
    }
  }

  abort(): void {
    this.clearTimer();
    this.hadError = true;
    try {
      this.recognition?.abort();
    } catch {
      // Ignore abort errors
    } finally {
      this.recognition = null;
    }
  }
}

export const speechRecognitionService: SpeechRecognitionService =
  new WebSpeechRecognitionService();

const YES_PATTERNS = [
  'yes',
  'yeah',
  'yep',
  'ಹೌದು',
  'हाँ',
  'हां',
  'जी',
  'हो',
  'होय',
  'ஆம்',
  'ஆமா',
  'అవును',
  'হ্যাঁ',
  'হ্যা',
];

const NO_PATTERNS = [
  'no',
  'nope',
  'not',
  'ಇಲ್ಲ',
  'नहीं',
  'ना',
  'नाही',
  'இல்லை',
  'காது',
  'లేదు',
  'కాదు',
  'না',
];

const UNSURE_PATTERNS = [
  'unknown',
  'unsure',
  'not sure',
  'dont know',
  "don't know",
  'ಗೊತ್ತಿಲ್ಲ',
  'ತಿಳಿದಿಲ್ಲ',
  'ಖಚಿತವಾಗಿಲ್ಲ',
  'पता नहीं',
  'मालूम नहीं',
  'माहित नाही',
  'माहीत नाही',
  'தெரியாது',
  'తెలియదు',
  'জানি না',
];

export function parseSpokenAnswer(transcript: string): AnswerValue | null {
  const normalized = transcript.trim().toLowerCase();
  if (!normalized) return null;

  if (UNSURE_PATTERNS.some((p) => normalized.includes(p.toLowerCase()))) {
    return 'unsure';
  }
  if (YES_PATTERNS.some((p) => normalized.includes(p.toLowerCase()))) {
    return 'yes';
  }
  if (NO_PATTERNS.some((p) => normalized.includes(p.toLowerCase()))) {
    return 'no';
  }
  return null;
}

export function parseSpokenPatientInfo(
  transcript: string,
  _language: LanguageCode
): { ageYears: number | null; relation: string } {
  const cleaned = transcript.trim();
  const ageMatch = cleaned.match(/\b(\d{1,3})\b/);
  let ageYears: number | null = null;

  if (ageMatch) {
    const parsed = Number(ageMatch[1]);
    if (parsed >= 0 && parsed <= 120) {
      ageYears = parsed;
    }
  }

  const relation = cleaned
    .replace(/\b\d{1,3}\b/g, '')
    .replace(/(ವರ್ಷ|ಸಾಲ|साल|वर्ष|years?|yrs?|old|age|उम्र|वय|வயது|వయసు|বছর)/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  return { ageYears, relation };
}

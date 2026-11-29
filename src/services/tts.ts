export interface TTSCallbacks {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

export interface TTSService {
  isSupported(): boolean;
  hasVoiceForLanguage(lang: string): boolean;
  speak(text: string, lang: string, callbacks?: TTSCallbacks): boolean;
  stop(): void;
}

class WebTTSService implements TTSService {
  isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  private findVoice(lang: string): SpeechSynthesisVoice | undefined {
    if (!this.isSupported()) return undefined;
    const voices = window.speechSynthesis.getVoices?.() ?? [];
    const langLower = lang.toLowerCase();
    const langPrefix = langLower.split('-')[0];
    return (
      voices.find((v) => v.lang.toLowerCase() === langLower) ??
      voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix))
    );
  }

  hasVoiceForLanguage(lang: string): boolean {
    return this.findVoice(lang) !== undefined;
  }

  speak(text: string, lang: string, callbacks?: TTSCallbacks): boolean {
    if (!this.isSupported() || !text.trim()) {
      callbacks?.onError?.();
      return false;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = 0.92;
      utterance.pitch = 1.0;

      const matchedVoice = this.findVoice(lang);
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      utterance.onstart = () => callbacks?.onStart?.();
      utterance.onend = () => callbacks?.onEnd?.();
      utterance.onerror = () => callbacks?.onError?.();

      window.speechSynthesis.speak(utterance);
      return true;
    } catch {
      callbacks?.onError?.();
      return false;
    }
  }

  stop(): void {
    if (!this.isSupported()) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cancellation errors
    }
  }
}

export const ttsService: TTSService = new WebTTSService();

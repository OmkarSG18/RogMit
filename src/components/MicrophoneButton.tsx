import { Mic, Square } from 'lucide-react';

interface MicrophoneButtonProps {
  isListening: boolean;
  isSupported: boolean;
  onClick: () => void;
  idleLabel: string;
  listeningLabel: string;
  size?: 'lg' | 'md';
}

export function MicrophoneButton({
  isListening,
  isSupported,
  onClick,
  idleLabel,
  listeningLabel,
  size = 'lg',
}: MicrophoneButtonProps) {
  const buttonSize = size === 'lg' ? 'h-28 w-28 sm:h-32 sm:w-32' : 'h-20 w-20';
  const iconSize = size === 'lg' ? 'h-12 w-12' : 'h-8 w-8';

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative flex items-center justify-center">
        {isListening && (
          <span
            aria-hidden="true"
            className={`animate-mic-ring absolute rounded-full bg-[#188D5D]/40 ${buttonSize}`}
          />
        )}
        <button
          type="button"
          onClick={onClick}
          disabled={!isSupported}
          aria-pressed={isListening}
          aria-label={isListening ? listeningLabel : idleLabel}
          className={`relative flex items-center justify-center rounded-full shadow-lg transition-all active:scale-95 disabled:cursor-not-allowed disabled:bg-[#93ADA0] ${buttonSize} ${
            isListening
              ? 'bg-[#B42318] text-white hover:bg-[#912018]'
              : 'bg-[#0B5D3B] text-white hover:bg-[#073D27]'
          }`}
        >
          {isListening ? (
            <Square className={iconSize} aria-hidden="true" />
          ) : (
            <Mic className={iconSize} aria-hidden="true" />
          )}
        </button>
      </div>
      <p
        className={`text-center text-base font-bold ${
          isListening ? 'text-[#B42318]' : 'text-[#073D27]'
        }`}
        aria-live="polite"
      >
        {isListening ? listeningLabel : idleLabel}
      </p>
    </div>
  );
}

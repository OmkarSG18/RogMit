import { ShieldAlert } from 'lucide-react';
import type { UIStrings } from '../config/languages';

interface DisclaimerFooterProps {
  strings: UIStrings;
}

export function DisclaimerFooter({ strings }: DisclaimerFooterProps) {
  return (
    <footer className="mt-auto border-t border-[#D7E6DD] bg-white px-4 py-4">
      <div className="mx-auto flex max-w-3xl items-start gap-3 text-xs leading-relaxed text-[#425B4E] sm:items-center sm:text-sm">
        <ShieldAlert
          className="mt-0.5 h-5 w-5 shrink-0 text-[#0B5D3B] sm:mt-0"
          aria-hidden="true"
        />
        <p className="font-medium text-[#0E2419]">{strings.mandatoryDisclaimer}</p>
      </div>
    </footer>
  );
}

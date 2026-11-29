import type { UIStrings } from '../config/languages';
import type { TriageStage } from '../types/triage';

const STAGE_ORDER: TriageStage[] = [
  'welcome',
  'symptom_description',
  'patient_info',
  'follow_up',
  'triage_outcome',
  'doctor_summary',
  'closing_disclaimer',
];

interface StageStepperProps {
  currentStage: TriageStage;
  strings: UIStrings;
}

export function StageStepper({ currentStage, strings }: StageStepperProps) {
  if (currentStage === 'welcome') return null;

  const currentIndex = STAGE_ORDER.indexOf(currentStage);

  return (
    <nav aria-label="Triage progress" className="mb-5">
      <div className="flex items-center justify-between text-xs font-semibold text-[#425B4E]">
        <span>{strings.stages[currentStage]}</span>
        <span>
          {currentIndex + 1} / {STAGE_ORDER.length}
        </span>
      </div>
      <div className="mt-2 grid grid-cols-7 gap-1.5">
        {STAGE_ORDER.map((stage, idx) => {
          const isCompleted = idx < currentIndex;
          const isCurrent = idx === currentIndex;
          return (
            <div
              key={stage}
              title={strings.stages[stage]}
              className={`h-2 rounded-full transition-colors ${
                isCurrent
                  ? 'bg-[#0B5D3B]'
                  : isCompleted
                    ? 'bg-[#188D5D]'
                    : 'bg-[#D7E6DD]'
              }`}
            />
          );
        })}
      </div>
    </nav>
  );
}

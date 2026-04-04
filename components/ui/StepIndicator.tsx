type Step = {
  label: string;
  key: string;
};

const STEPS: Step[] = [
  { key: 'concern', label: '悩みを話す' },
  { key: 'summary', label: '整理する' },
  { key: 'stories', label: 'ストーリーを選ぶ' },
  { key: 'coaching', label: '壁打ち' },
];

type StepIndicatorProps = {
  currentStep: string;
};

export default function StepIndicator({ currentStep }: StepIndicatorProps) {
  const currentIndex = STEPS.findIndex(s => s.key === currentStep);

  return (
    <nav aria-label="進捗" className="mb-6">
      <ol className="flex items-center gap-1 sm:gap-2">
        {STEPS.map((step, index) => {
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;

          return (
            <li key={step.key} className="flex items-center gap-1 sm:gap-2">
              <div className="flex items-center gap-1.5">
                <div
                  className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold shrink-0 ${
                    isCompleted
                      ? 'bg-primary-600 text-white'
                      : isCurrent
                        ? 'bg-primary-100 text-primary-700 ring-2 ring-primary-400'
                        : 'bg-gray-100 text-gray-400'
                  }`}
                >
                  {isCompleted ? (
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    index + 1
                  )}
                </div>
                <span
                  className={`text-xs sm:text-sm hidden sm:inline ${
                    isCurrent ? 'font-semibold text-primary-700' : isCompleted ? 'text-primary-600' : 'text-gray-400'
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {index < STEPS.length - 1 && (
                <div
                  className={`w-4 sm:w-8 h-0.5 ${
                    isCompleted ? 'bg-primary-400' : 'bg-gray-200'
                  }`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

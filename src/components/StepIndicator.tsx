import { Check } from 'lucide-react';

interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
  labels?: string[];
}

export function StepIndicator({ currentStep, totalSteps, labels }: StepIndicatorProps) {
  return (
    <div className="flex items-center justify-center gap-2 w-full">
      {Array.from({ length: totalSteps }, (_, i) => {
        const stepNum = i + 1;
        const isCompleted = stepNum < currentStep;
        const isCurrent = stepNum === currentStep;
        
        return (
          <div key={i} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300 ${
                  isCompleted 
                    ? 'step-completed' 
                    : isCurrent 
                      ? 'step-active' 
                      : 'step-pending'
                }`}
              >
                {isCompleted ? <Check className="w-4 h-4" /> : stepNum}
              </div>
              {labels && labels[i] && (
                <span className={`mt-1 text-xs ${isCurrent ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
                  {labels[i]}
                </span>
              )}
            </div>
            {i < totalSteps - 1 && (
              <div className={`w-12 h-0.5 mx-2 ${isCompleted ? 'bg-emerald-500' : 'bg-muted'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

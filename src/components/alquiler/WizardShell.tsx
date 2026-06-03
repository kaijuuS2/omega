import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface WizardShellProps {
  currentStep: 1 | 2 | 3;
  children: React.ReactNode;
  onPrev?: () => void;
  onNext?: () => void;
  nextLabel?: string;
  isNextDisabled?: boolean;
  isNextLoading?: boolean;
}

const STEP_LABELS = ['Cliente', 'Productos', 'Confirmar'];

export function WizardShell({
  currentStep,
  children,
  onPrev,
  onNext,
  nextLabel = 'Siguiente',
  isNextDisabled = false,
  isNextLoading = false,
}: WizardShellProps) {
  return (
    <div className="flex flex-col min-h-screen">
      <div className="bg-white border-b border-gray-100 px-4 pt-safe pb-3">
        <div className="flex items-center gap-3 mb-4">
          {onPrev && (
            <button
              onClick={onPrev}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-600"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          <div>
            <h1 className="text-lg font-bold text-gray-900">Nuevo Alquiler</h1>
            <p className="text-xs text-gray-500">Paso {currentStep} de 3 — {STEP_LABELS[currentStep - 1]}</p>
          </div>
        </div>

        <div className="flex gap-1.5">
          {([1, 2, 3] as const).map(s => (
            <div
              key={s}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                s <= currentStep ? 'bg-accent-600' : 'bg-gray-200'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {children}
      </div>

      {onNext && (
        <div className="bg-white border-t border-gray-100 px-4 py-4 pb-safe">
          <Button
            fullWidth
            size="lg"
            onClick={onNext}
            disabled={isNextDisabled}
            loading={isNextLoading}
          >
            {nextLabel}
          </Button>
        </div>
      )}
    </div>
  );
}

import { CheckCircle, Circle, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { RentalStatus } from '@/lib/types/database';
import { VALID_TRANSITIONS } from '@/lib/mutations/rentals';

const STATUS_FLOW: RentalStatus[] = ['Pendiente', 'Entregado', 'Retornado', 'Completado'];

interface StatusStepperProps {
  status: RentalStatus;
  onAdvance: () => void;
  isLoading: boolean;
}

export function StatusStepper({ status, onAdvance, isLoading }: StatusStepperProps) {
  const next = VALID_TRANSITIONS[status];
  const currentIdx = STATUS_FLOW.indexOf(status);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">Estado del alquiler</h3>

      <div className="flex items-center justify-between mb-4">
        {STATUS_FLOW.map((s, idx) => {
          const isDone = idx < currentIdx;
          const isCurrent = idx === currentIdx;
          const isNext = idx > currentIdx;
          return (
            <div key={s} className="flex items-center">
              <div className="flex flex-col items-center gap-1">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center ${
                  isDone ? 'bg-green-100' : isCurrent ? 'bg-accent-100' : 'bg-gray-100'
                }`}>
                  {isDone ? (
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  ) : (
                    <Circle className={`w-4 h-4 ${isCurrent ? 'text-accent-600' : 'text-gray-400'}`} />
                  )}
                </div>
                <span className={`text-[10px] font-medium text-center leading-tight ${
                  isCurrent ? 'text-accent-600' : isDone ? 'text-green-600' : 'text-gray-400'
                }`}>
                  {s}
                </span>
              </div>
              {idx < STATUS_FLOW.length - 1 && (
                <div className={`h-0.5 w-6 mx-1 mb-4 ${isDone ? 'bg-green-300' : 'bg-gray-200'}`} />
              )}
            </div>
          );
        })}
      </div>

      {next && status !== 'Cancelado' && (
        <Button
          fullWidth
          variant="secondary"
          onClick={onAdvance}
          loading={isLoading}
          className="flex items-center justify-center gap-2"
        >
          <span>Marcar como {next}</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      )}

      {status === 'Completado' && (
        <div className="text-center text-sm text-green-600 font-medium py-1">
          ✓ Alquiler completado
        </div>
      )}
    </div>
  );
}

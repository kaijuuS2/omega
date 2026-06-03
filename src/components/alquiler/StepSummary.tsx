'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { Package, Truck, CreditCard, FileText } from 'lucide-react';
import { useWizard } from './WizardContext';
import { WizardShell } from './WizardShell';
import { NumberInput } from '@/components/ui/NumberInput';
import { formatGs } from '@/lib/utils/currency';
import { formatDateShort } from '@/lib/utils/dates';
import { createRental } from '@/lib/mutations/rentals';
import { queryKeys } from '@/lib/queries/keys';
import { useToast } from '@/components/ui/Toast';

interface StepSummaryProps {
  onPrev: () => void;
}

export function StepSummary({ onPrev }: StepSummaryProps) {
  const { draft, updateDraft, resetDraft } = useWizard();
  const router = useRouter();
  const qc = useQueryClient();
  const { showToast } = useToast();

  const subtotal = draft.items.reduce((s, i) => s + i.quantity * i.precio_cobrado, 0);
  const total = subtotal + draft.flete - draft.sena;
  const saldo = total;

  const mutation = useMutation({
    mutationFn: () => createRental({
      client_id: draft.client_id,
      event_date: draft.event_date,
      return_date: draft.return_date,
      event_address: draft.event_address,
      flete: draft.flete,
      sena: draft.sena,
      notes: draft.notes,
      items: draft.items,
    }),
    onSuccess: (rentalId) => {
      qc.invalidateQueries({ queryKey: queryKeys.rentals.all });
      qc.invalidateQueries({ queryKey: queryKeys.stock.all });
      showToast('¡Alquiler creado exitosamente!');
      resetDraft();
      router.push(`/alquiler/${rentalId}`);
    },
    onError: () => {
      showToast('Error al crear el alquiler. Intente nuevamente.', 'error');
    },
  });

  return (
    <WizardShell
      currentStep={3}
      onPrev={onPrev}
      onNext={() => mutation.mutate()}
      nextLabel="Confirmar alquiler"
      isNextDisabled={draft.items.length === 0}
      isNextLoading={mutation.isPending}
    >
      <div className="px-4 pt-5 space-y-4 pb-4">
        <div className="bg-white rounded-2xl border border-gray-100 p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <Package className="w-4 h-4" /> Productos
          </h3>
          <div className="space-y-2">
            {draft.items.map(item => (
              <div key={item.product.id} className="flex items-center justify-between text-sm">
                <div>
                  <span className="font-medium text-gray-900">{item.quantity}× {item.product.name}</span>
                  {item.precio_cobrado !== item.product.precio_base && (
                    <span className="text-xs text-amber-600 ml-1">(precio amigo)</span>
                  )}
                </div>
                <span className="font-mono text-gray-700">{formatGs(item.quantity * item.precio_cobrado)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-4 space-y-3">
          <NumberInput
            label="Flete"
            value={draft.flete}
            onChange={v => updateDraft({ flete: v })}
            placeholder="Gs. 0"
          />
          <NumberInput
            label="Seña (anticipo)"
            value={draft.sena}
            onChange={v => updateDraft({ sena: v })}
            placeholder="Gs. 0"
          />
        </div>

        <div className="bg-accent-600 rounded-2xl p-4 text-white">
          <h3 className="text-sm font-semibold opacity-80 mb-3 flex items-center gap-2">
            <CreditCard className="w-4 h-4" /> Resumen financiero
          </h3>
          <div className="space-y-1.5">
            <div className="flex justify-between text-sm">
              <span className="opacity-80">Subtotal</span>
              <span className="font-mono">{formatGs(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="opacity-80">+ Flete</span>
              <span className="font-mono">{formatGs(draft.flete)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="opacity-80">− Seña</span>
              <span className="font-mono">{formatGs(draft.sena)}</span>
            </div>
            <div className="flex justify-between font-bold text-lg pt-2 border-t border-white/30">
              <span>Total</span>
              <span className="font-mono">{formatGs(Math.max(total, 0))}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-4 text-sm text-gray-600 space-y-1">
          <div className="flex justify-between">
            <span>Cliente</span>
            <span className="font-medium text-gray-900">{draft.client_name}</span>
          </div>
          <div className="flex justify-between">
            <span>Evento</span>
            <span className="font-medium text-gray-900">{formatDateShort(draft.event_date)}</span>
          </div>
          <div className="flex justify-between">
            <span>Devolución</span>
            <span className="font-medium text-gray-900">{formatDateShort(draft.return_date)}</span>
          </div>
          {draft.event_address && (
            <div className="flex justify-between">
              <span>Dirección</span>
              <span className="font-medium text-gray-900 text-right max-w-[60%] leading-tight">{draft.event_address}</span>
            </div>
          )}
        </div>
      </div>
    </WizardShell>
  );
}

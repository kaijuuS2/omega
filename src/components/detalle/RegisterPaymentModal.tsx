'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { NumberInput } from '@/components/ui/NumberInput';
import { registerPayment } from '@/lib/mutations/payments';
import { queryKeys } from '@/lib/queries/keys';
import { PaymentMethod } from '@/lib/types/database';
import { formatGs } from '@/lib/utils/currency';
import { useToast } from '@/components/ui/Toast';

interface RegisterPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  rentalId: string;
  saldo: number;
}

const METHODS: { value: PaymentMethod; label: string }[] = [
  { value: 'efectivo', label: 'Efectivo' },
  { value: 'transferencia', label: 'Transferencia' },
  { value: 'qr', label: 'QR' },
];

export function RegisterPaymentModal({ isOpen, onClose, rentalId, saldo }: RegisterPaymentModalProps) {
  const [amount, setAmount] = useState(saldo);
  const [method, setMethod] = useState<PaymentMethod>('efectivo');
  const [notes, setNotes] = useState('');
  const qc = useQueryClient();
  const { showToast } = useToast();

  const mutation = useMutation({
    mutationFn: () => registerPayment({ rental_id: rentalId, amount, method, notes }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.rentals.detail(rentalId) });
      qc.invalidateQueries({ queryKey: queryKeys.rentals.active });
      qc.invalidateQueries({ queryKey: queryKeys.caja.daily(new Date().toISOString().split('T')[0]) });
      showToast('Pago registrado');
      onClose();
    },
    onError: () => showToast('Error al registrar el pago', 'error'),
  });

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Registrar cobro">
      <div className="space-y-4">
        <NumberInput
          label="Monto"
          value={amount}
          onChange={setAmount}
          max={saldo}
          min={1}
        />
        <p className="text-xs text-gray-500 -mt-2">Saldo pendiente: {formatGs(saldo)}</p>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Método de pago</label>
          <div className="grid grid-cols-3 gap-2">
            {METHODS.map(m => (
              <button
                key={m.value}
                onClick={() => setMethod(m.value)}
                className={`py-2.5 rounded-xl text-sm font-medium border-2 transition-colors ${
                  method === m.value
                    ? 'border-accent-500 bg-accent-50 text-accent-700'
                    : 'border-gray-100 bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Notas (opcional)</label>
          <input
            type="text"
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Observaciones..."
            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-accent-600"
          />
        </div>

        <Button
          fullWidth
          size="lg"
          onClick={() => mutation.mutate()}
          loading={mutation.isPending}
          disabled={amount <= 0 || amount > saldo}
        >
          Registrar {formatGs(amount)}
        </Button>
      </div>
    </Modal>
  );
}

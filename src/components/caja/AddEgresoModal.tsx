'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { NumberInput } from '@/components/ui/NumberInput';
import { addEgreso } from '@/lib/mutations/caja';
import { EGRESO_CATEGORIES } from '@/lib/validations/caja.schema';
import { queryKeys } from '@/lib/queries/keys';
import { useToast } from '@/components/ui/Toast';
import { todayStr } from '@/lib/utils/dates';

interface AddEgresoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddEgresoModal({ isOpen, onClose }: AddEgresoModalProps) {
  const [amount, setAmount] = useState(0);
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const qc = useQueryClient();
  const { showToast } = useToast();

  const mutation = useMutation({
    mutationFn: () => addEgreso({ amount, category, description }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.caja.daily(todayStr()) });
      showToast('Egreso registrado');
      onClose();
      setAmount(0);
      setCategory('');
      setDescription('');
    },
    onError: () => showToast('Error al registrar el egreso', 'error'),
  });

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Registrar egreso">
      <div className="space-y-4">
        <NumberInput
          label="Monto"
          value={amount}
          onChange={setAmount}
          min={1}
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Categoría</label>
          <div className="grid grid-cols-3 gap-2">
            {EGRESO_CATEGORIES.map(cat => (
              <button
                key={cat.value}
                onClick={() => setCategory(cat.value)}
                className={`py-2 rounded-xl text-xs font-medium border-2 transition-colors ${
                  category === cat.value
                    ? 'border-accent-500 bg-accent-50 text-accent-700'
                    : 'border-gray-100 bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
          <input
            type="text"
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Detalle del gasto..."
            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-accent-600"
          />
        </div>

        <Button
          fullWidth
          size="lg"
          onClick={() => mutation.mutate()}
          loading={mutation.isPending}
          disabled={amount <= 0 || !category}
        >
          Registrar egreso
        </Button>
      </div>
    </Modal>
  );
}

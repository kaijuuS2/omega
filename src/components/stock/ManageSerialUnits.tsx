'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, CheckCircle, XCircle } from 'lucide-react';
import { addSerialUnit, deleteSerialUnit } from '@/lib/mutations/products';
import { SerialUnitWithAvailability } from '@/lib/types/database';
import { queryKeys } from '@/lib/queries/keys';
import { useToast } from '@/components/ui/Toast';

interface ManageSerialUnitsProps {
  productId: string;
  serials: SerialUnitWithAvailability[];
}

export function ManageSerialUnits({ productId, serials }: ManageSerialUnitsProps) {
  const [newCode, setNewCode] = useState('');
  const [showInput, setShowInput] = useState(false);
  const qc = useQueryClient();
  const { showToast } = useToast();

  const addMutation = useMutation({
    mutationFn: () => addSerialUnit(productId, newCode.trim()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.stock.serials(productId) });
      qc.invalidateQueries({ queryKey: queryKeys.stock.product(productId) });
      qc.invalidateQueries({ queryKey: queryKeys.stock.all });
      showToast('Unidad agregada');
      setNewCode('');
      setShowInput(false);
    },
    onError: () => showToast('Error — verifique que el código no esté duplicado', 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteSerialUnit(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.stock.serials(productId) });
      qc.invalidateQueries({ queryKey: queryKeys.stock.all });
      showToast('Unidad desactivada');
    },
    onError: () => showToast('Error al desactivar la unidad', 'error'),
  });

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-700">
          Unidades serializadas ({serials.length})
        </h3>
        <button
          onClick={() => setShowInput(v => !v)}
          className="flex items-center gap-1 text-xs font-medium text-accent-600 hover:text-accent-700"
        >
          <Plus className="w-3.5 h-3.5" />
          Agregar
        </button>
      </div>

      {showInput && (
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={newCode}
            onChange={e => setNewCode(e.target.value)}
            placeholder="Ej: Mesa #11"
            autoFocus
            onKeyDown={e => e.key === 'Enter' && newCode.trim() && addMutation.mutate()}
            className="flex-1 px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-accent-600"
          />
          <button
            onClick={() => addMutation.mutate()}
            disabled={!newCode.trim() || addMutation.isPending}
            className="px-4 py-2 bg-accent-600 text-white rounded-xl text-sm font-medium disabled:opacity-50"
          >
            {addMutation.isPending ? '...' : 'Agregar'}
          </button>
        </div>
      )}

      <div className="space-y-2">
        {serials.map(unit => (
          <div key={unit.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
            <div className="flex items-center gap-2">
              {unit.is_available
                ? <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                : <XCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
              }
              <span className="text-sm font-medium text-gray-800">{unit.serial_code}</span>
              {!unit.is_available && (
                <span className="text-xs text-red-500">en uso</span>
              )}
            </div>
            {unit.is_available && (
              <button
                onClick={() => deleteMutation.mutate(unit.id)}
                disabled={deleteMutation.isPending}
                className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ))}
        {serials.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-2">Sin unidades registradas</p>
        )}
      </div>
    </div>
  );
}

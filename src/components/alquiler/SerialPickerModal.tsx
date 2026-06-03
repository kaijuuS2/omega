'use client';

import { useQuery } from '@tanstack/react-query';
import { CheckCircle } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { PageSpinner } from '@/components/ui/Spinner';
import { fetchSerialUnits } from '@/lib/queries/products';
import { queryKeys } from '@/lib/queries/keys';

interface SerialPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  productId: string;
  productName: string;
  quantity: number;
  selected: string[];
  onConfirm: (ids: string[]) => void;
}

export function SerialPickerModal({
  isOpen, onClose, productId, productName, quantity, selected, onConfirm
}: SerialPickerModalProps) {
  const { data: serials = [], isLoading } = useQuery({
    queryKey: queryKeys.stock.serials(productId),
    queryFn: () => fetchSerialUnits(productId),
    enabled: isOpen,
  });

  const available = serials.filter(s => s.is_available);

  function toggle(id: string) {
    const newSelected = selected.includes(id)
      ? selected.filter(s => s !== id)
      : selected.length < quantity
        ? [...selected, id]
        : selected;
    onConfirm(newSelected);
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Unidades — ${productName}`}>
      {isLoading ? <PageSpinner /> : (
        <div className="space-y-2">
          <p className="text-sm text-gray-500 mb-3">
            Seleccione {quantity} unidad{quantity > 1 ? 'es' : ''} ({selected.length}/{quantity} seleccionadas)
          </p>
          {available.map(unit => {
            const isSelected = selected.includes(unit.id);
            return (
              <button
                key={unit.id}
                onClick={() => toggle(unit.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border-2 transition-colors ${
                  isSelected ? 'border-accent-500 bg-accent-50' : 'border-gray-100 bg-white hover:bg-gray-50'
                }`}
              >
                <span className="text-sm font-medium text-gray-900">{unit.serial_code}</span>
                {isSelected && <CheckCircle className="w-5 h-5 text-accent-600" />}
              </button>
            );
          })}
          {available.length === 0 && (
            <p className="text-sm text-gray-500 text-center py-4">Sin unidades disponibles</p>
          )}
          <Button fullWidth onClick={onClose} className="mt-4">
            Confirmar selección
          </Button>
        </div>
      )}
    </Modal>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { NumberInput } from '@/components/ui/NumberInput';
import { createProduct, updateProduct } from '@/lib/mutations/products';
import { fetchCategories } from '@/lib/queries/products';
import { queryKeys } from '@/lib/queries/keys';
import { useToast } from '@/components/ui/Toast';
import { ProductWithStock } from '@/lib/types/database';

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  product?: ProductWithStock;
}

export function ProductFormModal({ isOpen, onClose, product }: ProductFormModalProps) {
  const isEdit = !!product;
  const qc = useQueryClient();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [precioBase, setPrecioBase] = useState(0);
  const [stockTotal, setStockTotal] = useState(1);
  const [isSerialized, setIsSerialized] = useState(false);

  useEffect(() => {
    if (product) {
      setName(product.name);
      setDescription(product.description ?? '');
      setCategoryId(product.category_id);
      setPrecioBase(product.precio_base);
      setStockTotal(product.stock_total);
      setIsSerialized(product.is_serialized);
    } else {
      setName('');
      setDescription('');
      setCategoryId('');
      setPrecioBase(0);
      setStockTotal(1);
      setIsSerialized(false);
    }
  }, [product, isOpen]);

  const { data: categories = [] } = useQuery({
    queryKey: queryKeys.categories.all,
    queryFn: fetchCategories,
    enabled: isOpen,
  });

  const mutation = useMutation({
    mutationFn: async () => {
      if (isEdit) {
        await updateProduct(product!.id, { name, description, category_id: categoryId, precio_base: precioBase, stock_total: stockTotal });
        return;
      }
      await createProduct({ name, description, category_id: categoryId, precio_base: precioBase, stock_total: stockTotal, is_serialized: isSerialized });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.stock.all });
      if (isEdit) qc.invalidateQueries({ queryKey: queryKeys.stock.product(product!.id) });
      showToast(isEdit ? 'Producto actualizado' : 'Producto creado');
      onClose();
    },
    onError: () => showToast('Error al guardar el producto', 'error'),
  });

  const canSave = name.trim() && categoryId && precioBase >= 0 && stockTotal >= 0;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Editar producto' : 'Nuevo producto'}>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nombre <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Ej: Silla Tiffany"
            autoFocus
            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-base focus:outline-none focus:ring-2 focus:ring-accent-600"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Categoría <span className="text-red-500">*</span>
          </label>
          <select
            value={categoryId}
            onChange={e => setCategoryId(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-base focus:outline-none focus:ring-2 focus:ring-accent-600 appearance-none"
          >
            <option value="">Seleccionar categoría...</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <NumberInput
          label="Precio base (Gs.)"
          value={precioBase}
          onChange={setPrecioBase}
          placeholder="Gs. 0"
          min={0}
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Stock total (unidades)
          </label>
          <input
            type="number"
            value={stockTotal}
            onChange={e => setStockTotal(Math.max(0, parseInt(e.target.value) || 0))}
            min={0}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-base focus:outline-none focus:ring-2 focus:ring-accent-600"
          />
        </div>

        {!isEdit && (
          <div>
            <label className="flex items-center gap-3 cursor-pointer">
              <div
                onClick={() => setIsSerialized(v => !v)}
                className={`w-12 h-6 rounded-full transition-colors flex-shrink-0 ${isSerialized ? 'bg-accent-600' : 'bg-gray-300'}`}
              >
                <div className={`w-5 h-5 bg-white rounded-full shadow mt-0.5 transition-transform ${isSerialized ? 'translate-x-6' : 'translate-x-0.5'}`} />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Artículo serializado</p>
                <p className="text-xs text-gray-500">Cada unidad tiene número propio (ej: Mesa #07)</p>
              </div>
            </label>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Descripción (opcional)</label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Detalles adicionales..."
            rows={2}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-accent-600 resize-none"
          />
        </div>

        <Button
          fullWidth
          size="lg"
          onClick={() => mutation.mutate()}
          loading={mutation.isPending}
          disabled={!canSave}
        >
          {isEdit ? 'Guardar cambios' : 'Crear producto'}
        </Button>
      </div>
    </Modal>
  );
}

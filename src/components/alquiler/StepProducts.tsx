'use client';

import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Plus, Minus, Trash2, ChevronRight, Package } from 'lucide-react';
import { useWizard } from './WizardContext';
import { WizardShell } from './WizardShell';
import { SerialPickerModal } from './SerialPickerModal';
import { NumberInput } from '@/components/ui/NumberInput';
import { EmptyState } from '@/components/ui/EmptyState';
import { fetchStock, fetchCategories } from '@/lib/queries/products';
import { queryKeys } from '@/lib/queries/keys';
import { ProductWithStock, DraftRentalItem } from '@/lib/types/database';
import { formatGs } from '@/lib/utils/currency';
import { CategoryFilter } from '@/components/stock/CategoryFilter';

interface StepProductsProps {
  onNext: () => void;
  onPrev: () => void;
}

export function StepProducts({ onNext, onPrev }: StepProductsProps) {
  const { draft, addItem, removeItem, updateItem } = useWizard();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [serialModal, setSerialModal] = useState<{ product: ProductWithStock } | null>(null);

  const { data: products = [] } = useQuery({
    queryKey: queryKeys.stock.all,
    queryFn: fetchStock,
  });
  const { data: categories = [] } = useQuery({
    queryKey: queryKeys.categories.all,
    queryFn: fetchCategories,
  });

  const available = useMemo(() =>
    products.filter(p => {
      const hasStock = p.is_serialized ? p.stock_disponible > 0 : p.stock_disponible > 0;
      const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase());
      const matchCat = !selectedCategory || p.category_id === selectedCategory;
      return hasStock && matchSearch && matchCat;
    }),
    [products, search, selectedCategory]
  );

  function getDraftItem(productId: string): DraftRentalItem | undefined {
    return draft.items.find(i => i.product.id === productId);
  }

  function handleAdd(product: ProductWithStock) {
    const existing = getDraftItem(product.id);
    if (existing) return;
    addItem({ product, quantity: 1, precio_cobrado: product.precio_base, serial_unit_ids: [] });
    if (product.is_serialized) {
      setSerialModal({ product });
    }
  }

  function handleQtyChange(productId: string, delta: number) {
    const item = getDraftItem(productId);
    if (!item) return;
    const newQty = item.quantity + delta;
    if (newQty <= 0) {
      removeItem(productId);
    } else {
      const max = item.product.stock_disponible;
      if (newQty > max) return;
      updateItem(productId, { quantity: newQty });
    }
  }

  const subtotal = draft.items.reduce((s, i) => s + i.quantity * i.precio_cobrado, 0);

  return (
    <>
      <WizardShell
        currentStep={2}
        onPrev={onPrev}
        onNext={draft.items.length > 0 ? onNext : undefined}
        isNextDisabled={draft.items.length === 0}
        nextLabel={`Siguiente — ${draft.items.length} ítem${draft.items.length !== 1 ? 's' : ''}`}
      >
        <div>
          {draft.items.length > 0 && (
            <div className="bg-accent-50 border-b border-accent-100 px-4 py-3">
              <p className="text-xs font-medium text-accent-700 mb-2">
                CARRITO ({draft.items.length} ítem{draft.items.length !== 1 ? 's' : ''})
              </p>
              <div className="space-y-2">
                {draft.items.map(item => (
                  <div key={item.product.id} className="bg-white rounded-xl p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-medium text-gray-900 flex-1 truncate">{item.product.name}</span>
                      <button onClick={() => removeItem(item.product.id)} className="text-red-400 hover:text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleQtyChange(item.product.id, -1)}
                          className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <input
                          type="number"
                          inputMode="numeric"
                          value={item.quantity}
                          min={1}
                          max={item.product.stock_disponible}
                          onChange={e => {
                            const v = parseInt(e.target.value) || 1;
                            const clamped = Math.min(Math.max(v, 1), item.product.stock_disponible);
                            updateItem(item.product.id, { quantity: clamped });
                          }}
                          className="w-10 text-sm font-bold text-center bg-gray-50 border border-gray-200 rounded-lg py-1 focus:outline-none focus:ring-1 focus:ring-gray-400"
                        />
                        <button
                          onClick={() => handleQtyChange(item.product.id, 1)}
                          disabled={item.quantity >= item.product.stock_disponible}
                          className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center disabled:opacity-40"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="flex-1">
                        <NumberInput
                          value={item.precio_cobrado}
                          onChange={v => updateItem(item.product.id, { precio_cobrado: v })}
                          className="py-1.5 text-sm"
                        />
                        {item.precio_cobrado !== item.product.precio_base && (
                          <p className="text-[10px] text-amber-600 mt-0.5">
                            Precio amigo (base: {formatGs(item.product.precio_base)})
                          </p>
                        )}
                      </div>
                      <span className="text-sm font-mono font-semibold text-gray-900 flex-shrink-0">
                        {formatGs(item.quantity * item.precio_cobrado)}
                      </span>
                    </div>
                    {item.product.is_serialized && (
                      <button
                        onClick={() => setSerialModal({ product: item.product })}
                        className="mt-2 text-xs text-accent-600 font-medium flex items-center gap-1"
                      >
                        {item.serial_unit_ids?.length
                          ? `${item.serial_unit_ids.length} unidades seleccionadas`
                          : 'Seleccionar unidades'}
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <p className="text-right text-sm font-mono font-bold text-accent-700 mt-2">
                Subtotal: {formatGs(subtotal)}
              </p>
            </div>
          )}

          <div className="px-4 py-3 bg-white border-b border-gray-100">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="search"
                placeholder="Buscar producto..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-accent-600"
              />
            </div>
          </div>

          <CategoryFilter categories={categories} selected={selectedCategory} onChange={setSelectedCategory} />

          <div className="px-4 py-3 space-y-2">
            {available.length === 0 ? (
              <EmptyState icon={Package} title="Sin productos disponibles" description="No hay stock disponible para los filtros seleccionados." />
            ) : (
              available.map(product => {
                const inCart = getDraftItem(product.id);
                return (
                  <div
                    key={product.id}
                    className={`flex items-center gap-3 bg-white rounded-xl px-4 py-3 border ${inCart ? 'border-accent-200' : 'border-gray-100'}`}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">{product.name}</p>
                      <p className="text-xs text-gray-500">
                        {formatGs(product.precio_base)} · {product.stock_disponible} disponibles
                      </p>
                    </div>
                    {inCart ? (
                      <button
                        onClick={() => removeItem(product.id)}
                        className="flex-shrink-0 w-8 h-8 rounded-full bg-accent-100 text-accent-600 flex items-center justify-center"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        onClick={() => handleAdd(product)}
                        className="flex-shrink-0 w-8 h-8 rounded-full bg-accent-600 text-white flex items-center justify-center hover:bg-accent-700"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </WizardShell>

      {serialModal && (
        <SerialPickerModal
          isOpen={true}
          onClose={() => setSerialModal(null)}
          productId={serialModal.product.id}
          productName={serialModal.product.name}
          quantity={getDraftItem(serialModal.product.id)?.quantity ?? 1}
          selected={getDraftItem(serialModal.product.id)?.serial_unit_ids ?? []}
          onConfirm={ids => updateItem(serialModal.product.id, { serial_unit_ids: ids })}
        />
      )}
    </>
  );
}

'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Package, Pencil, ToggleLeft, ToggleRight } from 'lucide-react';
import { queryKeys } from '@/lib/queries/keys';
import { fetchProduct, fetchSerialUnits } from '@/lib/queries/products';
import { updateProduct } from '@/lib/mutations/products';
import { PageHeader } from '@/components/layout/PageHeader';
import { StockBadge } from '@/components/stock/StockBadge';
import { ProductFormModal } from '@/components/stock/ProductFormModal';
import { ManageSerialUnits } from '@/components/stock/ManageSerialUnits';
import { Badge } from '@/components/ui/Badge';
import { PageSpinner } from '@/components/ui/Spinner';
import { Button } from '@/components/ui/Button';
import { formatGs } from '@/lib/utils/currency';
import { useToast } from '@/components/ui/Toast';

export default function ProductDetailPage({ params }: { params: { productId: string } }) {
  const [showEdit, setShowEdit] = useState(false);
  const qc = useQueryClient();
  const { showToast } = useToast();

  const { data: product, isLoading } = useQuery({
    queryKey: queryKeys.stock.product(params.productId),
    queryFn: () => fetchProduct(params.productId),
  });

  const { data: serials = [] } = useQuery({
    queryKey: queryKeys.stock.serials(params.productId),
    queryFn: () => fetchSerialUnits(params.productId),
    enabled: product?.is_serialized === true,
  });

  const toggleActiveMutation = useMutation({
    mutationFn: () => updateProduct(params.productId, { is_active: !product?.is_active }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.stock.product(params.productId) });
      qc.invalidateQueries({ queryKey: queryKeys.stock.all });
      showToast(product?.is_active ? 'Producto desactivado' : 'Producto activado');
    },
    onError: () => showToast('Error al cambiar estado', 'error'),
  });

  if (isLoading) return <PageSpinner />;
  if (!product) return null;

  return (
    <div>
      <PageHeader
        title={product.name}
        backHref="/stock"
        action={
          <button
            onClick={() => setShowEdit(true)}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200"
          >
            <Pencil className="w-4 h-4" />
          </button>
        }
      />

      <div className="px-4 pt-4 space-y-4 pb-6">
        {/* Header card */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center flex-shrink-0">
              {product.image_url ? (
                <img src={product.image_url} alt={product.name} className="w-full h-full object-cover rounded-2xl" />
              ) : (
                <Package className="w-8 h-8 text-gray-400" />
              )}
            </div>
            <div className="flex-1">
              <h2 className="font-bold text-gray-900 text-lg leading-tight mb-1.5">{product.name}</h2>
              <div className="flex flex-wrap gap-1.5">
                <StockBadge product={product} />
                {!product.is_active && <Badge color="red">Inactivo</Badge>}
              </div>
              {product.description && (
                <p className="text-sm text-gray-500 mt-2">{product.description}</p>
              )}
            </div>
          </div>
        </div>

        {/* Stock numbers */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-900 mb-4">Disponibilidad</h3>
          <div className="grid grid-cols-3 gap-3 text-center mb-4">
            <div>
              <p className="text-3xl font-bold text-accent-600">{product.stock_disponible}</p>
              <p className="text-xs text-gray-500 mt-0.5">Disponibles</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-amber-600">{product.stock_en_uso}</p>
              <p className="text-xs text-gray-500 mt-0.5">En uso</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-gray-700">{product.stock_total}</p>
              <p className="text-xs text-gray-500 mt-0.5">Total</p>
            </div>
          </div>
          <div className="bg-gray-100 rounded-full h-2 overflow-hidden">
            <div
              className="h-full bg-accent-600 rounded-full transition-all"
              style={{ width: `${product.stock_total > 0 ? (product.stock_disponible / product.stock_total) * 100 : 0}%` }}
            />
          </div>
        </div>

        {/* Price */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-900 mb-1">Precio base</h3>
          <p className="text-2xl font-mono font-bold text-gray-900">{formatGs(product.precio_base)}</p>
          <p className="text-xs text-gray-500 mt-1">por unidad / por evento</p>
        </div>

        {/* Serial units management */}
        {product.is_serialized && (
          <ManageSerialUnits productId={params.productId} serials={serials} />
        )}

        {/* Activate/deactivate */}
        <button
          onClick={() => toggleActiveMutation.mutate()}
          disabled={toggleActiveMutation.isPending}
          className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl border transition-colors ${
            product.is_active
              ? 'border-red-100 bg-red-50 text-red-600 hover:bg-red-100'
              : 'border-green-100 bg-green-50 text-green-600 hover:bg-green-100'
          }`}
        >
          <span className="text-sm font-medium">
            {product.is_active ? 'Desactivar producto' : 'Activar producto'}
          </span>
          {product.is_active
            ? <ToggleRight className="w-5 h-5" />
            : <ToggleLeft className="w-5 h-5" />
          }
        </button>
      </div>

      <ProductFormModal
        isOpen={showEdit}
        onClose={() => setShowEdit(false)}
        product={product}
      />
    </div>
  );
}

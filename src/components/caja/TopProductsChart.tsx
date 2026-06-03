import { TopProduct } from '@/lib/types/database';
import { formatGs } from '@/lib/utils/currency';

export function TopProductsChart({ products, loading }: { products: TopProduct[]; loading: boolean }) {
  if (loading) {
    return <div className="h-48 bg-gray-100 rounded-2xl animate-pulse" />;
  }
  if (!products.length) return null;

  const maxIngresos = Math.max(...products.map(p => p.total_ingresos));

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">Top 5 productos del mes</h3>
      <div className="space-y-3">
        {products.map((p, idx) => (
          <div key={p.product_id}>
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xs font-bold text-gray-400 w-4">{idx + 1}</span>
                <span className="text-sm text-gray-900 truncate">{p.product_name}</span>
              </div>
              <div className="text-right flex-shrink-0 ml-2">
                <p className="text-xs font-mono font-semibold text-accent-600">{formatGs(p.total_ingresos)}</p>
                <p className="text-[10px] text-gray-400">{p.total_unidades} unid.</p>
              </div>
            </div>
            <div className="bg-gray-100 rounded-full h-1.5 overflow-hidden">
              <div
                className="h-full bg-accent-500 rounded-full transition-all"
                style={{ width: `${(p.total_ingresos / maxIngresos) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

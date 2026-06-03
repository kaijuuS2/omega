import Link from 'next/link';
import { Package } from 'lucide-react';
import { ProductWithStock } from '@/lib/types/database';
import { StockBadge, getStockColor } from './StockBadge';
import { formatGs } from '@/lib/utils/currency';

interface ProductCardProps {
  product: ProductWithStock;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Link href={`/stock/${product.id}`} className="block">
      <div className={`bg-white rounded-2xl border-2 ${getStockColor(product)} p-4 active:scale-[0.98] transition-transform`}>
        <div className="flex flex-col items-center text-center gap-2">
          <div className="w-14 h-14 rounded-xl bg-gray-100 flex items-center justify-center">
            {product.image_url ? (
              <img src={product.image_url} alt={product.name} className="w-full h-full object-cover rounded-xl" />
            ) : (
              <Package className="w-7 h-7 text-gray-400" />
            )}
          </div>

          <div className="w-full">
            <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 leading-tight mb-1">
              {product.name}
            </h3>
            <StockBadge product={product} />
          </div>

          <div className="w-full pt-2 border-t border-gray-50">
            {product.is_serialized ? (
              <div className="text-xs text-gray-500">
                <span className="font-bold text-accent-600 text-sm">{product.stock_disponible}</span>
                <span>/{product.stock_total} disponibles</span>
              </div>
            ) : (
              <div className="text-xs text-gray-500">
                <span className="font-bold text-accent-600 text-sm">{product.stock_disponible}</span>
                <span>/{product.stock_total}</span>
              </div>
            )}
            <p className="text-xs font-mono text-gray-600 mt-0.5">{formatGs(product.precio_base)}</p>
          </div>
        </div>
      </div>
    </Link>
  );
}

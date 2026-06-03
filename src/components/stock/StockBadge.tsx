import { Badge } from '@/components/ui/Badge';
import { ProductWithStock } from '@/lib/types/database';

export function StockBadge({ product }: { product: ProductWithStock }) {
  if (product.is_serialized) {
    return <Badge color="blue">Serializado</Badge>;
  }
  if (product.stock_disponible === 0) {
    return <Badge color="red">Sin stock</Badge>;
  }
  const ratio = product.stock_disponible / product.stock_total;
  if (ratio < 0.2) {
    return <Badge color="yellow">Stock bajo</Badge>;
  }
  return <Badge color="green">Disponible</Badge>;
}

export function getStockColor(product: ProductWithStock): string {
  if (product.is_serialized) return 'border-blue-200';
  if (product.stock_disponible === 0) return 'border-red-200';
  const ratio = product.stock_disponible / product.stock_total;
  if (ratio < 0.2) return 'border-amber-200';
  return 'border-green-200';
}

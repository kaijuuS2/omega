'use client';

import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Plus } from 'lucide-react';
import { queryKeys } from '@/lib/queries/keys';
import { fetchStock, fetchCategories } from '@/lib/queries/products';
import { CategoryFilter } from '@/components/stock/CategoryFilter';
import { ProductCard } from '@/components/stock/ProductCard';
import { ProductFormModal } from '@/components/stock/ProductFormModal';
import { PageHeader } from '@/components/layout/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { Package } from 'lucide-react';

export default function StockPage() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const { data: products = [], isLoading } = useQuery({
    queryKey: queryKeys.stock.all,
    queryFn: fetchStock,
  });

  const { data: categories = [] } = useQuery({
    queryKey: queryKeys.categories.all,
    queryFn: fetchCategories,
  });

  const filtered = useMemo(() => {
    return products.filter(p => {
      const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase());
      const matchCat = !selectedCategory || p.category_id === selectedCategory;
      return matchSearch && matchCat;
    });
  }, [products, search, selectedCategory]);

  return (
    <div>
      <PageHeader
        title="Stock"
        subtitle={`${products.length} producto${products.length !== 1 ? 's' : ''}`}
      />

      <div className="bg-white border-b border-gray-100">
        <div className="px-4 py-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="search"
              placeholder="Buscar producto..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-accent-600"
            />
          </div>
        </div>
        <CategoryFilter
          categories={categories}
          selected={selectedCategory}
          onChange={setSelectedCategory}
        />
      </div>

      <div className="px-4 pt-4">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-44 bg-gray-100 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Package}
            title="Sin productos"
            description={search ? 'No hay resultados para tu búsqueda.' : 'Toca "Nuevo" para agregar tu primer producto.'}
            action={
              !search && (
                <Button onClick={() => setShowCreate(true)}>
                  <Plus className="w-4 h-4 mr-1" />
                  Nuevo producto
                </Button>
              )
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filtered.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

      {/* FAB centrado sobre la barra de navegación */}
      <button
        onClick={() => setShowCreate(true)}
        className="fixed bottom-24 left-1/2 -translate-x-1/2 z-30 w-14 h-14 bg-accent-600 hover:bg-accent-700 active:scale-95 text-white rounded-full shadow-lg flex items-center justify-center transition-all"
        aria-label="Nuevo producto"
      >
        <Plus className="w-6 h-6" />
      </button>

      <ProductFormModal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
      />
    </div>
  );
}

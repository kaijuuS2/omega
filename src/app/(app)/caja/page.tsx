'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { queryKeys } from '@/lib/queries/keys';
import { fetchMonthlySummary, fetchDailyCaja, fetchTopProducts } from '@/lib/queries/caja';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/Button';
import { MonthlySummaryCard } from '@/components/caja/MonthlySummaryCard';
import { TopProductsChart } from '@/components/caja/TopProductsChart';
import { AddEgresoModal } from '@/components/caja/AddEgresoModal';
import { formatGs } from '@/lib/utils/currency';
import { currentMonthStr, todayStr, formatMonthLabel, formatDateShort } from '@/lib/utils/dates';
import { EGRESO_CATEGORIES } from '@/lib/validations/caja.schema';

export default function CajaPage() {
  const [showEgreso, setShowEgreso] = useState(false);
  const month = currentMonthStr();
  const today = todayStr();

  const { data: monthly, isLoading: loadingMonthly } = useQuery({
    queryKey: queryKeys.caja.monthly(month),
    queryFn: () => fetchMonthlySummary(month),
  });

  const { data: daily, isLoading: loadingDaily } = useQuery({
    queryKey: queryKeys.caja.daily(today),
    queryFn: () => fetchDailyCaja(today),
  });

  const { data: topProducts = [], isLoading: loadingTop } = useQuery({
    queryKey: queryKeys.caja.top(month),
    queryFn: () => fetchTopProducts(month),
  });

  const egresosOfDay = daily?.entries.filter(e => e.type === 'egreso') ?? [];

  function getCategoryLabel(value: string) {
    return EGRESO_CATEGORIES.find(c => c.value === value)?.label ?? value;
  }

  return (
    <div>
      <PageHeader
        title="Caja"
        subtitle={formatMonthLabel(month)}
        action={
          <Button size="sm" onClick={() => setShowEgreso(true)}>
            <Plus className="w-4 h-4 mr-1" />
            Egreso
          </Button>
        }
      />

      <div className="px-4 pt-4 space-y-4 pb-6">
        <MonthlySummaryCard data={monthly} loading={loadingMonthly} />

        <div className="bg-white rounded-2xl border border-gray-100 p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Flujo de hoy</h3>
          {loadingDaily ? (
            <div className="h-24 bg-gray-100 rounded-xl animate-pulse" />
          ) : (
            <>
              <div className="grid grid-cols-3 gap-2 mb-4">
                <div className="text-center bg-green-50 rounded-xl p-2">
                  <TrendingUp className="w-4 h-4 text-green-600 mx-auto mb-1" />
                  <p className="text-xs text-green-600">Ingresos</p>
                  <p className="text-sm font-mono font-bold text-green-700">{formatGs(daily?.ingresos ?? 0)}</p>
                </div>
                <div className="text-center bg-red-50 rounded-xl p-2">
                  <TrendingDown className="w-4 h-4 text-red-600 mx-auto mb-1" />
                  <p className="text-xs text-red-600">Egresos</p>
                  <p className="text-sm font-mono font-bold text-red-700">{formatGs(daily?.egresos ?? 0)}</p>
                </div>
                <div className={`text-center rounded-xl p-2 ${(daily?.balance ?? 0) >= 0 ? 'bg-accent-50' : 'bg-orange-50'}`}>
                  <Minus className={`w-4 h-4 mx-auto mb-1 ${(daily?.balance ?? 0) >= 0 ? 'text-accent-600' : 'text-orange-600'}`} />
                  <p className={`text-xs ${(daily?.balance ?? 0) >= 0 ? 'text-accent-600' : 'text-orange-600'}`}>Balance</p>
                  <p className={`text-sm font-mono font-bold ${(daily?.balance ?? 0) >= 0 ? 'text-accent-700' : 'text-orange-700'}`}>
                    {formatGs(daily?.balance ?? 0)}
                  </p>
                </div>
              </div>

              {egresosOfDay.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-gray-500 mb-2">EGRESOS DEL DÍA</p>
                  <div className="space-y-1.5">
                    {egresosOfDay.map(e => (
                      <div key={e.id} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
                        <div>
                          <p className="text-sm text-gray-900">{getCategoryLabel(e.category)}</p>
                          {e.description && <p className="text-xs text-gray-500">{e.description}</p>}
                        </div>
                        <span className="text-sm font-mono font-semibold text-red-600">
                          -{formatGs(e.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        <TopProductsChart products={topProducts} loading={loadingTop} />
      </div>

      <AddEgresoModal isOpen={showEgreso} onClose={() => setShowEgreso(false)} />
    </div>
  );
}

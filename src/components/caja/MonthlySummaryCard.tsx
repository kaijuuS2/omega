import { TrendingUp, TrendingDown, Clock, BarChart3 } from 'lucide-react';
import { formatGs } from '@/lib/utils/currency';
import { MonthlySummary } from '@/lib/queries/caja';

export function MonthlySummaryCard({ data, loading }: { data?: MonthlySummary; loading: boolean }) {
  if (loading) {
    return <div className="h-56 bg-gray-100 rounded-2xl animate-pulse" />;
  }
  if (!data) return null;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      <div className="bg-gray-50 border-b border-gray-100 px-4 py-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-gray-500" />
          <span className="text-sm font-semibold text-gray-700">Análisis del mes</span>
        </div>
      </div>
      <div className="p-4 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <StatBox
            icon={BarChart3}
            label="Generado"
            value={formatGs(data.totalGenerado)}
            color="text-gray-900"
          />
          <StatBox
            icon={TrendingUp}
            label="Cobrado"
            value={formatGs(data.totalCobrado)}
            color="text-green-600"
          />
          <StatBox
            icon={Clock}
            label="Pendiente"
            value={formatGs(data.totalPendiente)}
            color="text-red-600"
          />
          <StatBox
            icon={TrendingDown}
            label="Alquileres"
            value={String(data.cantidadAlquileres)}
            color="text-gray-700"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>Tasa de cobro</span>
            <span className="font-semibold text-gray-700">{data.tasaCobro}%</span>
          </div>
          <div className="bg-gray-100 rounded-full h-2 overflow-hidden">
            <div
              className="h-full bg-green-500 rounded-full transition-all"
              style={{ width: `${data.tasaCobro}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatBox({ icon: Icon, label, value, color }: {
  icon: any; label: string; value: string; color: string;
}) {
  return (
    <div className="bg-gray-50 rounded-xl p-3">
      <div className="flex items-center gap-1.5 mb-1">
        <Icon className={`w-3.5 h-3.5 ${color}`} />
        <span className="text-xs text-gray-500">{label}</span>
      </div>
      <p className={`text-sm font-mono font-bold ${color} leading-tight`}>{value}</p>
    </div>
  );
}

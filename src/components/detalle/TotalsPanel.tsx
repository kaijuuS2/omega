import { formatGs } from '@/lib/utils/currency';

interface TotalsPanelProps {
  subtotal: number;
  flete: number;
  sena: number;
  total: number;
  totalPagado: number;
  saldo: number;
}

export function TotalsPanel({ subtotal, flete, sena, total, totalPagado, saldo }: TotalsPanelProps) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
        <h3 className="text-sm font-semibold text-gray-700">Resumen financiero</h3>
      </div>
      <div className="p-4 space-y-2">
        <Row label="Subtotal" value={formatGs(subtotal)} />
        <Row label="+ Flete" value={formatGs(flete)} />
        <Row label="− Seña" value={formatGs(sena)} muted />
        <div className="border-t border-gray-100 pt-2 mt-2">
          <Row label="Total" value={formatGs(total)} bold />
          <Row label="Pagado" value={formatGs(totalPagado)} color="text-green-600" />
        </div>
        <div className={`flex justify-between items-center pt-2 border-t border-gray-100 ${saldo > 0 ? 'text-red-600' : 'text-green-600'}`}>
          <span className="text-sm font-bold">Saldo pendiente</span>
          <span className="font-mono font-bold text-lg">{formatGs(Math.max(saldo, 0))}</span>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, bold, muted, color }: {
  label: string; value: string; bold?: boolean; muted?: boolean; color?: string
}) {
  return (
    <div className="flex justify-between items-center">
      <span className={`text-sm ${muted ? 'text-gray-400' : 'text-gray-600'}`}>{label}</span>
      <span className={`font-mono text-sm ${bold ? 'font-bold text-gray-900' : ''} ${color ?? ''} ${muted ? 'text-gray-400' : ''}`}>
        {value}
      </span>
    </div>
  );
}

interface SemaforoHeaderProps {
  counts: { red: number; yellow: number; green: number };
  loading?: boolean;
}

export function SemaforoHeader({ counts, loading }: SemaforoHeaderProps) {
  const total = counts.red + counts.yellow + counts.green;

  if (loading) {
    return (
      <div className="bg-white border-b border-gray-100 px-4 py-3">
        <div className="flex gap-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="flex-1 h-14 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const items = [
    { color: 'red' as const,    dot: 'bg-red-500',    bg: 'bg-red-50',    text: 'text-red-700',   label: 'Urgentes',   count: counts.red },
    { color: 'yellow' as const, dot: 'bg-amber-500',  bg: 'bg-amber-50',  text: 'text-amber-700', label: 'Hoy/Mañana', count: counts.yellow },
    { color: 'green' as const,  dot: 'bg-green-500',  bg: 'bg-green-50',  text: 'text-green-700', label: 'Activos',    count: counts.green },
  ];

  return (
    <div className="bg-white border-b border-gray-100 px-4 pt-3 pb-3">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-gray-500">ALQUILERES ACTIVOS</span>
        <span className="text-xs font-semibold text-gray-700">{total} total</span>
      </div>
      <div className="flex gap-2">
        {items.map(item => (
          <div key={item.color} className={`flex-1 ${item.bg} rounded-xl px-3 py-2`}>
            <div className="flex items-center gap-1.5 mb-0.5">
              <div className={`w-2 h-2 rounded-full ${item.dot}`} />
              <span className={`text-xs font-medium ${item.text}`}>{item.label}</span>
            </div>
            <span className={`text-2xl font-bold ${item.text}`}>{item.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

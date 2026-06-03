import Link from 'next/link';
import { MessageCircle, MapPin, Calendar } from 'lucide-react';
import { RentalWithClient, SemaforoColor } from '@/lib/types/database';
import { Badge } from '@/components/ui/Badge';
import { formatGs } from '@/lib/utils/currency';
import { formatDate } from '@/lib/utils/dates';
import { semaforoConfig } from '@/lib/utils/semaforo';

interface RentalCardProps {
  rental: RentalWithClient;
  color: SemaforoColor;
  onWhatsApp: () => void;
}

const statusColors: Record<string, 'gray' | 'blue' | 'purple' | 'green'> = {
  Pendiente: 'gray',
  Entregado: 'blue',
  Retornado: 'purple',
  Completado: 'green',
};

export function RentalCard({ rental, color, onWhatsApp }: RentalCardProps) {
  const config = semaforoConfig[color];
  const client = rental.clients;

  return (
    <Link href={`/alquiler/${rental.id}`} className="block">
      <div className={`bg-white rounded-2xl border-l-4 border border-gray-100 ${config.border} shadow-sm overflow-hidden active:scale-[0.99] transition-transform`}>
        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 truncate">{client.full_name}</h3>
              <div className="flex items-center gap-1 mt-0.5">
                <Calendar className="w-3 h-3 text-gray-400 flex-shrink-0" />
                <span className="text-xs text-gray-500">{formatDate(rental.event_date)}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Badge color={statusColors[rental.status] ?? 'gray'}>{rental.status}</Badge>
            </div>
          </div>

          {rental.event_address && (
            <div className="flex items-start gap-1 mb-3">
              <MapPin className="w-3 h-3 text-gray-400 mt-0.5 flex-shrink-0" />
              <span className="text-xs text-gray-500 line-clamp-1">{rental.event_address}</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-gray-50">
            <div>
              <p className="text-xs text-gray-500">Saldo pendiente</p>
              <p className={`font-mono font-bold text-base ${rental.saldo > 0 ? 'text-red-600' : 'text-green-600'}`}>
                {formatGs(Math.max(rental.saldo, 0))}
              </p>
            </div>
            {(client.whatsapp || client.phone) && (
              <button
                onClick={e => { e.preventDefault(); onWhatsApp(); }}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-green-100 text-green-600 hover:bg-green-200 active:scale-95 transition-all"
              >
                <MessageCircle className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

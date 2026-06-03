'use client';

import { useQuery } from '@tanstack/react-query';
import { LogOut, CalendarCheck } from 'lucide-react';
import { queryKeys } from '@/lib/queries/keys';
import { fetchActiveRentals } from '@/lib/queries/rentals';
import { getRentalColor, getSemaforoCounts } from '@/lib/utils/semaforo';
import { buildWhatsAppUrl } from '@/lib/utils/whatsapp';
import { SemaforoHeader } from '@/components/inicio/SemaforoHeader';
import { RentalCard } from '@/components/inicio/RentalCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageHeader } from '@/components/layout/PageHeader';
import { useAuth } from '@/providers/AuthProvider';
import { RentalWithClient, SemaforoColor } from '@/lib/types/database';

const COLOR_ORDER: Record<SemaforoColor, number> = { red: 0, yellow: 1, green: 2 };

export default function InicioPage() {
  const { signOut } = useAuth();
  const { data: rentals = [], isLoading } = useQuery({
    queryKey: queryKeys.rentals.active,
    queryFn: fetchActiveRentals,
  });

  const sorted = [...rentals].sort((a, b) => {
    const ca = getRentalColor(a);
    const cb = getRentalColor(b);
    if (COLOR_ORDER[ca] !== COLOR_ORDER[cb]) return COLOR_ORDER[ca] - COLOR_ORDER[cb];
    return a.event_date.localeCompare(b.event_date);
  });

  const counts = getSemaforoCounts(rentals);

  function handleWhatsApp(rental: RentalWithClient) {
    const phone = rental.clients.whatsapp || rental.clients.phone;
    if (!phone) return;
    const url = buildWhatsAppUrl(phone, rental, rental.clients);
    window.open(url, '_blank');
  }

  return (
    <div>
      <PageHeader
        title="OMEGA"
        subtitle="Alquileres activos"
        action={
          <button
            onClick={signOut}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-100 text-gray-500 hover:bg-red-50 hover:text-red-500 transition-colors"
            aria-label="Cerrar sesión"
          >
            <LogOut className="w-4 h-4" />
          </button>
        }
      />
      <SemaforoHeader counts={counts} loading={isLoading} />

      <div className="px-4 pt-4 pb-2">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-28 bg-gray-100 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : sorted.length === 0 ? (
          <EmptyState
            icon={CalendarCheck}
            title="Sin alquileres activos"
            description="Los alquileres activos aparecerán aquí ordenados por urgencia."
          />
        ) : (
          <div className="space-y-3">
            {sorted.map(rental => (
              <RentalCard
                key={rental.id}
                rental={rental}
                color={getRentalColor(rental)}
                onWhatsApp={() => handleWhatsApp(rental)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

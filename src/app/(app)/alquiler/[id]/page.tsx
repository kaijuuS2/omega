'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MessageCircle, DollarSign, Calendar, MapPin, User, Package, Clock, Share2 } from 'lucide-react';
import { queryKeys } from '@/lib/queries/keys';
import { fetchRentalDetail } from '@/lib/queries/rentals';
import { advanceRentalStatus } from '@/lib/mutations/rentals';
import { PageHeader } from '@/components/layout/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { PageSpinner } from '@/components/ui/Spinner';
import { TotalsPanel } from '@/components/detalle/TotalsPanel';
import { StatusStepper } from '@/components/detalle/StatusStepper';
import { RegisterPaymentModal } from '@/components/detalle/RegisterPaymentModal';
import { ShareButton } from '@/components/detalle/ShareButton';
import { formatGs } from '@/lib/utils/currency';
import { formatDate, formatDateShort } from '@/lib/utils/dates';
import { buildWhatsAppUrl } from '@/lib/utils/whatsapp';
import { useToast } from '@/components/ui/Toast';
import { RentalStatus } from '@/lib/types/database';

const STATUS_COLORS: Record<string, 'gray' | 'blue' | 'purple' | 'green' | 'red'> = {
  Pendiente: 'gray', Entregado: 'blue', Retornado: 'purple', Completado: 'green', Cancelado: 'red',
};

export default function RentalDetailPage({ params }: { params: { id: string } }) {
  const [showPayment, setShowPayment] = useState(false);
  const qc = useQueryClient();
  const { showToast } = useToast();

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.rentals.detail(params.id),
    queryFn: () => fetchRentalDetail(params.id),
  });

  const advanceMutation = useMutation({
    mutationFn: () => advanceRentalStatus(params.id, data!.rental.status as RentalStatus),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.rentals.detail(params.id) });
      qc.invalidateQueries({ queryKey: queryKeys.rentals.active });
      showToast('Estado actualizado');
    },
    onError: () => showToast('Error al actualizar el estado', 'error'),
  });

  if (isLoading) return <PageSpinner />;
  if (!data) return null;

  const { rental, items, payments } = data;
  const client = (rental as any).clients;

  function handleWhatsApp() {
    const phone = client?.whatsapp || client?.phone;
    if (!phone) return;
    window.open(buildWhatsAppUrl(phone, rental, client), '_blank');
  }

  return (
    <div>
      <PageHeader
        title={client?.full_name ?? 'Alquiler'}
        backHref="/inicio"
        subtitle={`Evento: ${formatDate(rental.event_date)}`}
        action={
          (client?.whatsapp || client?.phone) && (
            <button
              onClick={handleWhatsApp}
              className="w-9 h-9 flex items-center justify-center rounded-full bg-green-100 text-green-600"
            >
              <MessageCircle className="w-5 h-5" />
            </button>
          )
        }
      />

      <div className="px-4 pt-4 space-y-4 pb-6">
        <div className="flex items-center gap-2">
          <Badge color={STATUS_COLORS[rental.status] ?? 'gray'} size="md">{rental.status}</Badge>
          {rental.saldo > 0 && (
            <span className="text-sm font-mono font-semibold text-red-600">
              Saldo: {formatGs(rental.saldo)}
            </span>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-4 space-y-3">
          <InfoRow icon={User} label="Cliente" value={client?.full_name ?? '—'} />
          {client?.phone && <InfoRow icon={MessageCircle} label="Teléfono" value={client.phone} />}
          <InfoRow icon={Calendar} label="Evento" value={formatDateShort(rental.event_date)} />
          <InfoRow icon={Calendar} label="Devolución" value={formatDateShort(rental.return_date)} />
          {rental.event_address && <InfoRow icon={MapPin} label="Dirección" value={rental.event_address} />}
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <Package className="w-4 h-4" /> Productos ({items.length})
          </h3>
          <div className="space-y-2">
            {items.map(item => (
              <div key={item.id} className="flex items-center justify-between text-sm">
                <div>
                  <span className="font-medium text-gray-900">{item.quantity}× {(item as any).products?.name}</span>
                  {item.precio_cobrado !== item.precio_base && (
                    <span className="text-xs text-amber-600 ml-1">(precio amigo)</span>
                  )}
                </div>
                <span className="font-mono text-gray-700">{formatGs(item.subtotal)}</span>
              </div>
            ))}
          </div>
        </div>

        <TotalsPanel
          subtotal={rental.subtotal}
          flete={rental.flete}
          sena={rental.sena}
          total={rental.total}
          totalPagado={rental.total_pagado}
          saldo={rental.saldo}
        />

        <StatusStepper
          status={rental.status as RentalStatus}
          onAdvance={() => advanceMutation.mutate()}
          isLoading={advanceMutation.isPending}
        />

        <ShareButton rental={rental} client={client} items={items} />

        {rental.saldo > 0 && rental.status !== 'Cancelado' && (
          <Button fullWidth size="lg" onClick={() => setShowPayment(true)}>
            <DollarSign className="w-4 h-4 mr-1" />
            Registrar cobro
          </Button>
        )}

        {payments.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4" /> Historial de pagos
            </h3>
            <div className="space-y-2">
              {payments.map(payment => (
                <div key={payment.id} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{formatGs(payment.amount)}</p>
                    <p className="text-xs text-gray-500 capitalize">{payment.method} · {formatDateShort(payment.paid_at.split('T')[0])}</p>
                  </div>
                  {payment.notes && (
                    <p className="text-xs text-gray-400 max-w-[40%] text-right">{payment.notes}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <RegisterPaymentModal
        isOpen={showPayment}
        onClose={() => setShowPayment(false)}
        rentalId={params.id}
        saldo={rental.saldo}
      />
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-sm font-medium text-gray-900 break-words">{value}</p>
      </div>
    </div>
  );
}

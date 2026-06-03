import { forwardRef } from 'react';
import { Rental, Client, RentalItemWithProduct } from '@/lib/types/database';
import { formatGs } from '@/lib/utils/currency';
import { formatDate, formatDateShort } from '@/lib/utils/dates';

interface PedidoReceiptProps {
  rental: Rental;
  client: Client;
  items: RentalItemWithProduct[];
}

const STATUS_LABELS: Record<string, string> = {
  Pendiente: 'Pendiente', Entregado: 'Entregado',
  Retornado: 'Retornado', Completado: 'Completado', Cancelado: 'Cancelado',
};
const STATUS_COLORS: Record<string, string> = {
  Pendiente: '#F59E0B', Entregado: '#3B82F6',
  Retornado: '#8B5CF6', Completado: '#10B981', Cancelado: '#EF4444',
};

export const PedidoReceipt = forwardRef<HTMLDivElement, PedidoReceiptProps>(
  ({ rental, client, items }, ref) => {
    const today = formatDateShort(new Date().toISOString().split('T')[0]);
    const statusColor = STATUS_COLORS[rental.status] ?? '#6B7280';

    return (
      <div
        ref={ref}
        style={{
          width: '360px',
          backgroundColor: '#ffffff',
          fontFamily: 'Arial, Helvetica, sans-serif',
          fontSize: '13px',
          color: '#111827',
          overflow: 'hidden',
          // Sin borderRadius para que la imagen quede con bordes rectos
        }}
      >
        {/* Header negro, esquinas rectas */}
        <div style={{ backgroundColor: '#111827', padding: '18px 20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Logo — textAlign+lineHeight más fiable que flex en html2canvas */}
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            backgroundColor: '#2563EB',
            textAlign: 'center',
            lineHeight: '36px',
            flexShrink: 0,
          }}>
            <span style={{ color: '#fff', fontWeight: 'bold', fontSize: '22px', verticalAlign: 'middle' }}>Ω</span>
          </div>
          <div>
            <div style={{ color: '#fff', fontWeight: 'bold', fontSize: '15px' }}>OMEGA Alquileres</div>
            <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '11px' }}>Comprobante de pedido</div>
          </div>
        </div>

        {/* Estado + fecha */}
        <div style={{
          padding: '10px 20px',
          backgroundColor: '#F9FAFB',
          borderBottom: '1px solid #E5E7EB',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <span style={{
            padding: '3px 10px',
            borderRadius: '99px',
            border: `1.5px solid ${statusColor}`,
            color: statusColor,
            fontWeight: 'bold',
            fontSize: '12px',
          }}>
            {STATUS_LABELS[rental.status] ?? rental.status}
          </span>
          <span style={{ color: '#9CA3AF', fontSize: '11px' }}>{today}</span>
        </div>

        {/* Cliente y fechas */}
        <div style={{ padding: '14px 20px', borderBottom: '1px solid #F3F4F6' }}>
          <SectionTitle>CLIENTE</SectionTitle>
          <Row label="Nombre" value={client.full_name} bold />
          {client.phone && <Row label="Teléfono" value={client.phone} />}
          <Row label="Evento" value={formatDate(rental.event_date)} />
          <Row label="Devolución" value={formatDateShort(rental.return_date)} />
          {rental.event_address && <Row label="Dirección" value={rental.event_address} />}
        </div>

        {/* Productos */}
        <div style={{ padding: '14px 20px', borderBottom: '1px solid #F3F4F6' }}>
          <SectionTitle>PRODUCTOS</SectionTitle>
          {items.map((item) => {
            const name = (item as any).products?.name ?? '—';
            const isPrecioAmigo = item.precio_cobrado !== item.precio_base;
            return (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '6px' }}>
                <div style={{ flex: 1, marginRight: '8px' }}>
                  <span style={{ fontWeight: '600' }}>{item.quantity}×</span>
                  <span style={{ marginLeft: '4px' }}>{name}</span>
                  {isPrecioAmigo && (
                    <span style={{ marginLeft: '5px', fontSize: '10px', color: '#D97706', fontStyle: 'italic' }}>
                      precio amigo
                    </span>
                  )}
                </div>
                <span style={{ fontFamily: 'monospace', fontWeight: '600', flexShrink: 0 }}>
                  {formatGs(item.subtotal)}
                </span>
              </div>
            );
          })}
        </div>

        {/* Totales */}
        <div style={{ padding: '14px 20px', borderBottom: '1px solid #F3F4F6' }}>
          <SectionTitle>RESUMEN</SectionTitle>
          <MoneyRow label="Subtotal" value={formatGs(rental.subtotal)} />
          <MoneyRow label="+ Flete" value={formatGs(rental.flete)} />
          <MoneyRow label="− Seña" value={formatGs(rental.sena)} muted />
          <div style={{ borderTop: '1px dashed #E5E7EB', margin: '8px 0' }} />
          <MoneyRow label="TOTAL" value={formatGs(rental.total)} bold />
          <MoneyRow label="Pagado" value={formatGs(rental.total_pagado)} color="#10B981" />
          <div style={{ borderTop: '1px solid #E5E7EB', margin: '8px 0' }} />
          <MoneyRow
            label="Saldo pendiente"
            value={formatGs(Math.max(rental.saldo, 0))}
            bold
            color={rental.saldo > 0 ? '#EF4444' : '#10B981'}
          />
        </div>

        {/* Footer */}
        <div style={{ padding: '10px 20px', backgroundColor: '#F9FAFB', textAlign: 'center', color: '#9CA3AF', fontSize: '11px' }}>
          Generado con OMEGA Alquileres
        </div>
      </div>
    );
  }
);

PedidoReceipt.displayName = 'PedidoReceipt';

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontWeight: 'bold', fontSize: '10px', color: '#9CA3AF', marginBottom: '8px', letterSpacing: '0.08em' }}>
      {children}
    </div>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div style={{ display: 'flex', gap: '8px', marginBottom: '4px' }}>
      <span style={{ color: '#6B7280', minWidth: '80px', flexShrink: 0 }}>{label}:</span>
      <span style={{ fontWeight: bold ? '600' : 'normal', flex: 1 }}>{value}</span>
    </div>
  );
}

function MoneyRow({ label, value, bold, muted, color }: {
  label: string; value: string; bold?: boolean; muted?: boolean; color?: string;
}) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
      <span style={{ color: muted ? '#9CA3AF' : '#374151', fontWeight: bold ? 'bold' : 'normal' }}>{label}</span>
      <span style={{ fontFamily: 'monospace', fontWeight: bold ? 'bold' : 'normal', color: color ?? (muted ? '#9CA3AF' : '#111827') }}>
        {value}
      </span>
    </div>
  );
}

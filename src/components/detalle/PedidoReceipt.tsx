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
  Pendiente: 'Pendiente',
  Entregado: 'Entregado',
  Retornado: 'Retornado',
  Completado: 'Completado',
  Cancelado: 'Cancelado',
};

const STATUS_COLORS: Record<string, string> = {
  Pendiente:  '#F59E0B',
  Entregado:  '#3B82F6',
  Retornado:  '#8B5CF6',
  Completado: '#10B981',
  Cancelado:  '#EF4444',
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
          borderRadius: '16px',
          overflow: 'hidden',
          boxShadow: '0 4px 24px rgba(0,0,0,0.12)',
        }}
      >
        {/* Header */}
        <div style={{ backgroundColor: '#2563EB', padding: '16px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
            <div style={{
              width: '32px', height: '32px', borderRadius: '8px',
              backgroundColor: 'rgba(255,255,255,0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '18px', fontWeight: 'bold', color: '#fff',
            }}>
              Ω
            </div>
            <div>
              <div style={{ color: '#fff', fontWeight: 'bold', fontSize: '15px' }}>OMEGA Alquileres</div>
              <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: '11px' }}>Comprobante de pedido</div>
            </div>
          </div>
        </div>

        {/* Estado + ID */}
        <div style={{
          padding: '10px 20px',
          backgroundColor: '#F9FAFB',
          borderBottom: '1px solid #E5E7EB',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div style={{
            display: 'inline-block',
            padding: '3px 10px',
            borderRadius: '99px',
            backgroundColor: statusColor + '20',
            color: statusColor,
            fontWeight: 'bold',
            fontSize: '12px',
          }}>
            {STATUS_LABELS[rental.status] ?? rental.status}
          </div>
          <div style={{ color: '#6B7280', fontSize: '11px' }}>
            {today}
          </div>
        </div>

        {/* Cliente y fechas */}
        <div style={{ padding: '14px 20px', borderBottom: '1px solid #F3F4F6' }}>
          <Row label="Cliente" value={client.full_name} bold />
          {client.phone && <Row label="Teléfono" value={client.phone} />}
          <Row label="Evento" value={formatDate(rental.event_date)} />
          <Row label="Devolución" value={formatDateShort(rental.return_date)} />
          {rental.event_address && <Row label="Dirección" value={rental.event_address} />}
        </div>

        {/* Productos */}
        <div style={{ padding: '14px 20px', borderBottom: '1px solid #F3F4F6' }}>
          <div style={{ fontWeight: 'bold', fontSize: '11px', color: '#6B7280', marginBottom: '8px', letterSpacing: '0.05em' }}>
            PRODUCTOS
          </div>
          {items.map((item) => {
            const name = (item as any).products?.name ?? '—';
            const isPrecioAmigo = item.precio_cobrado !== item.precio_base;
            return (
              <div key={item.id} style={{ marginBottom: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontWeight: '600' }}>{item.quantity}×</span>
                    <span style={{ marginLeft: '4px' }}>{name}</span>
                    {isPrecioAmigo && (
                      <span style={{
                        marginLeft: '6px', fontSize: '10px',
                        color: '#D97706', backgroundColor: '#FEF3C7',
                        padding: '1px 5px', borderRadius: '4px',
                      }}>
                        precio amigo
                      </span>
                    )}
                  </div>
                  <div style={{ fontFamily: 'monospace', fontWeight: '600', marginLeft: '8px', flexShrink: 0 }}>
                    {formatGs(item.subtotal)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Totales */}
        <div style={{ padding: '14px 20px', borderBottom: '1px solid #F3F4F6' }}>
          <div style={{ fontWeight: 'bold', fontSize: '11px', color: '#6B7280', marginBottom: '8px', letterSpacing: '0.05em' }}>
            RESUMEN
          </div>
          <RowMoney label="Subtotal" value={formatGs(rental.subtotal)} />
          <RowMoney label="+ Flete" value={formatGs(rental.flete)} />
          <RowMoney label="− Seña" value={formatGs(rental.sena)} muted />
          <div style={{ borderTop: '1px dashed #E5E7EB', margin: '8px 0' }} />
          <RowMoney label="TOTAL" value={formatGs(rental.total)} bold />
          <RowMoney label="Pagado" value={formatGs(rental.total_pagado)} color="#10B981" />
          <div style={{ borderTop: '1px solid #E5E7EB', margin: '8px 0' }} />
          <RowMoney
            label="Saldo pendiente"
            value={formatGs(Math.max(rental.saldo, 0))}
            bold
            color={rental.saldo > 0 ? '#EF4444' : '#10B981'}
          />
        </div>

        {/* Footer */}
        <div style={{
          padding: '10px 20px',
          backgroundColor: '#F9FAFB',
          textAlign: 'center',
          color: '#9CA3AF',
          fontSize: '11px',
        }}>
          Generado con OMEGA Alquileres
        </div>
      </div>
    );
  }
);

PedidoReceipt.displayName = 'PedidoReceipt';

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div style={{ display: 'flex', gap: '8px', marginBottom: '4px' }}>
      <span style={{ color: '#6B7280', minWidth: '80px', flexShrink: 0 }}>{label}:</span>
      <span style={{ fontWeight: bold ? '600' : 'normal', flex: 1 }}>{value}</span>
    </div>
  );
}

function RowMoney({ label, value, bold, muted, color }: {
  label: string; value: string; bold?: boolean; muted?: boolean; color?: string;
}) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
      <span style={{ color: muted ? '#9CA3AF' : '#374151', fontWeight: bold ? 'bold' : 'normal' }}>{label}</span>
      <span style={{
        fontFamily: 'monospace',
        fontWeight: bold ? 'bold' : 'normal',
        color: color ?? (muted ? '#9CA3AF' : '#111827'),
      }}>
        {value}
      </span>
    </div>
  );
}

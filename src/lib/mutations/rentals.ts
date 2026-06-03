import { getSupabaseClient } from '@/lib/supabase/client';
import { RentalStatus, DraftRentalItem } from '@/lib/types/database';

export const VALID_TRANSITIONS: Partial<Record<RentalStatus, RentalStatus>> = {
  'Pendiente': 'Entregado',
  'Entregado': 'Retornado',
  'Retornado': 'Completado',
};

export async function createRental(payload: {
  client_id: string;
  event_date: string;
  return_date: string;
  event_address: string;
  flete: number;
  sena: number;
  notes: string;
  items: DraftRentalItem[];
}): Promise<string> {
  const supabase = getSupabaseClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('No autenticado');

  const items = payload.items.map(item => ({
    product_id: item.product.id,
    quantity: item.quantity,
    precio_base: item.product.precio_base,
    precio_cobrado: item.precio_cobrado,
    serial_unit_ids: item.serial_unit_ids ?? [],
  }));

  const { data, error } = await supabase.rpc('create_rental', {
    p_client_id: payload.client_id,
    p_operator_id: user.id,
    p_event_date: payload.event_date,
    p_return_date: payload.return_date,
    p_event_address: payload.event_address || null,
    p_flete: payload.flete,
    p_sena: payload.sena,
    p_notes: payload.notes || null,
    p_items: items,
  });

  if (error) throw error;
  return data as string;
}

export async function advanceRentalStatus(rentalId: string, currentStatus: RentalStatus): Promise<void> {
  const next = VALID_TRANSITIONS[currentStatus];
  if (!next) throw new Error(`No hay transición válida desde ${currentStatus}`);

  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('rentals')
    .update({ status: next, updated_at: new Date().toISOString() })
    .eq('id', rentalId);

  if (error) throw error;
}

export async function cancelRental(rentalId: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('rentals')
    .update({ status: 'Cancelado', updated_at: new Date().toISOString() })
    .eq('id', rentalId);

  if (error) throw error;
}

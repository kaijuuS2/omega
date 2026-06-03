import { getSupabaseClient } from '@/lib/supabase/client';
import { RentalWithClient, Rental, RentalItemWithProduct, Payment } from '@/lib/types/database';

export async function fetchActiveRentals(): Promise<RentalWithClient[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('rentals')
    .select('*, clients(*)')
    .not('status', 'in', '("Completado","Cancelado")')
    .order('event_date', { ascending: true });

  if (error) throw error;
  return data as unknown as RentalWithClient[];
}

export async function fetchRentalDetail(id: string): Promise<{
  rental: Rental;
  items: RentalItemWithProduct[];
  payments: Payment[];
}> {
  const supabase = getSupabaseClient();

  const [rentalRes, itemsRes, paymentsRes] = await Promise.all([
    supabase
      .from('rentals')
      .select('*, clients(*)')
      .eq('id', id)
      .single(),
    supabase
      .from('rental_items')
      .select('*, products(*), rental_serial_units(*, serial_units(*))')
      .eq('rental_id', id)
      .order('created_at'),
    supabase
      .from('payments')
      .select('*')
      .eq('rental_id', id)
      .order('paid_at', { ascending: false }),
  ]);

  if (rentalRes.error) throw rentalRes.error;
  if (itemsRes.error) throw itemsRes.error;
  if (paymentsRes.error) throw paymentsRes.error;

  return {
    rental: rentalRes.data as unknown as Rental,
    items: itemsRes.data as unknown as RentalItemWithProduct[],
    payments: paymentsRes.data as Payment[],
  };
}

export async function fetchAllRentals(): Promise<RentalWithClient[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('rentals')
    .select('*, clients(*)')
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) throw error;
  return data as unknown as RentalWithClient[];
}

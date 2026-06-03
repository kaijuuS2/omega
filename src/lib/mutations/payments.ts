import { getSupabaseClient } from '@/lib/supabase/client';
import { PaymentMethod } from '@/lib/types/database';

export async function registerPayment(payload: {
  rental_id: string;
  amount: number;
  method: PaymentMethod;
  notes?: string;
}): Promise<void> {
  const supabase = getSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('No autenticado');

  const { error } = await supabase.from('payments').insert({
    rental_id: payload.rental_id,
    amount: payload.amount,
    method: payload.method,
    notes: payload.notes || null,
    registered_by: user.id,
  });

  if (error) throw error;
}

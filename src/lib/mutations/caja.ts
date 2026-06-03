import { getSupabaseClient } from '@/lib/supabase/client';

export async function addEgreso(payload: {
  amount: number;
  category: string;
  description?: string;
}): Promise<void> {
  const supabase = getSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('No autenticado');

  const { error } = await supabase.from('caja_entries').insert({
    type: 'egreso',
    amount: payload.amount,
    category: payload.category,
    description: payload.description || null,
    registered_by: user.id,
    entry_date: new Date().toISOString().split('T')[0],
  });

  if (error) throw error;
}

import { getSupabaseClient } from '@/lib/supabase/client';
import { Client } from '@/lib/types/database';

export async function createClient(data: {
  full_name: string;
  phone?: string;
  whatsapp?: string;
  address?: string;
  ruc_ci?: string;
  notes?: string;
}): Promise<Client> {
  const supabase = getSupabaseClient();
  const { data: client, error } = await supabase
    .from('clients')
    .insert(data)
    .select()
    .single();

  if (error) throw error;
  return client as Client;
}

export async function updateClient(id: string, data: Partial<Client>): Promise<Client> {
  const supabase = getSupabaseClient();
  const { data: client, error } = await supabase
    .from('clients')
    .update({ ...data, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return client as Client;
}

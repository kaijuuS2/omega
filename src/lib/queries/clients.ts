import { getSupabaseClient } from '@/lib/supabase/client';
import { Client } from '@/lib/types/database';

export async function fetchClients(): Promise<Client[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .order('full_name');

  if (error) throw error;
  return data as Client[];
}

export async function searchClients(query: string): Promise<Client[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .ilike('full_name', `%${query}%`)
    .order('full_name')
    .limit(20);

  if (error) throw error;
  return data as Client[];
}

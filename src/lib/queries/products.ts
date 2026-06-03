import { getSupabaseClient } from '@/lib/supabase/client';
import { Category, ProductWithStock, SerialUnitWithAvailability } from '@/lib/types/database';

export async function fetchStock(): Promise<ProductWithStock[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('v_stock')
    .select('*')
    .eq('is_active', true)
    .order('name');

  if (error) throw error;
  return data as ProductWithStock[];
}

export async function fetchProduct(id: string): Promise<ProductWithStock> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('v_stock')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data as ProductWithStock;
}

export async function fetchSerialUnits(productId: string): Promise<SerialUnitWithAvailability[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('v_serial_availability')
    .select('*')
    .eq('product_id', productId)
    .order('serial_code');

  if (error) throw error;
  return data as SerialUnitWithAvailability[];
}

export async function fetchCategories(): Promise<Category[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('display_order');

  if (error) throw error;
  return data as Category[];
}

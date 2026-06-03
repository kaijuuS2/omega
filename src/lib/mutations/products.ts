import { getSupabaseClient } from '@/lib/supabase/client';

export async function createProduct(data: {
  category_id: string;
  name: string;
  description?: string;
  precio_base: number;
  stock_total: number;
  is_serialized: boolean;
}): Promise<string> {
  const supabase = getSupabaseClient();
  const { data: product, error } = await supabase
    .from('products')
    .insert(data)
    .select('id')
    .single();

  if (error) throw error;
  return product.id;
}

export async function updateProduct(id: string, data: {
  name?: string;
  description?: string;
  precio_base?: number;
  stock_total?: number;
  category_id?: string;
  is_active?: boolean;
}): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('products')
    .update({ ...data, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) throw error;
}

export async function addSerialUnit(productId: string, serialCode: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('serial_units')
    .insert({ product_id: productId, serial_code: serialCode });

  if (error) throw error;
}

export async function deleteSerialUnit(id: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('serial_units')
    .update({ is_active: false })
    .eq('id', id);

  if (error) throw error;
}

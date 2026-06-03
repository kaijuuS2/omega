import { getSupabaseClient } from '@/lib/supabase/client';
import { CajaEntry, TopProduct } from '@/lib/types/database';

export interface MonthlySummary {
  totalGenerado: number;
  totalCobrado: number;
  totalPendiente: number;
  cantidadAlquileres: number;
  tasaCobro: number;
}

export async function fetchMonthlySummary(month: string): Promise<MonthlySummary> {
  const supabase = getSupabaseClient();
  const startDate = `${month}-01`;
  const endDate = new Date(
    parseInt(month.split('-')[0]),
    parseInt(month.split('-')[1]),
    0
  ).toISOString().split('T')[0];

  const { data, error } = await supabase
    .from('rentals')
    .select('total, total_pagado, saldo')
    .gte('event_date', startDate)
    .lte('event_date', endDate)
    .not('status', 'eq', 'Cancelado');

  if (error) throw error;

  const totalGenerado = data.reduce((sum, r) => sum + (r.total || 0), 0);
  const totalCobrado = data.reduce((sum, r) => sum + (r.total_pagado || 0), 0);
  const totalPendiente = data.reduce((sum, r) => sum + Math.max(r.saldo || 0, 0), 0);

  return {
    totalGenerado,
    totalCobrado,
    totalPendiente,
    cantidadAlquileres: data.length,
    tasaCobro: totalGenerado > 0 ? Math.round((totalCobrado / totalGenerado) * 100) : 0,
  };
}

export async function fetchDailyCaja(date: string): Promise<{
  ingresos: number;
  egresos: number;
  balance: number;
  entries: CajaEntry[];
}> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('caja_entries')
    .select('*')
    .eq('entry_date', date)
    .order('created_at', { ascending: false });

  if (error) throw error;
  const entries = data as CajaEntry[];
  const ingresos = entries.filter(e => e.type === 'ingreso').reduce((s, e) => s + e.amount, 0);
  const egresos = entries.filter(e => e.type === 'egreso').reduce((s, e) => s + e.amount, 0);

  return { ingresos, egresos, balance: ingresos - egresos, entries };
}

export async function fetchTopProducts(month: string): Promise<TopProduct[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .rpc('get_top_products_by_month', { p_month: `${month}-01` });

  if (error) throw error;
  return data as TopProduct[];
}

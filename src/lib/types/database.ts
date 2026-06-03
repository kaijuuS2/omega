export type UserRole = 'admin' | 'operator';
export type RentalStatus = 'Pendiente' | 'Entregado' | 'Retornado' | 'Completado' | 'Cancelado';
export type PaymentMethod = 'efectivo' | 'transferencia' | 'qr';
export type CajaEntryType = 'ingreso' | 'egreso';
export type SemaforoColor = 'red' | 'yellow' | 'green';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string | null;
  display_order: number;
  created_at: string;
}

export interface Client {
  id: string;
  full_name: string;
  phone: string | null;
  whatsapp: string | null;
  address: string | null;
  ruc_ci: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  category_id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  precio_base: number;
  is_serialized: boolean;
  stock_total: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductWithStock extends Product {
  stock_en_uso: number;
  stock_disponible: number;
}

export interface SerialUnit {
  id: string;
  product_id: string;
  serial_code: string;
  notes: string | null;
  is_active: boolean;
  created_at: string;
}

export interface SerialUnitWithAvailability extends SerialUnit {
  is_available: boolean;
}

export interface Rental {
  id: string;
  client_id: string;
  operator_id: string;
  status: RentalStatus;
  event_date: string;
  return_date: string;
  event_address: string | null;
  flete: number;
  sena: number;
  subtotal: number;
  total: number;
  total_pagado: number;
  saldo: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface RentalWithClient extends Rental {
  clients: Client;
}

export interface RentalItem {
  id: string;
  rental_id: string;
  product_id: string;
  quantity: number;
  precio_base: number;
  precio_cobrado: number;
  subtotal: number;
  created_at: string;
}

export interface RentalItemWithProduct extends RentalItem {
  products: Product;
  rental_serial_units?: RentalSerialUnit[];
}

export interface RentalSerialUnit {
  id: string;
  rental_item_id: string;
  serial_unit_id: string;
  created_at: string;
  serial_units?: SerialUnit;
}

export interface Payment {
  id: string;
  rental_id: string;
  amount: number;
  method: PaymentMethod;
  notes: string | null;
  paid_at: string;
  registered_by: string;
  created_at: string;
}

export interface CajaEntry {
  id: string;
  type: CajaEntryType;
  amount: number;
  category: string;
  description: string | null;
  rental_id: string | null;
  registered_by: string;
  entry_date: string;
  created_at: string;
}

export interface TopProduct {
  product_id: string;
  product_name: string;
  total_unidades: number;
  total_ingresos: number;
}

export interface DraftRentalItem {
  product: ProductWithStock;
  quantity: number;
  precio_cobrado: number;
  serial_unit_ids?: string[];
}

export interface RentalDraft {
  client_id: string;
  client_name: string;
  event_date: string;
  return_date: string;
  event_address: string;
  flete: number;
  sena: number;
  notes: string;
  items: DraftRentalItem[];
}

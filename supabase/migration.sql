-- ============================================================
-- OMEGA - Supabase Migration v1
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ────────────────────────────────────────────────────────────
-- PROFILES
-- ────────────────────────────────────────────────────────────
CREATE TABLE public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       TEXT NOT NULL,
  full_name   TEXT NOT NULL DEFAULT '',
  role        TEXT NOT NULL DEFAULT 'operator' CHECK (role IN ('admin', 'operator')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', ''));
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- ────────────────────────────────────────────────────────────
-- CATEGORIES
-- ────────────────────────────────────────────────────────────
CREATE TABLE public.categories (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          TEXT NOT NULL UNIQUE,
  icon          TEXT,
  display_order INT NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ────────────────────────────────────────────────────────────
-- CLIENTS
-- ────────────────────────────────────────────────────────────
CREATE TABLE public.clients (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name   TEXT NOT NULL,
  phone       TEXT,
  whatsapp    TEXT,
  address     TEXT,
  ruc_ci      TEXT,
  notes       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ────────────────────────────────────────────────────────────
-- PRODUCTS
-- ────────────────────────────────────────────────────────────
CREATE TABLE public.products (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id   UUID NOT NULL REFERENCES public.categories(id),
  name          TEXT NOT NULL,
  description   TEXT,
  image_url     TEXT,
  precio_base   INT NOT NULL DEFAULT 0,
  is_serialized BOOLEAN NOT NULL DEFAULT FALSE,
  stock_total   INT NOT NULL DEFAULT 0 CHECK (stock_total >= 0),
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_products_category ON public.products(category_id);
CREATE INDEX idx_products_active ON public.products(is_active);

-- ────────────────────────────────────────────────────────────
-- SERIAL UNITS
-- ────────────────────────────────────────────────────────────
CREATE TABLE public.serial_units (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id  UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  serial_code TEXT NOT NULL,
  notes       TEXT,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(product_id, serial_code)
);

CREATE INDEX idx_serial_units_product ON public.serial_units(product_id);

-- ────────────────────────────────────────────────────────────
-- RENTALS
-- ────────────────────────────────────────────────────────────
CREATE TABLE public.rentals (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id     UUID NOT NULL REFERENCES public.clients(id),
  operator_id   UUID NOT NULL REFERENCES public.profiles(id),
  status        TEXT NOT NULL DEFAULT 'Pendiente'
                  CHECK (status IN ('Pendiente','Entregado','Retornado','Completado','Cancelado')),
  event_date    DATE NOT NULL,
  return_date   DATE NOT NULL,
  event_address TEXT,
  flete         INT NOT NULL DEFAULT 0,
  sena          INT NOT NULL DEFAULT 0,
  subtotal      INT NOT NULL DEFAULT 0,
  total         INT GENERATED ALWAYS AS (subtotal + flete - sena) STORED,
  total_pagado  INT NOT NULL DEFAULT 0,
  saldo         INT GENERATED ALWAYS AS (subtotal + flete - sena - total_pagado) STORED,
  notes         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_rentals_client ON public.rentals(client_id);
CREATE INDEX idx_rentals_status ON public.rentals(status);
CREATE INDEX idx_rentals_event_date ON public.rentals(event_date);
CREATE INDEX idx_rentals_operator ON public.rentals(operator_id);

-- ────────────────────────────────────────────────────────────
-- RENTAL ITEMS
-- ────────────────────────────────────────────────────────────
CREATE TABLE public.rental_items (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rental_id       UUID NOT NULL REFERENCES public.rentals(id) ON DELETE CASCADE,
  product_id      UUID NOT NULL REFERENCES public.products(id),
  quantity        INT NOT NULL DEFAULT 1 CHECK (quantity > 0),
  precio_base     INT NOT NULL,
  precio_cobrado  INT NOT NULL,
  subtotal        INT GENERATED ALWAYS AS (quantity * precio_cobrado) STORED,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_rental_items_rental ON public.rental_items(rental_id);
CREATE INDEX idx_rental_items_product ON public.rental_items(product_id);

-- ────────────────────────────────────────────────────────────
-- RENTAL SERIAL UNIT ASSIGNMENTS
-- ────────────────────────────────────────────────────────────
CREATE TABLE public.rental_serial_units (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rental_item_id  UUID NOT NULL REFERENCES public.rental_items(id) ON DELETE CASCADE,
  serial_unit_id  UUID NOT NULL REFERENCES public.serial_units(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_rental_serial_units_item ON public.rental_serial_units(rental_item_id);
CREATE INDEX idx_rental_serial_units_serial ON public.rental_serial_units(serial_unit_id);

-- ────────────────────────────────────────────────────────────
-- PAYMENTS
-- ────────────────────────────────────────────────────────────
CREATE TABLE public.payments (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rental_id       UUID NOT NULL REFERENCES public.rentals(id) ON DELETE CASCADE,
  amount          INT NOT NULL CHECK (amount > 0),
  method          TEXT NOT NULL CHECK (method IN ('efectivo', 'transferencia', 'qr')),
  notes           TEXT,
  paid_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  registered_by   UUID NOT NULL REFERENCES public.profiles(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_payments_rental ON public.payments(rental_id);
CREATE INDEX idx_payments_paid_at ON public.payments(paid_at);

-- ────────────────────────────────────────────────────────────
-- CAJA ENTRIES
-- ────────────────────────────────────────────────────────────
CREATE TABLE public.caja_entries (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type            TEXT NOT NULL CHECK (type IN ('ingreso', 'egreso')),
  amount          INT NOT NULL CHECK (amount > 0),
  category        TEXT NOT NULL,
  description     TEXT,
  rental_id       UUID REFERENCES public.rentals(id) ON DELETE SET NULL,
  registered_by   UUID NOT NULL REFERENCES public.profiles(id),
  entry_date      DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_caja_entries_date ON public.caja_entries(entry_date);
CREATE INDEX idx_caja_entries_type ON public.caja_entries(type);

-- ────────────────────────────────────────────────────────────
-- TRIGGERS
-- ────────────────────────────────────────────────────────────

-- Recalculate rental subtotal when items change
CREATE OR REPLACE FUNCTION public.recalculate_rental_subtotal()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE v_rental_id UUID;
BEGIN
  v_rental_id := COALESCE(NEW.rental_id, OLD.rental_id);
  UPDATE public.rentals
  SET subtotal   = (SELECT COALESCE(SUM(subtotal), 0) FROM public.rental_items WHERE rental_id = v_rental_id),
      updated_at = NOW()
  WHERE id = v_rental_id;
  RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER trg_rental_items_subtotal
  AFTER INSERT OR UPDATE OR DELETE ON public.rental_items
  FOR EACH ROW EXECUTE PROCEDURE public.recalculate_rental_subtotal();

-- Recalculate total_pagado + auto-complete when saldo=0 and Retornado
CREATE OR REPLACE FUNCTION public.recalculate_rental_pagado()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
  v_rental_id UUID;
  v_new_total INT;
BEGIN
  v_rental_id := COALESCE(NEW.rental_id, OLD.rental_id);
  SELECT COALESCE(SUM(amount), 0) INTO v_new_total
  FROM public.payments WHERE rental_id = v_rental_id;

  UPDATE public.rentals
  SET total_pagado = v_new_total,
      status = CASE
        WHEN (subtotal + flete - sena - v_new_total) <= 0
             AND status = 'Retornado' THEN 'Completado'
        ELSE status
      END,
      updated_at = NOW()
  WHERE id = v_rental_id;
  RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER trg_payments_total_pagado
  AFTER INSERT OR UPDATE OR DELETE ON public.payments
  FOR EACH ROW EXECUTE PROCEDURE public.recalculate_rental_pagado();

-- Sync payment to caja as ingreso
CREATE OR REPLACE FUNCTION public.sync_payment_to_caja()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO public.caja_entries (type, amount, category, description, rental_id, registered_by, entry_date)
  VALUES ('ingreso', NEW.amount, 'alquiler',
          'Pago ' || NEW.method || COALESCE(' - ' || NEW.notes, ''),
          NEW.rental_id, NEW.registered_by, NEW.paid_at::DATE);
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_payment_to_caja
  AFTER INSERT ON public.payments
  FOR EACH ROW EXECUTE PROCEDURE public.sync_payment_to_caja();

-- ────────────────────────────────────────────────────────────
-- VIEWS
-- ────────────────────────────────────────────────────────────

CREATE OR REPLACE VIEW public.v_stock AS
SELECT
  p.id,
  p.name,
  p.category_id,
  p.description,
  p.image_url,
  p.precio_base,
  p.is_serialized,
  p.stock_total,
  p.is_active,
  p.created_at,
  COALESCE(SUM(ri.quantity) FILTER (
    WHERE r.status IN ('Pendiente', 'Entregado')
  ), 0) AS stock_en_uso,
  p.stock_total - COALESCE(SUM(ri.quantity) FILTER (
    WHERE r.status IN ('Pendiente', 'Entregado')
  ), 0) AS stock_disponible
FROM public.products p
LEFT JOIN public.rental_items ri ON ri.product_id = p.id
LEFT JOIN public.rentals r ON r.id = ri.rental_id
GROUP BY p.id;

CREATE OR REPLACE VIEW public.v_serial_availability AS
SELECT
  su.id,
  su.product_id,
  su.serial_code,
  su.notes,
  su.is_active,
  CASE
    WHEN EXISTS (
      SELECT 1 FROM public.rental_serial_units rsu
      JOIN public.rental_items ri ON ri.id = rsu.rental_item_id
      JOIN public.rentals r ON r.id = ri.rental_id
      WHERE rsu.serial_unit_id = su.id
        AND r.status IN ('Pendiente', 'Entregado')
    ) THEN FALSE
    ELSE TRUE
  END AS is_available
FROM public.serial_units su
WHERE su.is_active = TRUE;

-- ────────────────────────────────────────────────────────────
-- RPC: Atomic rental creation
-- ────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.create_rental(
  p_client_id       UUID,
  p_operator_id     UUID,
  p_event_date      DATE,
  p_return_date     DATE,
  p_event_address   TEXT,
  p_flete           INT,
  p_sena            INT,
  p_notes           TEXT,
  p_items           JSONB
)
RETURNS UUID LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_rental_id   UUID;
  v_item        JSONB;
  v_item_id     UUID;
  v_serial_id   UUID;
BEGIN
  INSERT INTO public.rentals (client_id, operator_id, event_date, return_date, event_address, flete, sena, notes)
  VALUES (p_client_id, p_operator_id, p_event_date, p_return_date, p_event_address, p_flete, p_sena, p_notes)
  RETURNING id INTO v_rental_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    INSERT INTO public.rental_items (rental_id, product_id, quantity, precio_base, precio_cobrado)
    VALUES (
      v_rental_id,
      (v_item->>'product_id')::UUID,
      (v_item->>'quantity')::INT,
      (v_item->>'precio_base')::INT,
      (v_item->>'precio_cobrado')::INT
    )
    RETURNING id INTO v_item_id;

    IF v_item ? 'serial_unit_ids' THEN
      FOR v_serial_id IN
        SELECT (x.value)::UUID
        FROM jsonb_array_elements_text(v_item->'serial_unit_ids') AS x(value)
      LOOP
        INSERT INTO public.rental_serial_units (rental_item_id, serial_unit_id)
        VALUES (v_item_id, v_serial_id);
      END LOOP;
    END IF;
  END LOOP;

  RETURN v_rental_id;
END;
$$;

-- RPC: Top 5 products by month
CREATE OR REPLACE FUNCTION public.get_top_products_by_month(p_month DATE DEFAULT CURRENT_DATE)
RETURNS TABLE(
  product_id UUID,
  product_name TEXT,
  total_unidades BIGINT,
  total_ingresos BIGINT
) LANGUAGE sql STABLE AS $$
  SELECT
    p.id AS product_id,
    p.name AS product_name,
    SUM(ri.quantity)::BIGINT AS total_unidades,
    SUM(ri.subtotal)::BIGINT AS total_ingresos
  FROM public.rental_items ri
  JOIN public.products p ON p.id = ri.product_id
  JOIN public.rentals r ON r.id = ri.rental_id
  WHERE DATE_TRUNC('month', r.event_date) = DATE_TRUNC('month', p_month)
    AND r.status != 'Cancelado'
  GROUP BY p.id, p.name
  ORDER BY total_ingresos DESC
  LIMIT 5;
$$;

-- ────────────────────────────────────────────────────────────
-- RLS POLICIES
-- ────────────────────────────────────────────────────────────

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.serial_units ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rentals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rental_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rental_serial_units ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.caja_entries ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- Profiles
CREATE POLICY "profiles_select" ON public.profiles
  FOR SELECT USING (id = auth.uid() OR public.current_user_role() = 'admin');
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (id = auth.uid());

-- Categories (all read, admin write)
CREATE POLICY "categories_read" ON public.categories
  FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "categories_admin_write" ON public.categories
  FOR ALL USING (public.current_user_role() = 'admin');

-- Clients (all authenticated)
CREATE POLICY "clients_authenticated" ON public.clients
  FOR ALL USING (auth.uid() IS NOT NULL);

-- Products (all read, admin write)
CREATE POLICY "products_read" ON public.products
  FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "products_admin_write" ON public.products
  FOR ALL USING (public.current_user_role() = 'admin');

-- Serial units (all read, admin write)
CREATE POLICY "serial_units_read" ON public.serial_units
  FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "serial_units_admin_write" ON public.serial_units
  FOR ALL USING (public.current_user_role() = 'admin');

-- Rentals (operators own, admins all)
CREATE POLICY "rentals_access" ON public.rentals
  FOR ALL USING (operator_id = auth.uid() OR public.current_user_role() = 'admin');

-- Rental items (via rental)
CREATE POLICY "rental_items_access" ON public.rental_items
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.rentals r
      WHERE r.id = rental_id
        AND (r.operator_id = auth.uid() OR public.current_user_role() = 'admin')
    )
  );

-- Rental serial units (via item)
CREATE POLICY "rental_serial_access" ON public.rental_serial_units
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.rental_items ri
      JOIN public.rentals r ON r.id = ri.rental_id
      WHERE ri.id = rental_item_id
        AND (r.operator_id = auth.uid() OR public.current_user_role() = 'admin')
    )
  );

-- Payments (via rental)
CREATE POLICY "payments_access" ON public.payments
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.rentals r
      WHERE r.id = rental_id
        AND (r.operator_id = auth.uid() OR public.current_user_role() = 'admin')
    )
  );

-- Caja entries (operators own, admins all)
CREATE POLICY "caja_access" ON public.caja_entries
  FOR ALL USING (registered_by = auth.uid() OR public.current_user_role() = 'admin');

-- ────────────────────────────────────────────────────────────
-- SEED DATA
-- ────────────────────────────────────────────────────────────

INSERT INTO public.categories (name, icon, display_order) VALUES
  ('Mesas',        'Table2',         1),
  ('Sillas',       'Armchair',       2),
  ('Vajilla',      'UtensilsCrossed',3),
  ('Mantelería',   'Layers',         4),
  ('Iluminación',  'Lightbulb',      5),
  ('Decoración',   'Flower2',        6),
  ('Carpas',       'Tent',           7),
  ('Audio/Visual', 'MonitorSpeaker', 8),
  ('Otros',        'Package',        9);

INSERT INTO public.products (category_id, name, precio_base, is_serialized, stock_total) VALUES
  ((SELECT id FROM public.categories WHERE name='Mesas'),   'Mesa Redonda 1.8m',   35000, TRUE,  10),
  ((SELECT id FROM public.categories WHERE name='Mesas'),   'Mesa Rectangular 2m', 30000, FALSE, 20),
  ((SELECT id FROM public.categories WHERE name='Sillas'),  'Silla Tiffany',        8000, FALSE, 150),
  ((SELECT id FROM public.categories WHERE name='Sillas'),  'Silla Plástica',       4000, FALSE, 80),
  ((SELECT id FROM public.categories WHERE name='Vajilla'), 'Plato Tendido',        3000, FALSE, 200),
  ((SELECT id FROM public.categories WHERE name='Vajilla'), 'Copa de Vino',         3500, FALSE, 150),
  ((SELECT id FROM public.categories WHERE name='Carpas'),  'Carpa 6x6m',         350000, TRUE,   3),
  ((SELECT id FROM public.categories WHERE name='Mantelería'), 'Mantel Blanco 2m',  8000, FALSE, 80),
  ((SELECT id FROM public.categories WHERE name='Sillas'),  'Silla Chiavari',      12000, FALSE, 60);

INSERT INTO public.serial_units (product_id, serial_code)
SELECT p.id, 'Mesa Redonda #' || LPAD(n::TEXT, 2, '0')
FROM public.products p, generate_series(1, 10) AS n
WHERE p.name = 'Mesa Redonda 1.8m';

INSERT INTO public.serial_units (product_id, serial_code)
SELECT p.id, 'Carpa 6x6 #' || LPAD(n::TEXT, 2, '0')
FROM public.products p, generate_series(1, 3) AS n
WHERE p.name = 'Carpa 6x6m';

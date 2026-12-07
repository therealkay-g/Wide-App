-- ============================================================================
-- WIDE V3 — SUPABASE POSTGRESQL SCHEMA (Production Multi-Tenant POS)
-- ============================================================================
-- Exécuter ce script dans l'éditeur SQL de Supabase, suivi de SUPABASE_POLICIES.sql.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. ENTREPRISES, PARAMÈTRES ET POINTS DE VENTE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    business_type TEXT NOT NULL DEFAULT 'general' CHECK (business_type IN ('general', 'pharmacy', 'computing', 'clothing', 'food')),
    address TEXT DEFAULT '',
    phones TEXT DEFAULT '',
    email TEXT DEFAULT '',
    rccm TEXT DEFAULT '',
    id_nat TEXT DEFAULT '',
    tax_number TEXT DEFAULT '',
    logo_url TEXT DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.business_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL UNIQUE REFERENCES public.companies(id) ON DELETE CASCADE,
    main_currency TEXT NOT NULL DEFAULT 'CDF' CHECK (main_currency IN ('CDF', 'USD')),
    exchange_rate NUMERIC(18, 4) NOT NULL DEFAULT 2300 CHECK (exchange_rate > 0),
    exchange_rate_updated_at TIMESTAMPTZ DEFAULT now(),
    print_format TEXT NOT NULL DEFAULT '80mm' CHECK (print_format IN ('58mm', '80mm', 'A4')),
    alert_expiry_days INTEGER NOT NULL DEFAULT 30 CHECK (alert_expiry_days >= 0),
    alert_low_stock INTEGER NOT NULL DEFAULT 10 CHECK (alert_low_stock >= 0),
    invoice_footer TEXT DEFAULT 'LES MARCHANDISES VENDUES NE SONT NI REPRISES NI ECHANGEES',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.pos_terminals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    code TEXT NOT NULL,
    platform TEXT DEFAULT 'web' CHECK (platform IN ('android', 'windows', 'web', 'ios')),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (company_id, code)
);

-- ----------------------------------------------------------------------------
-- 2. RÔLES, PERMISSIONS ET UTILISATEURS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE CHECK (name IN ('admin', 'manager', 'cashier')),
    label TEXT NOT NULL,
    permissions JSONB NOT NULL DEFAULT '[]'::jsonb
);

INSERT INTO public.roles (name, label, permissions) VALUES
    ('admin', 'Administrateur', '["dashboard","sales","credits","products","stock","clients","reports","notifications","admin","printers","expenses","purchases","migration"]'::jsonb),
    ('manager', 'Manager', '["dashboard","sales","credits","products","stock","clients","reports","notifications","printers","expenses","purchases"]'::jsonb),
    ('cashier', 'Caissier', '["dashboard","sales","credits","clients","notifications","printers"]'::jsonb)
ON CONFLICT (name) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    username TEXT NOT NULL,
    full_name TEXT DEFAULT '',
    role TEXT NOT NULL DEFAULT 'cashier' REFERENCES public.roles(name),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (company_id, username)
);

-- ----------------------------------------------------------------------------
-- 3. CATALOGUE, VARIANTES, STOCKS ET MOUVEMENTS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (company_id, name)
);

CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    sku TEXT DEFAULT '',
    name TEXT NOT NULL,
    form_or_brand TEXT DEFAULT '',
    cost_price NUMERIC(18, 4) NOT NULL DEFAULT 0 CHECK (cost_price >= 0),
    sale_price NUMERIC(18, 4) NOT NULL DEFAULT 0 CHECK (sale_price >= 0),
    stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
    low_stock_threshold INTEGER NOT NULL DEFAULT 10 CHECK (low_stock_threshold >= 0),
    expiry_date DATE,
    photo_url TEXT DEFAULT '',
    custom_fields JSONB NOT NULL DEFAULT '{}'::jsonb,
    legacy_id TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_company_name ON public.products(company_id, name);
CREATE UNIQUE INDEX IF NOT EXISTS idx_products_company_legacy ON public.products(company_id, legacy_id) WHERE legacy_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.product_variants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    sku TEXT DEFAULT '',
    label TEXT NOT NULL,
    attributes JSONB NOT NULL DEFAULT '{}'::jsonb,
    cost_price NUMERIC(18, 4) NOT NULL DEFAULT 0 CHECK (cost_price >= 0),
    sale_price NUMERIC(18, 4) NOT NULL DEFAULT 0 CHECK (sale_price >= 0),
    stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.stock_batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
    lot_number TEXT NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
    cost_price NUMERIC(18, 4) NOT NULL DEFAULT 0 CHECK (cost_price >= 0),
    sale_price NUMERIC(18, 4) NOT NULL DEFAULT 0 CHECK (sale_price >= 0),
    entry_date DATE NOT NULL DEFAULT CURRENT_DATE,
    expiry_date DATE,
    legacy_id TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_stock_batches_fefo ON public.stock_batches(company_id, product_id, expiry_date NULLS LAST);

CREATE TABLE IF NOT EXISTS public.stock_movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    batch_id UUID REFERENCES public.stock_batches(id) ON DELETE SET NULL,
    movement_type TEXT NOT NULL CHECK (movement_type IN ('in', 'out', 'adjustment', 'return')),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_cost NUMERIC(18, 4) DEFAULT 0,
    unit_price NUMERIC(18, 4) DEFAULT 0,
    reason TEXT DEFAULT '',
    reference_id UUID,
    reference_number TEXT DEFAULT '',
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_stock_movements_company_date ON public.stock_movements(company_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 4. FOURNISSEURS, ACHATS ET DÉPENSES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.suppliers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    phone TEXT DEFAULT '',
    email TEXT DEFAULT '',
    address TEXT DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.purchases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    supplier_id UUID REFERENCES public.suppliers(id) ON DELETE SET NULL,
    purchase_number TEXT NOT NULL,
    total NUMERIC(18, 4) NOT NULL DEFAULT 0 CHECK (total >= 0),
    currency TEXT NOT NULL DEFAULT 'CDF' CHECK (currency IN ('CDF', 'USD')),
    exchange_rate NUMERIC(18, 4) NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'received' CHECK (status IN ('pending', 'received', 'cancelled')),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    purchased_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.purchase_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    purchase_id UUID NOT NULL REFERENCES public.purchases(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_cost NUMERIC(18, 4) NOT NULL CHECK (unit_cost >= 0),
    total_cost NUMERIC(18, 4) NOT NULL CHECK (total_cost >= 0)
);

CREATE TABLE IF NOT EXISTS public.expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    category TEXT NOT NULL DEFAULT 'Général',
    description TEXT NOT NULL,
    amount NUMERIC(18, 4) NOT NULL CHECK (amount > 0),
    currency TEXT NOT NULL DEFAULT 'CDF' CHECK (currency IN ('CDF', 'USD')),
    exchange_rate NUMERIC(18, 4) NOT NULL DEFAULT 1,
    expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 5. CLIENTS, VENTES, PAIEMENTS, REMBOURSEMENTS, FACTURES & TICKETS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    phone TEXT DEFAULT '',
    email TEXT DEFAULT '',
    address TEXT DEFAULT '',
    legacy_id TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_clients_company_legacy ON public.clients(company_id, legacy_id) WHERE legacy_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.sales (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    pos_terminal_id UUID REFERENCES public.pos_terminals(id) ON DELETE SET NULL,
    sale_number TEXT NOT NULL,
    idempotency_key TEXT NOT NULL,
    client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
    client_name TEXT DEFAULT '',
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    total NUMERIC(18, 4) NOT NULL CHECK (total >= 0),
    paid_amount NUMERIC(18, 4) NOT NULL DEFAULT 0 CHECK (paid_amount >= 0),
    balance_due NUMERIC(18, 4) NOT NULL DEFAULT 0 CHECK (balance_due >= 0),
    refunded_amount NUMERIC(18, 4) NOT NULL DEFAULT 0 CHECK (refunded_amount >= 0),
    is_credit_sale BOOLEAN NOT NULL DEFAULT false,
    payment_status TEXT NOT NULL DEFAULT 'paid' CHECK (payment_status IN ('paid', 'partial', 'unpaid', 'cancelled')),
    status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'cancelled')),
    currency TEXT NOT NULL DEFAULT 'CDF' CHECK (currency IN ('CDF', 'USD')),
    exchange_rate NUMERIC(18, 4) NOT NULL DEFAULT 1 CHECK (exchange_rate > 0),
    due_date DATE,
    observations TEXT DEFAULT '',
    stock_allocations JSONB NOT NULL DEFAULT '[]'::jsonb,
    legacy_id TEXT,
    sold_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    cancelled_at TIMESTAMPTZ,
    cancelled_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    UNIQUE (company_id, sale_number),
    UNIQUE (company_id, idempotency_key)
);

CREATE INDEX IF NOT EXISTS idx_sales_company_date ON public.sales(company_id, sold_at DESC);
CREATE INDEX IF NOT EXISTS idx_sales_credit ON public.sales(company_id, is_credit_sale, payment_status);

CREATE TABLE IF NOT EXISTS public.sale_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    sale_id UUID NOT NULL REFERENCES public.sales(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
    variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
    product_name TEXT NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(18, 4) NOT NULL CHECK (unit_price >= 0),
    cost_price NUMERIC(18, 4) NOT NULL DEFAULT 0 CHECK (cost_price >= 0),
    total_cost NUMERIC(18, 4) NOT NULL DEFAULT 0,
    estimated_profit NUMERIC(18, 4) NOT NULL DEFAULT 0,
    total NUMERIC(18, 4) NOT NULL CHECK (total >= 0)
);

CREATE INDEX IF NOT EXISTS idx_sale_items_sale ON public.sale_items(sale_id);

CREATE TABLE IF NOT EXISTS public.payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    sale_id UUID NOT NULL REFERENCES public.sales(id) ON DELETE CASCADE,
    amount NUMERIC(18, 4) NOT NULL CHECK (amount > 0),
    method TEXT NOT NULL DEFAULT 'Espèces',
    receipt_number TEXT NOT NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    user_name TEXT DEFAULT '',
    paid_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.refunds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    sale_id UUID NOT NULL REFERENCES public.sales(id) ON DELETE CASCADE,
    amount NUMERIC(18, 4) NOT NULL CHECK (amount > 0),
    method TEXT NOT NULL DEFAULT 'Espèces',
    reason TEXT DEFAULT '',
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    user_name TEXT DEFAULT '',
    refunded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    sale_id UUID NOT NULL REFERENCES public.sales(id) ON DELETE CASCADE,
    invoice_number TEXT NOT NULL,
    pdf_url TEXT DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (company_id, invoice_number)
);

CREATE TABLE IF NOT EXISTS public.tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    sale_id UUID NOT NULL REFERENCES public.sales(id) ON DELETE CASCADE,
    ticket_number TEXT NOT NULL,
    printed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    printer_name TEXT DEFAULT '',
    paper_width TEXT DEFAULT '80mm',
    print_status TEXT DEFAULT 'printed' CHECK (print_status IN ('printed', 'failed', 'preview'))
);

-- ----------------------------------------------------------------------------
-- 6. JOURNAUX D'ACTIVITÉ & PARAMÈTRES D'IMPRESSION
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.activity_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT DEFAULT '',
    details JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.printer_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    pos_terminal_id UUID REFERENCES public.pos_terminals(id) ON DELETE SET NULL,
    adapter_type TEXT NOT NULL DEFAULT 'browser' CHECK (adapter_type IN ('escpos_bluetooth', 'escpos_usb', 'escpos_tcp', 'android_print', 'fflexypos_vendor', 'windows_tauri', 'browser')),
    printer_name TEXT NOT NULL DEFAULT 'Imprimante par défaut',
    device_address TEXT DEFAULT '',
    paper_width TEXT NOT NULL DEFAULT '80mm' CHECK (paper_width IN ('58mm', '80mm')),
    auto_print BOOLEAN NOT NULL DEFAULT true,
    encoding TEXT NOT NULL DEFAULT 'cp858',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 7. FONCTIONS RPC TRANSACTIONNELLES ATOMIQUES (SERVEUR)
-- ----------------------------------------------------------------------------

-- Helper interne : récupère le company_id et vérifie l'utilisateur actif
CREATE OR REPLACE FUNCTION public.current_profile()
RETURNS public.profiles
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT * FROM public.profiles WHERE id = auth.uid() AND is_active = true LIMIT 1;
$$;

-- Bootstrap du premier administrateur + entreprise après signUp Supabase Auth
CREATE OR REPLACE FUNCTION public.bootstrap_company_admin(
    p_company_name TEXT,
    p_username TEXT,
    p_full_name TEXT DEFAULT ''
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_uid UUID := auth.uid();
    v_company_id UUID;
BEGIN
    IF v_uid IS NULL THEN
        RAISE EXCEPTION 'Authentification requise';
    END IF;

    IF EXISTS (SELECT 1 FROM public.profiles WHERE id = v_uid) THEN
        RAISE EXCEPTION 'Profil déjà initialisé';
    END IF;

    INSERT INTO public.companies (name)
    VALUES (COALESCE(NULLIF(trim(p_company_name), ''), 'Mon Commerce WIDE'))
    RETURNING id INTO v_company_id;

    INSERT INTO public.business_settings (company_id) VALUES (v_company_id);

    INSERT INTO public.profiles (id, company_id, username, full_name, role, is_active)
    VALUES (v_uid, v_company_id, trim(p_username), COALESCE(NULLIF(trim(p_full_name), ''), trim(p_username)), 'admin', true);

    RETURN jsonb_build_object('company_id', v_company_id, 'user_id', v_uid, 'role', 'admin');
END;
$$;

-- Transaction atomique de création de vente (avec idempotence, FEFO et calcul serveur)
CREATE OR REPLACE FUNCTION public.create_sale_atomic(p_payload JSONB)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_prof public.profiles;
    v_idem TEXT;
    v_existing public.sales;
    v_settings public.business_settings;
    v_currency TEXT;
    v_rate NUMERIC(18,4);
    v_item JSONB;
    v_prod public.products;
    v_qty INTEGER;
    v_price NUMERIC(18,4);
    v_total NUMERIC(18,4) := 0;
    v_paid NUMERIC(18,4);
    v_balance NUMERIC(18,4);
    v_payment_status TEXT;
    v_sale_number TEXT;
    v_sale_id UUID;
    v_batch RECORD;
    v_remaining INTEGER;
    v_take INTEGER;
    v_allocations JSONB := '[]'::jsonb;
    v_client_id UUID;
    v_client_name TEXT := '';
    v_method TEXT;
    v_due_date DATE;
    v_obs TEXT;
    v_seq INTEGER;
BEGIN
    v_prof := public.current_profile();
    IF v_prof.id IS NULL THEN
        RAISE EXCEPTION 'Accès refusé : utilisateur non actif ou non authentifié';
    END IF;

    v_idem := NULLIF(trim(COALESCE(p_payload->>'idempotency_key', '')), '');
    IF v_idem IS NULL THEN
        RAISE EXCEPTION 'Clé d''idempotence obligatoire';
    END IF;

    -- Idempotence : retourner la vente existante si déjà validée
    SELECT * INTO v_existing FROM public.sales
    WHERE company_id = v_prof.company_id AND idempotency_key = v_idem;
    IF v_existing.id IS NOT NULL THEN
        RETURN jsonb_build_object('sale', to_jsonb(v_existing), 'idempotent_replay', true);
    END IF;

    IF jsonb_typeof(p_payload->'items') <> 'array' OR jsonb_array_length(p_payload->'items') = 0 THEN
        RAISE EXCEPTION 'Le panier est vide';
    END IF;

    SELECT * INTO v_settings FROM public.business_settings WHERE company_id = v_prof.company_id;
    v_currency := COALESCE(v_settings.main_currency, 'CDF');
    v_rate := COALESCE(v_settings.exchange_rate, 2300);

    -- Vérification préalable et calcul serveur du total
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_payload->'items') LOOP
        v_qty := (v_item->>'quantity')::INTEGER;
        IF v_qty IS NULL OR v_qty <= 0 THEN
            RAISE EXCEPTION 'Quantité invalide';
        END IF;

        SELECT * INTO v_prod FROM public.products
        WHERE id = (v_item->>'product_id')::UUID AND company_id = v_prof.company_id
        FOR UPDATE;

        IF v_prod.id IS NULL THEN
            RAISE EXCEPTION 'Produit introuvable';
        END IF;

        IF v_prod.stock_quantity < v_qty THEN
            RAISE EXCEPTION 'Stock insuffisant pour % (disponible: %)', v_prod.name, v_prod.stock_quantity;
        END IF;

        v_price := COALESCE((v_item->>'unit_price')::NUMERIC, v_prod.sale_price);
        IF v_price < 0 THEN
            RAISE EXCEPTION 'Prix invalide';
        END IF;
        v_total := v_total + (v_price * v_qty);
    END LOOP;

    v_paid := COALESCE((p_payload->>'paid_amount')::NUMERIC, v_total);
    IF v_paid < 0 OR v_paid > v_total THEN
        RAISE EXCEPTION 'Montant payé invalide (0 à %)', v_total;
    END IF;

    v_balance := GREATEST(0, v_total - v_paid);
    v_payment_status := CASE WHEN v_balance <= 0.0001 THEN 'paid' WHEN v_paid > 0 THEN 'partial' ELSE 'unpaid' END;

    IF NULLIF(p_payload->>'client_id', '') IS NOT NULL THEN
        v_client_id := (p_payload->>'client_id')::UUID;
        SELECT name INTO v_client_name FROM public.clients WHERE id = v_client_id AND company_id = v_prof.company_id;
    END IF;

    IF v_balance > 0 AND v_client_id IS NULL THEN
        RAISE EXCEPTION 'Une vente à crédit doit être associée à un client';
    END IF;

    v_method := COALESCE(NULLIF(trim(p_payload->>'payment_method'), ''), 'Espèces');
    v_due_date := NULLIF(p_payload->>'due_date', '')::DATE;
    v_obs := COALESCE(p_payload->>'observations', '');

    SELECT COUNT(*) + 1 INTO v_seq FROM public.sales
    WHERE company_id = v_prof.company_id AND sold_at::date = CURRENT_DATE;
    v_sale_number := 'V-' || to_char(CURRENT_DATE, 'YYYYMMDD') || '-' || lpad(v_seq::TEXT, 3, '0');
    WHILE EXISTS (SELECT 1 FROM public.sales WHERE company_id = v_prof.company_id AND sale_number = v_sale_number) LOOP
        v_seq := v_seq + 1;
        v_sale_number := 'V-' || to_char(CURRENT_DATE, 'YYYYMMDD') || '-' || lpad(v_seq::TEXT, 3, '0');
    END LOOP;

    INSERT INTO public.sales (
        company_id, sale_number, idempotency_key, client_id, client_name, user_id,
        total, paid_amount, balance_due, is_credit_sale, payment_status, status,
        currency, exchange_rate, due_date, observations
    ) VALUES (
        v_prof.company_id, v_sale_number, v_idem, v_client_id, COALESCE(v_client_name, ''), v_prof.id,
        v_total, v_paid, v_balance, (v_balance > 0), v_payment_status, 'completed',
        v_currency, v_rate, v_due_date, v_obs
    ) RETURNING id INTO v_sale_id;

    -- Lignes de vente + décrémentation FEFO + mouvements
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_payload->'items') LOOP
        v_qty := (v_item->>'quantity')::INTEGER;
        SELECT * INTO v_prod FROM public.products WHERE id = (v_item->>'product_id')::UUID;
        v_price := COALESCE((v_item->>'unit_price')::NUMERIC, v_prod.sale_price);

        INSERT INTO public.sale_items (
            company_id, sale_id, product_id, product_name, quantity,
            unit_price, cost_price, total_cost, estimated_profit, total
        ) VALUES (
            v_prof.company_id, v_sale_id, v_prod.id, v_prod.name, v_qty,
            v_price, v_prod.cost_price, v_prod.cost_price * v_qty, (v_price - v_prod.cost_price) * v_qty, v_price * v_qty
        );

        UPDATE public.products SET stock_quantity = stock_quantity - v_qty, updated_at = now()
        WHERE id = v_prod.id;

        v_remaining := v_qty;
        FOR v_batch IN
            SELECT * FROM public.stock_batches
            WHERE company_id = v_prof.company_id AND product_id = v_prod.id AND quantity > 0
            ORDER BY expiry_date ASC NULLS LAST, created_at ASC
            FOR UPDATE
        LOOP
            v_take := LEAST(v_remaining, v_batch.quantity);
            IF v_take > 0 THEN
                UPDATE public.stock_batches SET quantity = quantity - v_take WHERE id = v_batch.id;
                v_allocations := v_allocations || jsonb_build_object('product_id', v_prod.id, 'batch_id', v_batch.id, 'quantity', v_take);
                v_remaining := v_remaining - v_take;
            END IF;
            EXIT WHEN v_remaining <= 0;
        END LOOP;

        INSERT INTO public.stock_movements (
            company_id, product_id, movement_type, quantity, unit_cost, unit_price,
            reason, reference_id, reference_number, user_id
        ) VALUES (
            v_prof.company_id, v_prod.id, 'out', v_qty, v_prod.cost_price, v_price,
            'Vente POS', v_sale_id, v_sale_number, v_prof.id
        );
    END LOOP;

    UPDATE public.sales SET stock_allocations = v_allocations WHERE id = v_sale_id;

    IF v_paid > 0 THEN
        INSERT INTO public.payments (
            company_id, sale_id, amount, method, receipt_number, user_id, user_name
        ) VALUES (
            v_prof.company_id, v_sale_id, v_paid, v_method, 'REC-' || extract(epoch from now())::bigint, v_prof.id, COALESCE(NULLIF(v_prof.full_name, ''), v_prof.username)
        );
    END IF;

    INSERT INTO public.activity_logs (company_id, user_id, action, entity_type, entity_id, details)
    VALUES (v_prof.company_id, v_prof.id, 'create_sale', 'sale', v_sale_id::TEXT, jsonb_build_object('sale_number', v_sale_number, 'total', v_total));

    SELECT * INTO v_existing FROM public.sales WHERE id = v_sale_id;
    RETURN jsonb_build_object('sale', to_jsonb(v_existing), 'idempotent_replay', false);
END;
$$;

-- Paiement sur vente à crédit atomique
CREATE OR REPLACE FUNCTION public.record_credit_payment_atomic(
    p_sale_id UUID,
    p_amount NUMERIC,
    p_method TEXT DEFAULT 'Espèces'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_prof public.profiles;
    v_sale public.sales;
    v_new_paid NUMERIC(18,4);
    v_new_balance NUMERIC(18,4);
    v_status TEXT;
    v_pay public.payments;
BEGIN
    v_prof := public.current_profile();
    IF v_prof.id IS NULL THEN RAISE EXCEPTION 'Non authentifié'; END IF;

    SELECT * INTO v_sale FROM public.sales
    WHERE id = p_sale_id AND company_id = v_prof.company_id FOR UPDATE;

    IF v_sale.id IS NULL THEN RAISE EXCEPTION 'Vente introuvable'; END IF;
    IF v_sale.status = 'cancelled' THEN RAISE EXCEPTION 'Impossible d''encaisser une vente annulée'; END IF;
    IF p_amount IS NULL OR p_amount <= 0 OR p_amount > v_sale.balance_due + 0.0001 THEN
        RAISE EXCEPTION 'Montant invalide ou supérieur au solde dû';
    END IF;

    v_new_paid := v_sale.paid_amount + p_amount;
    v_new_balance := GREATEST(0, v_sale.balance_due - p_amount);
    v_status := CASE WHEN v_new_balance <= 0.0001 THEN 'paid' ELSE 'partial' END;

    INSERT INTO public.payments (company_id, sale_id, amount, method, receipt_number, user_id, user_name)
    VALUES (v_prof.company_id, v_sale.id, p_amount, COALESCE(NULLIF(trim(p_method), ''), 'Espèces'), 'REC-' || extract(epoch from now())::bigint, v_prof.id, COALESCE(NULLIF(v_prof.full_name, ''), v_prof.username))
    RETURNING * INTO v_pay;

    UPDATE public.sales
    SET paid_amount = v_new_paid, balance_due = v_new_balance, payment_status = v_status
    WHERE id = v_sale.id;

    RETURN jsonb_build_object('payment', to_jsonb(v_pay), 'balance_due', v_new_balance, 'payment_status', v_status);
END;
$$;

-- Annulation atomique d'une vente avec restauration stock et remboursement
CREATE OR REPLACE FUNCTION public.cancel_sale_atomic(
    p_sale_id UUID,
    p_refund_method TEXT DEFAULT 'Espèces'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_prof public.profiles;
    v_sale public.sales;
    v_item RECORD;
    v_alloc JSONB;
BEGIN
    v_prof := public.current_profile();
    IF v_prof.id IS NULL OR v_prof.role NOT IN ('admin', 'manager') THEN
        RAISE EXCEPTION 'Permission refusée pour annuler une vente';
    END IF;

    SELECT * INTO v_sale FROM public.sales
    WHERE id = p_sale_id AND company_id = v_prof.company_id FOR UPDATE;

    IF v_sale.id IS NULL THEN RAISE EXCEPTION 'Vente introuvable'; END IF;
    IF v_sale.status = 'cancelled' THEN RAISE EXCEPTION 'Vente déjà annulée'; END IF;

    FOR v_item IN SELECT * FROM public.sale_items WHERE sale_id = v_sale.id LOOP
        UPDATE public.products SET stock_quantity = stock_quantity + v_item.quantity, updated_at = now()
        WHERE id = v_item.product_id;

        INSERT INTO public.stock_movements (
            company_id, product_id, movement_type, quantity, reason, reference_id, reference_number, user_id
        ) VALUES (
            v_prof.company_id, v_item.product_id, 'return', v_item.quantity, 'Annulation vente', v_sale.id, v_sale.sale_number, v_prof.id
        );
    END LOOP;

    FOR v_alloc IN SELECT * FROM jsonb_array_elements(COALESCE(v_sale.stock_allocations, '[]'::jsonb)) LOOP
        UPDATE public.stock_batches SET quantity = quantity + (v_alloc->>'quantity')::INTEGER
        WHERE id = (v_alloc->>'batch_id')::UUID AND company_id = v_prof.company_id;
    END LOOP;

    IF v_sale.paid_amount > 0 THEN
        INSERT INTO public.refunds (company_id, sale_id, amount, method, reason, user_id, user_name)
        VALUES (v_prof.company_id, v_sale.id, v_sale.paid_amount, COALESCE(NULLIF(trim(p_refund_method), ''), 'Espèces'), 'Annulation vente', v_prof.id, COALESCE(NULLIF(v_prof.full_name, ''), v_prof.username));
    END IF;

    UPDATE public.sales
    SET status = 'cancelled', payment_status = 'cancelled', balance_due = 0,
        refunded_amount = v_sale.paid_amount, cancelled_at = now(), cancelled_by = v_prof.id
    WHERE id = v_sale.id;

    RETURN jsonb_build_object('cancelled', true, 'sale_id', v_sale.id, 'refunded_amount', v_sale.paid_amount);
END;
$$;

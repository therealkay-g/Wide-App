-- ============================================================================
-- WIDE V3 — SUPABASE ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
-- Exécuter après SUPABASE_SCHEMA.sql.
-- Toutes les tables métier sont isolées par company_id et contrôlées par rôle.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.auth_company_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT company_id FROM public.profiles WHERE id = auth.uid() AND is_active = true LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.auth_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT role FROM public.profiles WHERE id = auth.uid() AND is_active = true LIMIT 1;
$$;

-- Activation RLS sur toutes les tables
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pos_terminals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchase_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sale_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refunds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.printer_settings ENABLE ROW LEVEL SECURITY;

-- ROLES (lecture pour tout utilisateur authentifié)
CREATE POLICY roles_select ON public.roles
    FOR SELECT TO authenticated USING (true);

-- COMPANIES
CREATE POLICY companies_select ON public.companies
    FOR SELECT TO authenticated USING (id = public.auth_company_id());
CREATE POLICY companies_update_admin ON public.companies
    FOR UPDATE TO authenticated
    USING (id = public.auth_company_id() AND public.auth_role() = 'admin')
    WITH CHECK (id = public.auth_company_id() AND public.auth_role() = 'admin');

-- BUSINESS SETTINGS
CREATE POLICY settings_select ON public.business_settings
    FOR SELECT TO authenticated USING (company_id = public.auth_company_id());
CREATE POLICY settings_write_admin ON public.business_settings
    FOR ALL TO authenticated
    USING (company_id = public.auth_company_id() AND public.auth_role() = 'admin')
    WITH CHECK (company_id = public.auth_company_id() AND public.auth_role() = 'admin');

-- POS TERMINALS
CREATE POLICY terminals_select ON public.pos_terminals
    FOR SELECT TO authenticated USING (company_id = public.auth_company_id());
CREATE POLICY terminals_write_admin ON public.pos_terminals
    FOR ALL TO authenticated
    USING (company_id = public.auth_company_id() AND public.auth_role() = 'admin')
    WITH CHECK (company_id = public.auth_company_id() AND public.auth_role() = 'admin');

-- PROFILES
CREATE POLICY profiles_select ON public.profiles
    FOR SELECT TO authenticated USING (company_id = public.auth_company_id() OR id = auth.uid());
CREATE POLICY profiles_manage_admin ON public.profiles
    FOR ALL TO authenticated
    USING (company_id = public.auth_company_id() AND public.auth_role() = 'admin')
    WITH CHECK (company_id = public.auth_company_id() AND public.auth_role() = 'admin');

-- CATEGORIES, PRODUCTS, VARIANTS, STOCK
CREATE POLICY categories_select ON public.categories
    FOR SELECT TO authenticated USING (company_id = public.auth_company_id());
CREATE POLICY categories_write ON public.categories
    FOR ALL TO authenticated
    USING (company_id = public.auth_company_id() AND public.auth_role() IN ('admin', 'manager'))
    WITH CHECK (company_id = public.auth_company_id() AND public.auth_role() IN ('admin', 'manager'));

CREATE POLICY products_select ON public.products
    FOR SELECT TO authenticated USING (company_id = public.auth_company_id());
CREATE POLICY products_write ON public.products
    FOR ALL TO authenticated
    USING (company_id = public.auth_company_id() AND public.auth_role() IN ('admin', 'manager'))
    WITH CHECK (company_id = public.auth_company_id() AND public.auth_role() IN ('admin', 'manager'));

CREATE POLICY variants_select ON public.product_variants
    FOR SELECT TO authenticated USING (company_id = public.auth_company_id());
CREATE POLICY variants_write ON public.product_variants
    FOR ALL TO authenticated
    USING (company_id = public.auth_company_id() AND public.auth_role() IN ('admin', 'manager'))
    WITH CHECK (company_id = public.auth_company_id() AND public.auth_role() IN ('admin', 'manager'));

CREATE POLICY batches_select ON public.stock_batches
    FOR SELECT TO authenticated USING (company_id = public.auth_company_id());
CREATE POLICY batches_write ON public.stock_batches
    FOR ALL TO authenticated
    USING (company_id = public.auth_company_id() AND public.auth_role() IN ('admin', 'manager'))
    WITH CHECK (company_id = public.auth_company_id() AND public.auth_role() IN ('admin', 'manager'));

CREATE POLICY movements_select ON public.stock_movements
    FOR SELECT TO authenticated USING (company_id = public.auth_company_id());
CREATE POLICY movements_insert ON public.stock_movements
    FOR INSERT TO authenticated
    WITH CHECK (company_id = public.auth_company_id() AND public.auth_role() IN ('admin', 'manager'));

-- SUPPLIERS, PURCHASES, EXPENSES
CREATE POLICY suppliers_select ON public.suppliers
    FOR SELECT TO authenticated USING (company_id = public.auth_company_id());
CREATE POLICY suppliers_write ON public.suppliers
    FOR ALL TO authenticated
    USING (company_id = public.auth_company_id() AND public.auth_role() IN ('admin', 'manager'))
    WITH CHECK (company_id = public.auth_company_id() AND public.auth_role() IN ('admin', 'manager'));

CREATE POLICY purchases_select ON public.purchases
    FOR SELECT TO authenticated USING (company_id = public.auth_company_id());
CREATE POLICY purchases_write ON public.purchases
    FOR ALL TO authenticated
    USING (company_id = public.auth_company_id() AND public.auth_role() IN ('admin', 'manager'))
    WITH CHECK (company_id = public.auth_company_id() AND public.auth_role() IN ('admin', 'manager'));

CREATE POLICY purchase_items_select ON public.purchase_items
    FOR SELECT TO authenticated USING (company_id = public.auth_company_id());
CREATE POLICY purchase_items_write ON public.purchase_items
    FOR ALL TO authenticated
    USING (company_id = public.auth_company_id() AND public.auth_role() IN ('admin', 'manager'))
    WITH CHECK (company_id = public.auth_company_id() AND public.auth_role() IN ('admin', 'manager'));

CREATE POLICY expenses_select ON public.expenses
    FOR SELECT TO authenticated USING (company_id = public.auth_company_id());
CREATE POLICY expenses_write ON public.expenses
    FOR ALL TO authenticated
    USING (company_id = public.auth_company_id() AND public.auth_role() IN ('admin', 'manager'))
    WITH CHECK (company_id = public.auth_company_id() AND public.auth_role() IN ('admin', 'manager'));

-- CLIENTS (tous les rôles actifs peuvent créer/modifier des clients; suppression réservée admin/manager)
CREATE POLICY clients_select ON public.clients
    FOR SELECT TO authenticated USING (company_id = public.auth_company_id());
CREATE POLICY clients_insert ON public.clients
    FOR INSERT TO authenticated WITH CHECK (company_id = public.auth_company_id());
CREATE POLICY clients_update ON public.clients
    FOR UPDATE TO authenticated USING (company_id = public.auth_company_id()) WITH CHECK (company_id = public.auth_company_id());
CREATE POLICY clients_delete ON public.clients
    FOR DELETE TO authenticated USING (company_id = public.auth_company_id() AND public.auth_role() IN ('admin', 'manager'));

-- SALES, SALE_ITEMS, PAYMENTS, REFUNDS (lecture par entreprise; écritures via RPC atomiques SECURITY DEFINER)
CREATE POLICY sales_select ON public.sales
    FOR SELECT TO authenticated USING (company_id = public.auth_company_id());
CREATE POLICY sale_items_select ON public.sale_items
    FOR SELECT TO authenticated USING (company_id = public.auth_company_id());
CREATE POLICY payments_select ON public.payments
    FOR SELECT TO authenticated USING (company_id = public.auth_company_id());
CREATE POLICY refunds_select ON public.refunds
    FOR SELECT TO authenticated USING (company_id = public.auth_company_id());

-- INVOICES & TICKETS
CREATE POLICY invoices_select ON public.invoices
    FOR SELECT TO authenticated USING (company_id = public.auth_company_id());
CREATE POLICY invoices_insert ON public.invoices
    FOR INSERT TO authenticated WITH CHECK (company_id = public.auth_company_id());

CREATE POLICY tickets_select ON public.tickets
    FOR SELECT TO authenticated USING (company_id = public.auth_company_id());
CREATE POLICY tickets_insert ON public.tickets
    FOR INSERT TO authenticated WITH CHECK (company_id = public.auth_company_id());

-- ACTIVITY LOGS
CREATE POLICY logs_select ON public.activity_logs
    FOR SELECT TO authenticated USING (company_id = public.auth_company_id() AND public.auth_role() IN ('admin', 'manager'));
CREATE POLICY logs_insert ON public.activity_logs
    FOR INSERT TO authenticated WITH CHECK (company_id = public.auth_company_id());

-- PRINTER SETTINGS
CREATE POLICY printer_settings_select ON public.printer_settings
    FOR SELECT TO authenticated USING (company_id = public.auth_company_id());
CREATE POLICY printer_settings_write ON public.printer_settings
    FOR ALL TO authenticated
    USING (company_id = public.auth_company_id())
    WITH CHECK (company_id = public.auth_company_id());

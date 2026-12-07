// ============================================================================
// WIDE V3 — Service de Migration des données locales (localStorage / IndexedDB)
// vers Supabase. Ne supprime jamais les données sources avant confirmation.
// ============================================================================
(function () {
    const LEGACY_KEYS = [
        'upharma_users', 'upharma_roles', 'upharma_settings', 'upharma_products',
        'upharma_categories', 'upharma_sales', 'upharma_saleItems', 'upharma_clients',
        'upharma_stock', 'upharma_mouvements', 'upharma_mouvement_facture',
        'wide_drafts', 'upharma_drafts'
    ];

    function readJson(key) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : [];
        } catch (_) {
            return [];
        }
    }

    async function inspectIndexedDB() {
        if (typeof indexedDB === 'undefined' || !indexedDB.databases) return [];
        try {
            const dbs = await indexedDB.databases();
            return (dbs || []).map(d => ({ name: d.name, version: d.version }));
        } catch (_) {
            return [];
        }
    }

    const MigrationService = {
        async auditLocalData() {
            const summary = {};
            let totalRecords = 0;
            for (const key of LEGACY_KEYS) {
                const data = readJson(key);
                const count = Array.isArray(data) ? data.length : (data && typeof data === 'object' ? Object.keys(data).length : 0);
                summary[key] = count;
                totalRecords += count;
            }
            const idbDatabases = await inspectIndexedDB();
            return {
                localStorage: summary,
                totalRecords,
                indexedDB: idbDatabases,
                auditedAt: new Date().toISOString()
            };
        },

        exportPreMigrationBackup() {
            const backup = { exportedAt: new Date().toISOString(), source: 'WIDE_V2_LOCAL', stores: {} };
            for (const key of LEGACY_KEYS) {
                backup.stores[key] = readJson(key);
            }
            const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `wide_pre_migration_backup_${new Date().toISOString().slice(0, 10)}.json`;
            a.click();
            URL.revokeObjectURL(url);
            return backup;
        },

        async migrateToSupabase() {
            if (!window.SupabaseClient || !SupabaseClient.isConfigured()) {
                throw new Error('Supabase non configuré.');
            }
            const profile = window.Auth && Auth.getCurrentUser();
            if (!profile || !profile.company_id) {
                throw new Error('Connectez-vous en tant qu’administrateur Supabase avant la migration.');
            }
            const companyId = profile.company_id;
            const report = {
                startedAt: new Date().toISOString(),
                companyId,
                imported: { categories: 0, products: 0, stock_batches: 0, clients: 0, sales: 0, sale_items: 0 },
                skippedDuplicates: { categories: 0, products: 0, clients: 0, sales: 0 },
                errors: [],
                integrityVerified: false
            };

            const legacyCategories = readJson('upharma_categories');
            const legacyProducts = readJson('upharma_products');
            const legacyStocks = readJson('upharma_stock');
            const legacyClients = readJson('upharma_clients');
            const legacySales = readJson('upharma_sales');
            const legacySaleItems = readJson('upharma_saleItems');

            // 1. Catégories
            const existingCats = await SupabaseClient.select('categories', `company_id=eq.${companyId}&select=id,name`);
            const catMap = new Map((existingCats || []).map(c => [String(c.name).toUpperCase().trim(), c.id]));
            for (const c of legacyCategories) {
                const name = String(c.name || c.nom || '').trim();
                if (!name) continue;
                const key = name.toUpperCase();
                if (catMap.has(key)) { report.skippedDuplicates.categories++; continue; }
                try {
                    const [inserted] = await SupabaseClient.insert('categories', { company_id: companyId, name, description: c.description || '' });
                    catMap.set(key, inserted.id);
                    report.imported.categories++;
                } catch (e) { report.errors.push(`Catégorie ${name}: ${e.message}`); }
            }

            // 2. Produits (détection doublon par legacy_id ou nom normalisé)
            const existingProds = await SupabaseClient.select('products', `company_id=eq.${companyId}&select=id,name,legacy_id`);
            const prodByLegacy = new Map();
            const prodByName = new Map();
            (existingProds || []).forEach(p => {
                if (p.legacy_id) prodByLegacy.set(String(p.legacy_id), p.id);
                prodByName.set(String(p.name).toUpperCase().trim(), p.id);
            });

            for (const p of legacyProducts) {
                const name = String(p.nom || p.name || '').trim();
                if (!name) continue;
                const legId = p.id != null ? String(p.id) : null;
                if ((legId && prodByLegacy.has(legId)) || prodByName.has(name.toUpperCase())) {
                    report.skippedDuplicates.products++;
                    const existingId = prodByLegacy.get(legId) || prodByName.get(name.toUpperCase());
                    if (legId) prodByLegacy.set(legId, existingId);
                    continue;
                }
                try {
                    const [inserted] = await SupabaseClient.insert('products', {
                        company_id: companyId,
                        name,
                        sku: p.sku || p.reference || '',
                        form_or_brand: p.marque || p.forme || '',
                        cost_price: Math.max(0, Number(p.prix_achat || p.costPrice || 0)),
                        sale_price: Math.max(0, Number(p.prix_vente || p.price || 0)),
                        stock_quantity: Math.max(0, parseInt(p.quantite || 0, 10) || 0),
                        low_stock_threshold: Math.max(0, parseInt(p.seuil_alerte || 10, 10) || 10),
                        expiry_date: p.date_dexpiration || null,
                        custom_fields: p.customFields || {},
                        legacy_id: legId
                    });
                    if (legId) prodByLegacy.set(legId, inserted.id);
                    prodByName.set(name.toUpperCase(), inserted.id);
                    report.imported.products++;
                } catch (e) { report.errors.push(`Produit ${name}: ${e.message}`); }
            }

            // 3. Lots de stock
            for (const b of legacyStocks) {
                const pid = prodByLegacy.get(String(b.productId ?? b.produit_id));
                if (!pid) continue;
                try {
                    await SupabaseClient.insert('stock_batches', {
                        company_id: companyId,
                        product_id: pid,
                        lot_number: b.lotNumber || `LOT-${b.id || Date.now()}`,
                        quantity: Math.max(0, parseInt(b.quantity ?? b.qte ?? 0, 10) || 0),
                        cost_price: Math.max(0, Number(b.costPrice ?? b.pu ?? 0)),
                        sale_price: Math.max(0, Number(b.salePrice ?? 0)),
                        entry_date: b.entryDate || new Date().toISOString().slice(0, 10),
                        expiry_date: b.expiryDate || null,
                        legacy_id: b.id != null ? String(b.id) : null
                    });
                    report.imported.stock_batches++;
                } catch (e) { report.errors.push(`Lot ${b.lotNumber || b.id}: ${e.message}`); }
            }

            // 4. Clients
            const existingClients = await SupabaseClient.select('clients', `company_id=eq.${companyId}&select=id,name,legacy_id`);
            const clientMap = new Map();
            (existingClients || []).forEach(c => {
                if (c.legacy_id) clientMap.set(String(c.legacy_id), c.id);
            });
            for (const c of legacyClients) {
                const legId = c.id != null ? String(c.id) : null;
                if (legId && clientMap.has(legId)) { report.skippedDuplicates.clients++; continue; }
                try {
                    const [inserted] = await SupabaseClient.insert('clients', {
                        company_id: companyId,
                        name: String(c.name || 'Client').trim(),
                        phone: c.phone || '',
                        email: c.email || '',
                        address: c.address || '',
                        legacy_id: legId
                    });
                    if (legId) clientMap.set(legId, inserted.id);
                    report.imported.clients++;
                } catch (e) { report.errors.push(`Client ${c.name}: ${e.message}`); }
            }

            // 5. Ventes & lignes
            const existingSales = await SupabaseClient.select('sales', `company_id=eq.${companyId}&select=id,sale_number,legacy_id`);
            const saleMap = new Map();
            const saleNumSet = new Set((existingSales || []).map(s => s.sale_number));
            (existingSales || []).forEach(s => { if (s.legacy_id) saleMap.set(String(s.legacy_id), s.id); });

            for (const s of legacySales) {
                const legId = s.id != null ? String(s.id) : null;
                const saleNum = s.saleNumber || `MIG-${legId || Date.now()}`;
                if ((legId && saleMap.has(legId)) || saleNumSet.has(saleNum)) {
                    report.skippedDuplicates.sales++;
                    continue;
                }
                try {
                    const total = Math.max(0, Number(s.total || 0));
                    const paid = Math.max(0, Number(s.paidAmount != null ? s.paidAmount : total));
                    const bal = Math.max(0, Number(s.balanceDue != null ? s.balanceDue : total - paid));
                    const [inserted] = await SupabaseClient.insert('sales', {
                        company_id: companyId,
                        sale_number: saleNum,
                        idempotency_key: `mig-${companyId}-${legId || saleNum}`,
                        client_id: s.clientId ? (clientMap.get(String(s.clientId)) || null) : null,
                        client_name: s.clientName || '',
                        total,
                        paid_amount: paid,
                        balance_due: bal,
                        refunded_amount: Math.max(0, Number(s.refundedAmount || 0)),
                        is_credit_sale: Boolean(s.isCreditSale || bal > 0),
                        payment_status: s.status === 'cancelled' ? 'cancelled' : (bal <= 0 ? 'paid' : (paid > 0 ? 'partial' : 'unpaid')),
                        status: s.status === 'cancelled' ? 'cancelled' : 'completed',
                        currency: s.currency === 'USD' ? 'USD' : 'CDF',
                        exchange_rate: Number(s.exchangeRate) > 0 ? Number(s.exchangeRate) : 2300,
                        due_date: s.dueDate || null,
                        observations: s.observations || '',
                        legacy_id: legId,
                        sold_at: s.date || new Date().toISOString()
                    });
                    if (legId) saleMap.set(legId, inserted.id);
                    saleNumSet.add(saleNum);
                    report.imported.sales++;
                } catch (e) { report.errors.push(`Vente ${saleNum}: ${e.message}`); }
            }

            for (const item of legacySaleItems) {
                const rawSid = (item.saleId && typeof item.saleId === 'object') ? item.saleId.id : item.saleId;
                const sid = saleMap.get(String(rawSid));
                const pid = prodByLegacy.get(String(item.productId));
                if (!sid || !pid) continue;
                try {
                    const qty = Math.max(1, parseInt(item.quantity || 1, 10));
                    const price = Math.max(0, Number(item.price || 0));
                    const cost = Math.max(0, Number(item.costPrice || 0));
                    await SupabaseClient.insert('sale_items', {
                        company_id: companyId,
                        sale_id: sid,
                        product_id: pid,
                        product_name: item.productName || 'Produit',
                        quantity: qty,
                        unit_price: price,
                        cost_price: cost,
                        total_cost: cost * qty,
                        estimated_profit: (price - cost) * qty,
                        total: price * qty
                    });
                    report.imported.sale_items++;
                } catch (e) { report.errors.push(`Ligne vente ${rawSid}: ${e.message}`); }
            }

            // 6. Vérification d'intégrité
            const verifyProds = await SupabaseClient.select('products', `company_id=eq.${companyId}&select=id`);
            const verifySales = await SupabaseClient.select('sales', `company_id=eq.${companyId}&select=id`);
            report.integrityVerified = (verifyProds.length >= report.imported.products) && (verifySales.length >= report.imported.sales) && report.errors.length === 0;
            report.finishedAt = new Date().toISOString();
            return report;
        }
    };

    window.MigrationService = MigrationService;
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = MigrationService;
    }
})();

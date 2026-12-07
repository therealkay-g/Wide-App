// ============================================================================
// WIDE V3 — Couche d'accès aux données Supabase (Mode en ligne exclusif)
// Aucune donnée métier n'est persistée localement en mode hors-ligne.
// ============================================================================

const Database = {
    isInitialized: false,
    isCloudReady: true,

    _companyId() {
        const user = window.Auth && Auth.getCurrentUser();
        if (!user || !user.company_id) {
            throw new Error('Session Supabase invalide ou entreprise non associée.');
        }
        return user.company_id;
    },

    _requireOnline() {
        if (!window.SupabaseClient || !SupabaseClient.isConfigured()) {
            throw new Error('Supabase non configuré.');
        }
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
            throw new Error('Connexion Internet perdue : opération impossible en mode déconnecté.');
        }
    },

    _normalizeName(name) {
        return (name && typeof name === 'string') ? name.toUpperCase().trim() : '';
    },

    _mapProduct(row) {
        if (!row) return null;
        return {
            ...row,
            nom: row.name,
            name: row.name,
            marque: row.form_or_brand || '',
            forme: row.form_or_brand || '',
            prix_achat: Number(row.cost_price || 0),
            costPrice: Number(row.cost_price || 0),
            prix_vente: Number(row.sale_price || 0),
            price: Number(row.sale_price || 0),
            quantite: Number(row.stock_quantity || 0),
            seuil_alerte: Number(row.low_stock_threshold || 10),
            date_dexpiration: row.expiry_date || '',
            date_entree: (row.created_at || '').slice(0, 10),
            photo: row.photo_url || '',
            customFields: row.custom_fields || {}
        };
    },

    _mapBatch(row) {
        if (!row) return null;
        return {
            ...row,
            productId: row.product_id,
            produit_id: row.product_id,
            lotNumber: row.lot_number,
            quantity: Number(row.quantity || 0),
            qte: Number(row.quantity || 0),
            costPrice: Number(row.cost_price || 0),
            pu: Number(row.cost_price || 0),
            salePrice: Number(row.sale_price || 0),
            entryDate: row.entry_date || '',
            expiryDate: row.expiry_date || null
        };
    },

    _mapSale(row, payments = [], refunds = []) {
        if (!row) return null;
        return {
            ...row,
            saleNumber: row.sale_number,
            clientId: row.client_id,
            clientName: row.client_name,
            userId: row.user_id,
            total: Number(row.total || 0),
            paidAmount: Number(row.paid_amount || 0),
            balanceDue: Number(row.balance_due || 0),
            refundedAmount: Number(row.refunded_amount || 0),
            isCreditSale: Boolean(row.is_credit_sale),
            paymentStatus: row.payment_status,
            dueDate: row.due_date,
            exchangeRate: Number(row.exchange_rate || 1),
            stockAllocations: row.stock_allocations || [],
            date: row.sold_at,
            payments: payments.map(p => ({
                id: p.id,
                amount: Number(p.amount || 0),
                method: p.method,
                date: p.paid_at,
                userId: p.user_id,
                userName: p.user_name,
                receiptNumber: p.receipt_number
            })),
            refunds: refunds.map(r => ({
                id: r.id,
                amount: Number(r.amount || 0),
                method: r.method,
                date: r.refunded_at,
                userId: r.user_id,
                userName: r.user_name
            }))
        };
    },

    _mapSaleItem(row) {
        if (!row) return null;
        return {
            ...row,
            saleId: row.sale_id,
            productId: row.product_id,
            productName: row.product_name,
            quantity: Number(row.quantity || 0),
            price: Number(row.unit_price || 0),
            costPrice: Number(row.cost_price || 0),
            totalCost: Number(row.total_cost || 0),
            estimatedProfit: Number(row.estimated_profit || 0),
            total: Number(row.total || 0)
        };
    },

    async init() {
        Database._requireOnline();
        const ok = await SupabaseClient.ping();
        if (!ok) {
            throw new Error('Impossible de joindre le serveur Supabase.');
        }
        Database.isInitialized = true;
        return true;
    },

    // ------------------------------------------------------------------------
    // UTILISATEURS & RÔLES
    // ------------------------------------------------------------------------
    users: {
        async getAll() {
            Database._requireOnline();
            const rows = await SupabaseClient.select('profiles', `company_id=eq.${Database._companyId()}&order=created_at.asc`);
            return (rows || []).map(p => ({
                id: p.id,
                company_id: p.company_id,
                username: p.username,
                fullName: p.full_name,
                role: p.role,
                isActive: p.is_active,
                createdAt: p.created_at
            }));
        },
        async toArray() { return Database.users.getAll(); },
        async getById(id) {
            const rows = await SupabaseClient.select('profiles', `id=eq.${id}&company_id=eq.${Database._companyId()}`);
            const p = rows && rows[0];
            return p ? { id: p.id, username: p.username, fullName: p.full_name, role: p.role, isActive: p.is_active, createdAt: p.created_at } : null;
        },
        async update(id, data) {
            Database._requireOnline();
            const patch = {};
            if (data.fullName !== undefined) patch.full_name = data.fullName;
            if (data.role !== undefined) patch.role = data.role;
            if (data.isActive !== undefined) patch.is_active = data.isActive;
            patch.updated_at = new Date().toISOString();
            const rows = await SupabaseClient.update('profiles', `id=eq.${id}&company_id=eq.${Database._companyId()}`, patch);
            return rows && rows[0] ? rows[0] : null;
        }
    },

    roles: {
        async getAll() {
            Database._requireOnline();
            return (await SupabaseClient.select('roles', 'select=*')) || [];
        },
        async toArray() { return Database.roles.getAll(); }
    },

    // ------------------------------------------------------------------------
    // PARAMÈTRES COMMERCIAUX & ENTREPRISE
    // ------------------------------------------------------------------------
    settings: {
        async getAll() {
            Database._requireOnline();
            const cid = Database._companyId();
            const [companies, settings] = await Promise.all([
                SupabaseClient.select('companies', `id=eq.${cid}&select=*`),
                SupabaseClient.select('business_settings', `company_id=eq.${cid}&select=*`)
            ]);
            const c = (companies && companies[0]) || {};
            const s = (settings && settings[0]) || {};
            return {
                companyId: cid,
                pharmacyName: c.name || 'WIDE - Mon commerce',
                businessName: c.name || 'WIDE - Mon commerce',
                businessType: c.business_type || 'general',
                pharmacyAddress: c.address || '',
                pharmacyPhones: c.phones || '',
                pharmacyEmail: c.email || '',
                pharmacyRCCM: c.rccm || '',
                pharmacyIdNat: c.id_nat || '',
                pharmacyImpot: c.tax_number || '',
                pharmacyLogo: c.logo_url || '',
                mainCurrency: s.main_currency || 'CDF',
                exchangeRate: Number(s.exchange_rate || 2300),
                exchangeRateUpdatedAt: s.exchange_rate_updated_at || null,
                lastExchangeUpdate: s.exchange_rate_updated_at || null,
                printFormat: s.print_format || '80mm',
                alertExpiryDays: Number(s.alert_expiry_days ?? 30),
                alertLowStock: Number(s.alert_low_stock ?? 10),
                invoiceFooter: s.invoice_footer || 'LES MARCHANDISES VENDUES NE SONT NI REPRISES NI ECHANGEES'
            };
        },
        async set(key, value) {
            Database._requireOnline();
            const cid = Database._companyId();
            const companyMap = {
                pharmacyName: 'name',
                businessName: 'name',
                businessType: 'business_type',
                pharmacyAddress: 'address',
                pharmacyPhones: 'phones',
                pharmacyEmail: 'email',
                pharmacyRCCM: 'rccm',
                pharmacyIdNat: 'id_nat',
                pharmacyImpot: 'tax_number',
                pharmacyLogo: 'logo_url'
            };
            const settingsMap = {
                mainCurrency: 'main_currency',
                exchangeRate: 'exchange_rate',
                exchangeRateUpdatedAt: 'exchange_rate_updated_at',
                lastExchangeUpdate: 'exchange_rate_updated_at',
                printFormat: 'print_format',
                alertExpiryDays: 'alert_expiry_days',
                alertLowStock: 'alert_low_stock',
                invoiceFooter: 'invoice_footer'
            };
            if (companyMap[key]) {
                await SupabaseClient.update('companies', `id=eq.${cid}`, {
                    [companyMap[key]]: value,
                    updated_at: new Date().toISOString()
                });
                return true;
            }
            if (settingsMap[key]) {
                await SupabaseClient.update('business_settings', `company_id=eq.${cid}`, {
                    [settingsMap[key]]: value,
                    updated_at: new Date().toISOString()
                });
                return true;
            }
            return true;
        },
        async saveMany(values) {
            Database._requireOnline();
            const cid = Database._companyId();
            const companyPatch = { updated_at: new Date().toISOString() };
            const settingsPatch = { updated_at: new Date().toISOString() };
            if (values.pharmacyName !== undefined) companyPatch.name = values.pharmacyName;
            if (values.businessType !== undefined) companyPatch.business_type = values.businessType;
            if (values.pharmacyAddress !== undefined) companyPatch.address = values.pharmacyAddress;
            if (values.pharmacyPhones !== undefined) companyPatch.phones = values.pharmacyPhones;
            if (values.pharmacyEmail !== undefined) companyPatch.email = values.pharmacyEmail;
            if (values.pharmacyRCCM !== undefined) companyPatch.rccm = values.pharmacyRCCM;
            if (values.pharmacyIdNat !== undefined) companyPatch.id_nat = values.pharmacyIdNat;
            if (values.pharmacyImpot !== undefined) companyPatch.tax_number = values.pharmacyImpot;
            if (values.mainCurrency !== undefined) settingsPatch.main_currency = values.mainCurrency;
            if (values.exchangeRate !== undefined) settingsPatch.exchange_rate = values.exchangeRate;
            if (values.exchangeRateUpdatedAt !== undefined) settingsPatch.exchange_rate_updated_at = values.exchangeRateUpdatedAt;
            if (values.printFormat !== undefined) settingsPatch.print_format = values.printFormat;
            if (values.alertExpiryDays !== undefined) settingsPatch.alert_expiry_days = values.alertExpiryDays;
            if (values.alertLowStock !== undefined) settingsPatch.alert_low_stock = values.alertLowStock;

            if (Object.keys(companyPatch).length > 1) {
                await SupabaseClient.update('companies', `id=eq.${cid}`, companyPatch);
            }
            if (Object.keys(settingsPatch).length > 1) {
                await SupabaseClient.update('business_settings', `company_id=eq.${cid}`, settingsPatch);
            }
            return true;
        }
    },

    // ------------------------------------------------------------------------
    // PRODUITS
    // ------------------------------------------------------------------------
    products: {
        async getAll() {
            Database._requireOnline();
            const rows = await SupabaseClient.select('products', `company_id=eq.${Database._companyId()}&is_active=eq.true&order=name.asc`);
            return (rows || []).map(Database._mapProduct);
        },
        async toArray() { return Database.products.getAll(); },
        async getById(id) {
            Database._requireOnline();
            const rows = await SupabaseClient.select('products', `id=eq.${id}&company_id=eq.${Database._companyId()}`);
            return rows && rows[0] ? Database._mapProduct(rows[0]) : null;
        },
        async add(product) {
            Database._requireOnline();
            const payload = {
                company_id: Database._companyId(),
                name: String(product.nom || product.name || '').trim(),
                sku: product.sku || product.reference || '',
                form_or_brand: product.marque || product.forme || '',
                cost_price: Math.max(0, Number(product.prix_achat ?? product.costPrice ?? 0)),
                sale_price: Math.max(0, Number(product.prix_vente ?? product.price ?? 0)),
                stock_quantity: Math.max(0, parseInt(product.quantite ?? 0, 10) || 0),
                low_stock_threshold: Math.max(0, parseInt(product.seuil_alerte ?? 10, 10) || 10),
                expiry_date: product.date_dexpiration || null,
                photo_url: product.photo || '',
                custom_fields: product.customFields || {}
            };
            const [created] = await SupabaseClient.insert('products', payload);
            return Database._mapProduct(created);
        },
        async create(p) { return Database.products.add(p); },
        async update(id, data) {
            Database._requireOnline();
            const patch = { updated_at: new Date().toISOString() };
            if (data.nom !== undefined || data.name !== undefined) patch.name = data.nom ?? data.name;
            if (data.marque !== undefined || data.forme !== undefined) patch.form_or_brand = data.marque ?? data.forme;
            if (data.prix_achat !== undefined || data.costPrice !== undefined) patch.cost_price = Number(data.prix_achat ?? data.costPrice);
            if (data.prix_vente !== undefined || data.price !== undefined) patch.sale_price = Number(data.prix_vente ?? data.price);
            if (data.quantite !== undefined) patch.stock_quantity = parseInt(data.quantite, 10) || 0;
            if (data.seuil_alerte !== undefined) patch.low_stock_threshold = parseInt(data.seuil_alerte, 10) || 10;
            if (data.date_dexpiration !== undefined) patch.expiry_date = data.date_dexpiration || null;
            if (data.customFields !== undefined) patch.custom_fields = data.customFields;
            const [updated] = await SupabaseClient.update('products', `id=eq.${id}&company_id=eq.${Database._companyId()}`, patch);
            return Database._mapProduct(updated);
        },
        async delete(id) {
            Database._requireOnline();
            await SupabaseClient.update('products', `id=eq.${id}&company_id=eq.${Database._companyId()}`, { is_active: false });
            return true;
        },
        async isMedocExists(nom) {
            const list = await Database.products.getAll();
            const target = Database._normalizeName(nom);
            return list.some(p => Database._normalizeName(p.nom) === target);
        },
        async getMedocIdByName(nom) {
            const list = await Database.products.getAll();
            const target = Database._normalizeName(nom);
            const found = list.find(p => Database._normalizeName(p.nom) === target);
            return found ? found.id : null;
        },
        async getMedocsForListPreview() {
            const products = await Database.products.getAll();
            return products.map(p => [
                p.nom || '',
                p.marque || '',
                p.date_entree || '',
                p.date_dexpiration || '',
                p.prix_achat || 0,
                p.prix_vente || 0,
                p.quantite || 0,
                p.id
            ]);
        },
        async updateMedocFields(ancienNom, champs, valeurs) {
            const id = await Database.products.getMedocIdByName(ancienNom);
            if (!id) throw new Error('Produit introuvable');
            const data = {};
            champs.forEach((c, idx) => { data[c] = valeurs[idx]; });
            return await Database.products.update(id, data);
        },
        async updateMedocQuantityById(id, qty) {
            return await Database.products.update(id, { quantite: parseInt(qty, 10) || 0 });
        },
        async deleteMedoc(nom) {
            const id = await Database.products.getMedocIdByName(nom);
            if (id) await Database.products.delete(id);
            return true;
        },
        async getMedocQuantityById(id) {
            const p = await Database.products.getById(id);
            return p ? Number(p.quantite || 0) : 0;
        }
    },

    // ------------------------------------------------------------------------
    // CATÉGORIES
    // ------------------------------------------------------------------------
    categories: {
        async getAll() {
            Database._requireOnline();
            return (await SupabaseClient.select('categories', `company_id=eq.${Database._companyId()}&order=name.asc`)) || [];
        },
        async add(cat) {
            Database._requireOnline();
            const [created] = await SupabaseClient.insert('categories', {
                company_id: Database._companyId(),
                name: String(cat.name || cat.nom || '').trim(),
                description: cat.description || ''
            });
            return created;
        }
    },

    // ------------------------------------------------------------------------
    // CLIENTS
    // ------------------------------------------------------------------------
    clients: {
        async getAll() {
            Database._requireOnline();
            return (await SupabaseClient.select('clients', `company_id=eq.${Database._companyId()}&order=name.asc`)) || [];
        },
        async toArray() { return Database.clients.getAll(); },
        async getById(id) {
            Database._requireOnline();
            const rows = await SupabaseClient.select('clients', `id=eq.${id}&company_id=eq.${Database._companyId()}`);
            return (rows && rows[0]) || null;
        },
        async add(client) {
            Database._requireOnline();
            const [created] = await SupabaseClient.insert('clients', {
                company_id: Database._companyId(),
                name: String(client.name || '').trim(),
                phone: client.phone || '',
                email: client.email || '',
                address: client.address || ''
            });
            return created;
        },
        async update(id, data) {
            Database._requireOnline();
            const [updated] = await SupabaseClient.update('clients', `id=eq.${id}&company_id=eq.${Database._companyId()}`, {
                name: data.name,
                phone: data.phone || '',
                email: data.email || '',
                address: data.address || '',
                updated_at: new Date().toISOString()
            });
            return updated;
        },
        async delete(id) {
            Database._requireOnline();
            await SupabaseClient.remove('clients', `id=eq.${id}&company_id=eq.${Database._companyId()}`);
            return true;
        }
    },

    // ------------------------------------------------------------------------
    // STOCK (LOTS) & MOUVEMENTS
    // ------------------------------------------------------------------------
    stock: {
        async getAll() {
            Database._requireOnline();
            const rows = await SupabaseClient.select('stock_batches', `company_id=eq.${Database._companyId()}&order=expiry_date.asc.nullslast`);
            return (rows || []).map(Database._mapBatch);
        },
        async toArray() { return Database.stock.getAll(); },
        async getById(id) {
            Database._requireOnline();
            const rows = await SupabaseClient.select('stock_batches', `id=eq.${id}&company_id=eq.${Database._companyId()}`);
            return rows && rows[0] ? Database._mapBatch(rows[0]) : null;
        },
        async add(batch) {
            Database._requireOnline();
            const [created] = await SupabaseClient.insert('stock_batches', {
                company_id: Database._companyId(),
                product_id: batch.productId || batch.produit_id,
                lot_number: batch.lotNumber || `LOT-${Date.now()}`,
                quantity: parseInt(batch.quantity ?? batch.qte ?? 0, 10) || 0,
                cost_price: Number(batch.costPrice ?? batch.pu ?? 0),
                sale_price: Number(batch.salePrice ?? 0),
                entry_date: batch.entryDate || new Date().toISOString().slice(0, 10),
                expiry_date: batch.expiryDate || null
            });
            return Database._mapBatch(created);
        },
        async update(id, data) {
            Database._requireOnline();
            const patch = {};
            if (data.lotNumber !== undefined) patch.lot_number = data.lotNumber;
            if (data.quantity !== undefined || data.qte !== undefined) patch.quantity = parseInt(data.quantity ?? data.qte, 10) || 0;
            if (data.costPrice !== undefined) patch.cost_price = Number(data.costPrice);
            if (data.expiryDate !== undefined) patch.expiry_date = data.expiryDate || null;
            const [updated] = await SupabaseClient.update('stock_batches', `id=eq.${id}&company_id=eq.${Database._companyId()}`, patch);
            return Database._mapBatch(updated);
        },
        async delete(id) {
            Database._requireOnline();
            await SupabaseClient.remove('stock_batches', `id=eq.${id}&company_id=eq.${Database._companyId()}`);
            return true;
        }
    },

    mouvements: {
        async getAll() {
            Database._requireOnline();
            const rows = await SupabaseClient.select('stock_movements', `company_id=eq.${Database._companyId()}&order=created_at.desc`);
            return (rows || []).map(m => ({
                ...m,
                produit_id: m.product_id,
                qte: m.quantity,
                pu: Number(m.unit_cost || 0),
                pv: Number(m.unit_price || 0),
                typ: m.movement_type === 'out' ? 'sortie' : 'entree',
                date: m.created_at
            }));
        },
        async add(mvt) {
            Database._requireOnline();
            const user = window.Auth && Auth.getCurrentUser();
            const [created] = await SupabaseClient.insert('stock_movements', {
                company_id: Database._companyId(),
                product_id: mvt.produit_id || mvt.productId,
                movement_type: (mvt.typ === 'sortie' || mvt.movement_type === 'out') ? 'out' : 'in',
                quantity: Math.max(1, parseInt(mvt.qte || mvt.quantity || 1, 10)),
                unit_cost: Number(mvt.pu || 0),
                unit_price: Number(mvt.pv || 0),
                reason: mvt.reason || mvt.designation || '',
                reference_number: mvt.saleNumber || mvt.lotNumber || '',
                user_id: user?.id || null
            });
            return created;
        },
        async updateMedocQuantityById() { return true; },
        async updateMedocDesignationById() { return true; }
    },

    // ------------------------------------------------------------------------
    // VENTES & TRANSACTIONS ATOMIQUES (RPC POSTGRESQL)
    // ------------------------------------------------------------------------
    sales: {
        async getAll() {
            Database._requireOnline();
            const cid = Database._companyId();
            const [salesRows, payRows, refRows] = await Promise.all([
                SupabaseClient.select('sales', `company_id=eq.${cid}&order=sold_at.desc`),
                SupabaseClient.select('payments', `company_id=eq.${cid}&order=paid_at.asc`),
                SupabaseClient.select('refunds', `company_id=eq.${cid}&order=refunded_at.asc`)
            ]);
            const payMap = new Map();
            (payRows || []).forEach(p => {
                if (!payMap.has(p.sale_id)) payMap.set(p.sale_id, []);
                payMap.get(p.sale_id).push(p);
            });
            const refMap = new Map();
            (refRows || []).forEach(r => {
                if (!refMap.has(r.sale_id)) refMap.set(r.sale_id, []);
                refMap.get(r.sale_id).push(r);
            });
            return (salesRows || []).map(s => Database._mapSale(s, payMap.get(s.id) || [], refMap.get(s.id) || []));
        },
        async toArray() { return Database.sales.getAll(); },
        async getById(id) {
            Database._requireOnline();
            const cid = Database._companyId();
            const [salesRows, payRows, refRows] = await Promise.all([
                SupabaseClient.select('sales', `id=eq.${id}&company_id=eq.${cid}`),
                SupabaseClient.select('payments', `sale_id=eq.${id}&company_id=eq.${cid}&order=paid_at.asc`),
                SupabaseClient.select('refunds', `sale_id=eq.${id}&company_id=eq.${cid}&order=refunded_at.asc`)
            ]);
            if (!salesRows || !salesRows[0]) return null;
            return Database._mapSale(salesRows[0], payRows || [], refRows || []);
        },
        async createAtomic(payload) {
            Database._requireOnline();
            const res = await SupabaseClient.rpc('create_sale_atomic', { p_payload: payload });
            if (!res || !res.sale) throw new Error('Réponse invalide du serveur lors de la validation.');
            return Database._mapSale(res.sale);
        },
        async recordCreditPayment(saleId, amount, method) {
            Database._requireOnline();
            return await SupabaseClient.rpc('record_credit_payment_atomic', {
                p_sale_id: saleId,
                p_amount: Number(amount),
                p_method: method || 'Espèces'
            });
        },
        async cancelAtomic(saleId, refundMethod) {
            Database._requireOnline();
            return await SupabaseClient.rpc('cancel_sale_atomic', {
                p_sale_id: saleId,
                p_refund_method: refundMethod || 'Espèces'
            });
        }
    },

    saleItems: {
        async getAll() {
            Database._requireOnline();
            const rows = await SupabaseClient.select('sale_items', `company_id=eq.${Database._companyId()}`);
            return (rows || []).map(Database._mapSaleItem);
        },
        async toArray() { return Database.saleItems.getAll(); },
        async getBySaleId(saleId) {
            Database._requireOnline();
            const rows = await SupabaseClient.select('sale_items', `sale_id=eq.${saleId}&company_id=eq.${Database._companyId()}`);
            return (rows || []).map(Database._mapSaleItem);
        }
    },

    // ------------------------------------------------------------------------
    // PARAMÈTRES D'IMPRESSION (SUPABASE)
    // ------------------------------------------------------------------------
    printerSettings: {
        async get() {
            Database._requireOnline();
            const rows = await SupabaseClient.select('printer_settings', `company_id=eq.${Database._companyId()}&limit=1`);
            return (rows && rows[0]) || null;
        },
        async save(cfg) {
            Database._requireOnline();
            const cid = Database._companyId();
            const existing = await Database.printerSettings.get();
            const payload = {
                company_id: cid,
                adapter_type: cfg.adapterType || 'browser',
                printer_name: cfg.printerName || 'Imprimante par défaut',
                device_address: cfg.deviceAddress || '',
                paper_width: cfg.paperWidth === '58mm' ? '58mm' : '80mm',
                auto_print: Boolean(cfg.autoPrint),
                encoding: cfg.encoding || 'cp858',
                updated_at: new Date().toISOString()
            };
            if (existing && existing.id) {
                const [updated] = await SupabaseClient.update('printer_settings', `id=eq.${existing.id}&company_id=eq.${cid}`, payload);
                return updated;
            }
            const [created] = await SupabaseClient.insert('printer_settings', payload);
            return created;
        }
    }
};

window.Database = Database;

// ============================================================================
// WIDE V3 — Suite de tests automatisés (Node.js)
// Exécution : node tests/run_tests.js
// ============================================================================
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'assets', 'public');

// Mock minimal navigateur pour charger les modules UMD/IIFE
const memStorage = new Map();
global.localStorage = {
    getItem: (k) => (memStorage.has(k) ? memStorage.get(k) : null),
    setItem: (k, v) => memStorage.set(k, String(v)),
    removeItem: (k) => memStorage.delete(k)
};
global.window = global;
global.navigator = { onLine: true, userAgent: 'NodeTest' };
global.document = {
    addEventListener: () => {},
    getElementById: () => null,
    createElement: () => ({ click: () => {} })
};
global.btoa = (str) => Buffer.from(str, 'binary').toString('base64');

let passed = 0;
let failed = 0;
const results = [];

async function test(name, fn) {
    try {
        await fn();
        passed++;
        results.push({ name, status: 'PASS' });
        console.log(`PASS: ${name}`);
    } catch (err) {
        failed++;
        results.push({ name, status: 'FAIL', error: err.message });
        console.error(`FAIL: ${name} -> ${err.message}`);
    }
}

(async () => {
    // 1. Vérification syntaxique de tous les fichiers JS (hors libs/)
    await test('Syntaxe JavaScript valide sur tous les fichiers WIDE V3', () => {
        const walk = (dir) => {
            let files = [];
            for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
                const full = path.join(dir, entry.name);
                if (entry.isDirectory()) {
                    if (entry.name !== 'libs') files = files.concat(walk(full));
                } else if (entry.name.endsWith('.js')) {
                    files.push(full);
                }
            }
            return files;
        };
        const jsFiles = [...walk(path.join(PUBLIC_DIR, 'js')), path.join(PUBLIC_DIR, 'sw.js')];
        for (const f of jsFiles) {
            execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' });
        }
        assert(jsFiles.length >= 20, `Attendu >= 20 fichiers JS, trouvé ${jsFiles.length}`);
    });

    // 2. Sécurité : aucune clé service_role dans le frontend
    await test('Sécurité : aucune clé service_role dans assets/public', () => {
        const checkDir = (dir) => {
            for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
                const full = path.join(dir, entry.name);
                if (entry.isDirectory()) {
                    if (entry.name !== 'libs') checkDir(full);
                } else if (/\.(js|html|json)$/i.test(entry.name)) {
                    const txt = fs.readFileSync(full, 'utf8');
                    assert(!/SUPABASE_SERVICE_ROLE_KEY\s*=\s*['"][^'"]+['"]/i.test(txt), `Secret potentiel dans ${full}`);
                }
            }
        };
        checkDir(PUBLIC_DIR);
    });

    // 3. Intégrité des références HTML et Service Worker
    await test('Intégrité des références script/link dans app.html et index.html', () => {
        for (const htmlFile of ['app.html', 'index.html']) {
            const content = fs.readFileSync(path.join(PUBLIC_DIR, htmlFile), 'utf8');
            const matches = [...content.matchAll(/(?:src|href)="(js\/[^"]+|css\/[^"]+|assets\/[^"]+|manifest\.json)"/g)];
            for (const m of matches) {
                const target = path.join(PUBLIC_DIR, m[1]);
                assert(fs.existsSync(target), `Fichier référencé manquant (${htmlFile}): ${m[1]}`);
            }
        }
        const swContent = fs.readFileSync(path.join(PUBLIC_DIR, 'sw.js'), 'utf8');
        assert(swContent.includes('./js/config/env.js'), 'env.js absent du SW');
        assert(swContent.includes('./js/services/supabase-client.js'), 'supabase-client.js absent du SW');
        assert(swContent.includes('./js/printers/printer-manager.js'), 'printer-manager.js absent du SW');
        assert(swContent.includes('./js/modules/printers.js'), 'printers.js absent du SW');
        assert(swContent.includes('supabase.co'), 'SW doit ignorer supabase.co');
    });

    // 4. Tests EscPosEncoder (58mm, 80mm, accents, QR)
    const EscPosEncoder = require(path.join(PUBLIC_DIR, 'js', 'printers', 'escpos-encoder.js'));

    await test('EscPosEncoder : format 58mm (32 col) et 80mm (48 col) + retours à la ligne', () => {
        const r58 = EscPosEncoder.buildTestReceipt({ settings: { pharmacyName: 'WIDE COMMERCE' }, paperWidth: '58mm' });
        const r80 = EscPosEncoder.buildTestReceipt({ settings: { pharmacyName: 'WIDE COMMERCE' }, paperWidth: '80mm' });
        assert(r58.bytes instanceof Uint8Array && r58.bytes.length > 50);
        assert(r80.bytes instanceof Uint8Array && r80.bytes.length > 50);
        const lines58 = r58.preview.split('\n');
        assert(lines58.every(l => l.length <= 32), 'Ligne > 32 caractères en mode 58mm');
        const lines80 = r80.preview.split('\n');
        assert(lines80.every(l => l.length <= 48), 'Ligne > 48 caractères en mode 80mm');
    });

    await test('EscPosEncoder : encodage CP858 des caractères accentués et QR code', () => {
        const bytes = EscPosEncoder.encodeTextBytes('Café € à côté', 'cp858');
        assert(bytes.includes(0x82), 'é doit être encodé 0x82 en CP858');
        assert(bytes.includes(0xD5), '€ doit être encodé 0xD5 en CP858');
        assert(bytes.includes(0x85), 'à doit être encodé 0x85 en CP858');
        const saleReceipt = EscPosEncoder.buildSaleReceipt({
            sale: { saleNumber: 'V-20261207-001', total: 15000, paidAmount: 10000, balanceDue: 5000, currency: 'CDF' },
            items: [{ productName: 'Paracétamol 500mg Boîte', quantity: 2, price: 7500, total: 15000 }],
            client: { name: 'Jean Kabila' },
            settings: { pharmacyName: 'WIDE KINDU', pharmacyAddress: 'Avenue du 30 Juin, n° 12', pharmacyRCCM: 'CD/KND/RCCM/24-B-00123' },
            paperWidth: '80mm'
        });
        assert(saleReceipt.preview.includes('V-20261207-001'));
        assert(saleReceipt.preview.includes('Reste du:'));
        assert(saleReceipt.preview.includes('[QR: V-20261207-001]'));
    });

    // 5. Tests PrinterManager
    const PrinterManager = require(path.join(PUBLIC_DIR, 'js', 'printers', 'printer-manager.js'));

    await test('PrinterManager : configuration, autoPrint et hook SDK FflexyPOS', async () => {
        await PrinterManager.saveConfig({ adapterType: 'escpos_tcp', printerName: 'FP-323', deviceAddress: '192.168.1.50:9100', paperWidth: '58mm', autoPrint: true });
        assert.strictEqual(PrinterManager.isAutoPrintEnabled(), true);
        const st = await PrinterManager.getPrinterStatus();
        assert.strictEqual(st.paperWidth, '58mm');
        assert.strictEqual(st.printerName, 'FP-323');

        let vendorCalled = false;
        PrinterManager.registerVendorSdk({
            discover: async () => [{ name: 'FflexyPOS Built-in', address: 'internal', adapterType: 'fflexypos_vendor' }],
            connect: async () => { vendorCalled = true; return { connected: true }; }
        });
        const found = await PrinterManager.discoverPrinters('fflexypos_vendor');
        assert.strictEqual(found[0].name, 'FflexyPOS Built-in');
        await PrinterManager.connectPrinter(found[0]);
        assert.strictEqual(vendorCalled, true);
    });

    // 6. Tests SupabaseClient (mode en ligne obligatoire)
    require(path.join(PUBLIC_DIR, 'js', 'config', 'env.js'));
    const SupabaseClient = require(path.join(PUBLIC_DIR, 'js', 'services', 'supabase-client.js'));

    await test('SupabaseClient : bloque les opérations si hors-ligne ou non configuré', async () => {
        window.WIDE_ENV.saveConfig('https://demo.supabase.co', 'anon-key-test');
        global.navigator.onLine = false;
        await assert.rejects(
            () => SupabaseClient.rpc('create_sale_atomic', { p_payload: {} }),
            /Connexion Internet requise/i
        );
        global.navigator.onLine = true;
    });

    // 7. Tests MigrationService (audit + migration simulée sans suppression locale)
    const MigrationService = require(path.join(PUBLIC_DIR, 'js', 'services', 'migration-service.js'));

    await test('MigrationService : audit localStorage et migration avec détection des doublons', async () => {
        localStorage.setItem('upharma_products', JSON.stringify([
            { id: 1, nom: 'Produit A', prix_achat: 100, prix_vente: 200, quantite: 10 },
            { id: 2, nom: 'Produit B', prix_achat: 50, prix_vente: 120, quantite: 5 }
        ]));
        localStorage.setItem('upharma_clients', JSON.stringify([{ id: 10, name: 'Client Test' }]));
        localStorage.setItem('upharma_sales', JSON.stringify([{ id: 100, saleNumber: 'V-001', clientId: 10, total: 200, paidAmount: 200 }]));
        localStorage.setItem('upharma_saleItems', JSON.stringify([{ saleId: 100, productId: 1, productName: 'Produit A', quantity: 1, price: 200 }]));

        const audit = await MigrationService.auditLocalData();
        assert.strictEqual(audit.localStorage.upharma_products, 2);
        assert.strictEqual(audit.localStorage.upharma_sales, 1);

        // Mock Auth & SupabaseClient pour simuler la migration
        global.Auth = { getCurrentUser: () => ({ id: 'u-1', company_id: 'comp-1' }) };
        const inserted = [];
        SupabaseClient.select = async (table) => {
            if (table === 'products') return [{ id: 'p-existing', name: 'Produit A', legacy_id: '1' }];
            return [];
        };
        SupabaseClient.insert = async (table, payload) => {
            const row = { id: `${table}-${inserted.length + 1}`, ...payload };
            inserted.push({ table, row });
            return [row];
        };

        const report = await MigrationService.migrateToSupabase();
        assert.strictEqual(report.skippedDuplicates.products, 1);
        assert.strictEqual(report.imported.products, 1);
        assert.strictEqual(report.imported.clients, 1);
        assert.strictEqual(report.imported.sales, 1);
        assert.strictEqual(report.imported.sale_items, 1);
        // Vérifier que les anciennes données locales n'ont pas été supprimées
        assert(localStorage.getItem('upharma_products') !== null);
    });

    console.log(`\nRésumé: ${passed} réussi(s), ${failed} échoué(s).`);
    process.exit(failed > 0 ? 1 : 0);
})();

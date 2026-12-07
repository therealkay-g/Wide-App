// ============================================================================
// WIDE V3 — Module UI : Paramètres → Imprimantes
// ============================================================================
const PrintersModule = {
    _discovered: [],

    async render(container) {
        const status = await PrinterManager.getPrinterStatus();
        const adapters = Object.entries(PrinterManager.Adapters);

        container.innerHTML = `
            <section class="printers-page">
                <div class="page-header" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:20px;">
                    <div>
                        <h2>Paramètres → Imprimantes</h2>
                        <p style="color:var(--gray-500);">Configuration ESC/POS (Bluetooth, USB, Réseau 9100, FflexyPOS, Windows Tauri, Android)</p>
                    </div>
                    <span class="badge ${status.connected ? 'success' : ''}" style="padding:8px 14px;border-radius:20px;background:${status.connected ? 'rgba(16,185,129,.15)' : 'rgba(245,158,11,.15)'};color:${status.connected ? '#10b981' : '#f59e0b'};font-weight:600;">
                        ${status.connected ? 'Connectée : ' + status.printerName : 'Non connectée (' + status.adapterLabel + ')'}
                    </span>
                </div>

                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:20px;">
                    <div class="card" style="padding:20px;background:var(--gray-50);border-radius:16px;border:1px solid var(--gray-200);">
                        <h3 style="margin-top:0;">Configuration de l'imprimante</h3>
                        <div class="form-group" style="margin-bottom:14px;">
                            <label>Type de pilote / adaptateur</label>
                            <select id="printerAdapterSelect" style="width:100%;padding:10px;border-radius:8px;border:1px solid var(--gray-200);">
                                ${adapters.map(([key, a]) => `<option value="${key}" ${status.adapterType === key ? 'selected' : ''}>${a.label}</option>`).join('')}
                            </select>
                        </div>
                        <div class="form-group" style="margin-bottom:14px;">
                            <label>Nom de l'imprimante</label>
                            <input id="printerNameInput" type="text" value="${status.printerName || ''}" placeholder="Ex: FlexyPOS FP-323" style="width:100%;padding:10px;border-radius:8px;border:1px solid var(--gray-200);">
                        </div>
                        <div class="form-group" style="margin-bottom:14px;">
                            <label>Adresse MAC / IP:Port / Périphérique</label>
                            <input id="printerAddressInput" type="text" value="${status.deviceAddress || ''}" placeholder="Ex: 00:11:22:33:44:55 ou 192.168.1.100:9100" style="width:100%;padding:10px;border-radius:8px;border:1px solid var(--gray-200);">
                        </div>
                        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px;">
                            <div class="form-group">
                                <label>Format papier</label>
                                <select id="printerWidthSelect" style="width:100%;padding:10px;border-radius:8px;border:1px solid var(--gray-200);">
                                    <option value="80mm" ${status.paperWidth === '80mm' ? 'selected' : ''}>80 mm (48 col.)</option>
                                    <option value="58mm" ${status.paperWidth === '58mm' ? 'selected' : ''}>58 mm (32 col.)</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Encodage accents</label>
                                <select id="printerEncodingSelect" style="width:100%;padding:10px;border-radius:8px;border:1px solid var(--gray-200);">
                                    <option value="cp858" ${status.encoding === 'cp858' ? 'selected' : ''}>CP858 (Standard ESC/POS)</option>
                                    <option value="utf8" ${status.encoding === 'utf8' ? 'selected' : ''}>UTF-8</option>
                                </select>
                            </div>
                        </div>
                        <label style="display:flex;align-items:center;gap:10px;margin-bottom:16px;cursor:pointer;">
                            <input id="printerAutoPrintCheck" type="checkbox" ${status.autoPrint ? 'checked' : ''}>
                            <span>Impression automatique après confirmation de vente par Supabase</span>
                        </label>
                        <div style="display:flex;gap:10px;flex-wrap:wrap;">
                            <button id="savePrinterCfgBtn" class="btn-primary"><i class="fas fa-save"></i> Enregistrer</button>
                            <button id="connectPrinterBtn" class="btn-secondary"><i class="fas fa-plug"></i> Connecter</button>
                            <button id="disconnectPrinterBtn" class="btn-secondary"><i class="fas fa-unlink"></i> Déconnecter</button>
                            <button id="testPrintBtn" class="btn-primary" style="background:#f59e0b;"><i class="fas fa-print"></i> Impression test</button>
                        </div>
                    </div>

                    <div class="card" style="padding:20px;background:var(--gray-50);border-radius:16px;border:1px solid var(--gray-200);">
                        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                            <h3 style="margin:0;">Recherche d'imprimantes</h3>
                            <button id="discoverPrintersBtn" class="btn-primary"><i class="fas fa-search"></i> Rechercher</button>
                        </div>
                        <div id="discoveredPrintersList" style="min-height:110px;margin-bottom:16px;">
                            <p style="color:var(--gray-500);font-size:13px;">Cliquez sur « Rechercher » pour détecter les périphériques disponibles sur cet appareil.</p>
                        </div>
                        <h4>Aperçu ticket (${status.paperWidth})</h4>
                        <pre id="printerPreviewBox" style="background:#0f172a;color:#e2e8f0;padding:12px;border-radius:10px;font-size:11px;overflow:auto;max-height:240px;">${PrinterManager.buildPreviewText(status.paperWidth)}</pre>
                    </div>
                </div>
            </section>
        `;

        const readForm = () => ({
            adapterType: document.getElementById('printerAdapterSelect').value,
            printerName: document.getElementById('printerNameInput').value.trim() || 'Imprimante',
            deviceAddress: document.getElementById('printerAddressInput').value.trim(),
            paperWidth: document.getElementById('printerWidthSelect').value,
            encoding: document.getElementById('printerEncodingSelect').value,
            autoPrint: document.getElementById('printerAutoPrintCheck').checked
        });

        document.getElementById('printerWidthSelect').addEventListener('change', (e) => {
            document.getElementById('printerPreviewBox').textContent = PrinterManager.buildPreviewText(e.target.value);
        });

        document.getElementById('savePrinterCfgBtn').addEventListener('click', async () => {
            await PrinterManager.saveConfig(readForm());
            Utils.showToast('Configuration imprimante enregistrée.', 'success');
            PrintersModule.render(container);
        });

        document.getElementById('connectPrinterBtn').addEventListener('click', async () => {
            try {
                await PrinterManager.connectPrinter(readForm());
                Utils.showToast('Imprimante connectée.', 'success');
                PrintersModule.render(container);
            } catch (e) {
                Utils.showToast('Connexion impossible : ' + e.message, 'error');
            }
        });

        document.getElementById('disconnectPrinterBtn').addEventListener('click', async () => {
            await PrinterManager.disconnectPrinter();
            Utils.showToast('Imprimante déconnectée.', 'info');
            PrintersModule.render(container);
        });

        document.getElementById('testPrintBtn').addEventListener('click', async () => {
            try {
                await PrinterManager.saveConfig(readForm());
                await PrinterManager.testPrint();
                Utils.showToast('Impression de test envoyée.', 'success');
            } catch (e) {
                Utils.showToast('Échec du test d’impression : ' + e.message, 'error');
            }
        });

        document.getElementById('discoverPrintersBtn').addEventListener('click', async () => {
            const listEl = document.getElementById('discoveredPrintersList');
            listEl.innerHTML = '<p>Recherche en cours...</p>';
            try {
                const adapterType = document.getElementById('printerAdapterSelect').value;
                const found = await PrinterManager.discoverPrinters(adapterType);
                PrintersModule._discovered = found;
                if (!found.length) {
                    listEl.innerHTML = '<p style="color:var(--gray-500);font-size:13px;">Aucun périphérique détecté automatiquement. Saisissez l’adresse manuellement (ex: IP:9100 ou MAC Bluetooth).</p>';
                    return;
                }
                listEl.innerHTML = found.map((p, idx) => `
                    <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border:1px solid var(--gray-200);border-radius:8px;margin-bottom:6px;">
                        <div><strong>${p.name || 'Imprimante'}</strong><br><small style="color:var(--gray-500);">${p.address || ''}</small></div>
                        <button class="btn-sm btn-primary select-discovered-printer" data-idx="${idx}">Sélectionner</button>
                    </div>
                `).join('');
                listEl.querySelectorAll('.select-discovered-printer').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const p = PrintersModule._discovered[Number(btn.dataset.idx)];
                        if (!p) return;
                        document.getElementById('printerNameInput').value = p.name || '';
                        document.getElementById('printerAddressInput').value = p.address || '';
                    });
                });
            } catch (e) {
                listEl.innerHTML = `<p style="color:#ef4444;">Erreur : ${e.message}</p>`;
            }
        });
    }
};

window.PrintersModule = PrintersModule;

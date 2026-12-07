// ============================================================================
// WIDE V3 — PrinterManager : Service central d'impression thermique modulaire
// Adaptateurs : ESC/POS Bluetooth, USB, TCP/9100, FflexyPOS Vendor Hook,
//               Android PrintManager, Windows Tauri, et Navigateur HTML/PDF.
// ============================================================================
(function () {
    const LOCAL_PRINTER_CFG_KEY = 'wide_v3_printer_config';

    function bytesToBase64(bytes) {
        let bin = '';
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return btoa(bin);
    }

    function getNativeCapacitorPlugin() {
        return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.WidePrinter
            ? window.Capacitor.Plugins.WidePrinter
            : null;
    }

    function getTauriInvoke() {
        if (window.__TAURI__ && window.__TAURI__.core && typeof window.__TAURI__.core.invoke === 'function') {
            return window.__TAURI__.core.invoke;
        }
        if (window.__TAURI__ && typeof window.__TAURI__.invoke === 'function') {
            return window.__TAURI__.invoke;
        }
        return null;
    }

    // Hook pour un éventuel SDK propriétaire FflexyPOS fourni par le distributeur
    let vendorFflexySdk = null;

    const Adapters = {
        escpos_bluetooth: {
            label: 'ESC/POS Bluetooth (Android / SPP)',
            async discover() {
                const cap = getNativeCapacitorPlugin();
                if (cap && typeof cap.discoverBluetoothPrinters === 'function') {
                    const res = await cap.discoverBluetoothPrinters();
                    return res?.printers || [];
                }
                if (typeof navigator !== 'undefined' && navigator.bluetooth && navigator.bluetooth.requestDevice) {
                    const dev = await navigator.bluetooth.requestDevice({
                        acceptAllDevices: true,
                        optionalServices: ['000018f0-0000-1000-8000-00805f9b34fb', 'e7810a71-73ae-499d-8c15-faa9aef0c3f2']
                    });
                    return dev ? [{ name: dev.name || 'Imprimante BLE', address: dev.id, adapterType: 'escpos_bluetooth', _bleDevice: dev }] : [];
                }
                return [];
            },
            async connect(cfg) {
                const cap = getNativeCapacitorPlugin();
                if (cap && typeof cap.connectBluetooth === 'function') {
                    return await cap.connectBluetooth({ address: cfg.deviceAddress });
                }
                throw new Error('Adaptateur Bluetooth natif disponible uniquement sous Capacitor Android ou navigateur Web Bluetooth compatible.');
            },
            async disconnect() {
                const cap = getNativeCapacitorPlugin();
                if (cap && typeof cap.disconnect === 'function') return await cap.disconnect();
                return true;
            },
            async printRaw(bytes, cfg) {
                const cap = getNativeCapacitorPlugin();
                if (cap && typeof cap.printBluetoothRaw === 'function') {
                    return await cap.printBluetoothRaw({ address: cfg.deviceAddress, dataBase64: bytesToBase64(bytes) });
                }
                throw new Error('Plugin natif Capacitor WidePrinter requis pour Bluetooth SPP.');
            }
        },

        escpos_usb: {
            label: 'ESC/POS USB (Android USB Host / Windows)',
            async discover() {
                const cap = getNativeCapacitorPlugin();
                if (cap && typeof cap.discoverUsbPrinters === 'function') {
                    const res = await cap.discoverUsbPrinters();
                    return res?.printers || [];
                }
                const invoke = getTauriInvoke();
                if (invoke) {
                    return await invoke('list_printers');
                }
                return [];
            },
            async connect(cfg) {
                const cap = getNativeCapacitorPlugin();
                if (cap && typeof cap.connectUsb === 'function') {
                    return await cap.connectUsb({ deviceName: cfg.deviceAddress });
                }
                return { connected: Boolean(getTauriInvoke()) };
            },
            async disconnect() { return true; },
            async printRaw(bytes, cfg) {
                const cap = getNativeCapacitorPlugin();
                if (cap && typeof cap.printUsbRaw === 'function') {
                    return await cap.printUsbRaw({ deviceName: cfg.deviceAddress, dataBase64: bytesToBase64(bytes) });
                }
                const invoke = getTauriInvoke();
                if (invoke) {
                    return await invoke('print_raw_escpos', { printerName: cfg.printerName, dataBase64: bytesToBase64(bytes) });
                }
                throw new Error('Adaptateur USB disponible uniquement sous Capacitor Android ou Tauri Windows.');
            }
        },

        escpos_tcp: {
            label: 'ESC/POS Réseau LAN/Wi-Fi (Port 9100)',
            async discover() { return []; },
            async connect(cfg) {
                if (!cfg.deviceAddress) throw new Error('Adresse IP:Port requise (ex: 192.168.1.100:9100).');
                return { connected: true };
            },
            async disconnect() { return true; },
            async printRaw(bytes, cfg) {
                const [host, portStr] = String(cfg.deviceAddress || '').split(':');
                const port = parseInt(portStr || '9100', 10) || 9100;
                if (!host) throw new Error('Adresse IP imprimante manquante.');
                const cap = getNativeCapacitorPlugin();
                if (cap && typeof cap.printTcpRaw === 'function') {
                    return await cap.printTcpRaw({ host, port, dataBase64: bytesToBase64(bytes) });
                }
                const invoke = getTauriInvoke();
                if (invoke) {
                    return await invoke('print_tcp_escpos', { host, port, dataBase64: bytesToBase64(bytes) });
                }
                throw new Error('Impression TCP 9100 disponible sous Capacitor Android ou Tauri Windows.');
            }
        },

        fflexypos_vendor: {
            label: 'FflexyPOS (SDK constructeur / ESC/POS)',
            async discover() {
                if (vendorFflexySdk && typeof vendorFflexySdk.discover === 'function') {
                    return await vendorFflexySdk.discover();
                }
                return await Adapters.escpos_bluetooth.discover();
            },
            async connect(cfg) {
                if (vendorFflexySdk && typeof vendorFflexySdk.connect === 'function') {
                    return await vendorFflexySdk.connect(cfg);
                }
                return await Adapters.escpos_bluetooth.connect(cfg);
            },
            async disconnect() {
                if (vendorFflexySdk && typeof vendorFflexySdk.disconnect === 'function') {
                    return await vendorFflexySdk.disconnect();
                }
                return await Adapters.escpos_bluetooth.disconnect();
            },
            async printRaw(bytes, cfg) {
                if (vendorFflexySdk && typeof vendorFflexySdk.printRaw === 'function') {
                    return await vendorFflexySdk.printRaw(bytes, cfg);
                }
                return await Adapters.escpos_bluetooth.printRaw(bytes, cfg);
            }
        },

        windows_tauri: {
            label: 'Windows Natif (Tauri Spooler)',
            async discover() {
                const invoke = getTauriInvoke();
                if (!invoke) return [];
                return await invoke('list_printers');
            },
            async connect(cfg) {
                const invoke = getTauriInvoke();
                if (!invoke) throw new Error('Environnement Tauri Windows non détecté.');
                return { connected: true, printer: cfg.printerName };
            },
            async disconnect() { return true; },
            async printRaw(bytes, cfg) {
                const invoke = getTauriInvoke();
                if (!invoke) throw new Error('Environnement Tauri Windows non détecté.');
                return await invoke('print_raw_escpos', { printerName: cfg.printerName, dataBase64: bytesToBase64(bytes) });
            }
        },

        android_print: {
            label: 'Impression Android Native',
            async discover() { return [{ name: 'Système Android Print', address: 'android-print', adapterType: 'android_print' }]; },
            async connect() { return { connected: true }; },
            async disconnect() { return true; },
            async printHtml(html) {
                const cap = getNativeCapacitorPlugin();
                if (cap && typeof cap.printHtmlNative === 'function') {
                    return await cap.printHtmlNative({ html });
                }
                if (window.Utils && Utils.printHtml) return await Utils.printHtml(html);
                throw new Error('Impression Android indisponible.');
            }
        },

        browser: {
            label: 'Navigateur / Aperçu HTML',
            async discover() { return [{ name: 'Imprimante système / PDF', address: 'browser', adapterType: 'browser' }]; },
            async connect() { return { connected: true }; },
            async disconnect() { return true; },
            async printHtml(html) {
                if (window.Utils && Utils.printHtml) return await Utils.printHtml(html);
                throw new Error('Utils.printHtml indisponible.');
            }
        }
    };

    const PrinterManager = {
        Adapters,

        registerVendorSdk(sdkImpl) {
            vendorFflexySdk = sdkImpl;
        },

        getConfig() {
            try {
                const raw = localStorage.getItem(LOCAL_PRINTER_CFG_KEY);
                const parsed = raw ? JSON.parse(raw) : {};
                return {
                    adapterType: parsed.adapterType || 'browser',
                    printerName: parsed.printerName || 'Imprimante par défaut',
                    deviceAddress: parsed.deviceAddress || '',
                    paperWidth: parsed.paperWidth === '58mm' ? '58mm' : '80mm',
                    autoPrint: parsed.autoPrint === true,
                    encoding: parsed.encoding || 'cp858',
                    connected: Boolean(parsed.connected)
                };
            } catch (_) {
                return { adapterType: 'browser', printerName: 'Imprimante par défaut', deviceAddress: '', paperWidth: '80mm', autoPrint: false, encoding: 'cp858', connected: false };
            }
        },

        async saveConfig(cfg) {
            const merged = { ...PrinterManager.getConfig(), ...cfg };
            localStorage.setItem(LOCAL_PRINTER_CFG_KEY, JSON.stringify(merged));
            if (window.Database && Database.printerSettings && navigator.onLine && window.Auth?.getCurrentUser()) {
                try { await Database.printerSettings.save(merged); } catch (_) { /* non bloquant */ }
            }
            return merged;
        },

        isAutoPrintEnabled() {
            return PrinterManager.getConfig().autoPrint === true;
        },

        async setAutoPrint(enabled) {
            return await PrinterManager.saveConfig({ autoPrint: Boolean(enabled) });
        },

        async discoverPrinters(adapterType) {
            const type = adapterType || PrinterManager.getConfig().adapterType;
            const adapter = Adapters[type];
            if (!adapter) throw new Error(`Adaptateur inconnu : ${type}`);
            return await adapter.discover();
        },

        async connectPrinter(printer) {
            const cfg = await PrinterManager.saveConfig({
                adapterType: printer.adapterType || PrinterManager.getConfig().adapterType,
                printerName: printer.name || printer.printerName || 'Imprimante',
                deviceAddress: printer.address || printer.deviceAddress || ''
            });
            const adapter = Adapters[cfg.adapterType];
            if (!adapter) throw new Error('Adaptateur introuvable');
            await adapter.connect(cfg);
            return await PrinterManager.saveConfig({ connected: true });
        },

        async disconnectPrinter() {
            const cfg = PrinterManager.getConfig();
            const adapter = Adapters[cfg.adapterType];
            if (adapter && typeof adapter.disconnect === 'function') {
                try { await adapter.disconnect(); } catch (_) {}
            }
            return await PrinterManager.saveConfig({ connected: false });
        },

        async getPrinterStatus() {
            const cfg = PrinterManager.getConfig();
            return {
                ...cfg,
                adapterLabel: Adapters[cfg.adapterType]?.label || cfg.adapterType,
                nativeCapacitorAvailable: Boolean(getNativeCapacitorPlugin()),
                tauriAvailable: Boolean(getTauriInvoke())
            };
        },

        async _sendBuilt(built, fallbackHtml) {
            const cfg = PrinterManager.getConfig();
            const adapter = Adapters[cfg.adapterType] || Adapters.browser;
            if (typeof adapter.printRaw === 'function') {
                return await adapter.printRaw(built.bytes, cfg);
            }
            if (typeof adapter.printHtml === 'function') {
                return await adapter.printHtml(fallbackHtml || `<pre style="font:12px monospace">${built.preview}</pre>`);
            }
            throw new Error('Aucune méthode d’impression disponible.');
        },

        async printReceipt(saleIdOrObj) {
            const cfg = PrinterManager.getConfig();
            const sale = typeof saleIdOrObj === 'object' && saleIdOrObj !== null
                ? saleIdOrObj
                : await Database.sales.getById(saleIdOrObj);
            if (!sale) throw new Error('Vente introuvable pour impression.');
            const [items, clients, settings] = await Promise.all([
                Database.saleItems.getBySaleId ? Database.saleItems.getBySaleId(sale.id) : Database.saleItems.getAll(),
                Database.clients.getAll(),
                Database.settings.getAll()
            ]);
            const saleItems = items.filter(i => String(i.saleId || i.sale_id) === String(sale.id));
            const client = sale.clientId ? clients.find(c => String(c.id) === String(sale.clientId)) : null;
            const built = EscPosEncoder.buildSaleReceipt({
                sale, items: saleItems, client, settings,
                paperWidth: cfg.paperWidth, encoding: cfg.encoding
            });
            const html = `<html lang="fr"><meta charset="utf-8"><body style="font-family:monospace;width:${cfg.paperWidth};margin:0;padding:8px"><pre style="white-space:pre-wrap;font-size:12px">${built.preview}</pre></body></html>`;
            return await PrinterManager._sendBuilt(built, html);
        },

        async printInvoice(saleId) {
            if (!window.Facture || typeof Facture.genererFactureFromSale !== 'function') {
                throw new Error('Générateur de facture PDF indisponible.');
            }
            return await Facture.genererFactureFromSale(saleId);
        },

        async printPaymentReceipt({ sale, amount, method, newBalance, receiptNumber, settings }) {
            const cfg = PrinterManager.getConfig();
            const s = settings || (await Database.settings.getAll());
            const built = EscPosEncoder.buildPaymentReceipt({
                sale, amount, method, newBalance, receiptNumber, settings: s,
                paperWidth: cfg.paperWidth, encoding: cfg.encoding
            });
            return await PrinterManager._sendBuilt(built);
        },

        async printRefundReceipt({ sale, amount, method }) {
            const cfg = PrinterManager.getConfig();
            const settings = await Database.settings.getAll();
            const built = EscPosEncoder.buildRefundReceipt({
                sale, amount, method, settings,
                paperWidth: cfg.paperWidth, encoding: cfg.encoding
            });
            return await PrinterManager._sendBuilt(built);
        },

        async testPrint() {
            const cfg = PrinterManager.getConfig();
            let settings = {};
            try { settings = await Database.settings.getAll(); } catch (_) {}
            const built = EscPosEncoder.buildTestReceipt({
                settings,
                printerName: cfg.printerName,
                paperWidth: cfg.paperWidth,
                encoding: cfg.encoding
            });
            await PrinterManager._sendBuilt(built);
            return built;
        },

        buildPreviewText(paperWidth = '80mm') {
            return EscPosEncoder.buildTestReceipt({
                settings: window.appSettings || { pharmacyName: 'WIDE POS' },
                printerName: PrinterManager.getConfig().printerName,
                paperWidth
            }).preview;
        }
    };

    window.PrinterManager = PrinterManager;
    if (typeof module !== 'undefined' && module.exports) module.exports = PrinterManager;
})();

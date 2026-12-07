// ============================================================================
// WIDE V3 — Encodeur ESC/POS (58 mm = 32 col, 80 mm = 48 col)
// Gère les caractères accentués (CP858 / CP1252), alignement, gras, QR et coupe
// ============================================================================
(function () {
    const ESC = 0x1B;
    const GS = 0x1D;
    const LF = 0x0A;

    // Table de correspondance CP858 pour les caractères français courants
    const CP858_MAP = {
        'Ç': 0x80, 'ü': 0x81, 'é': 0x82, 'â': 0x83, 'ä': 0x84, 'à': 0x85,
        'ç': 0x87, 'ê': 0x88, 'ë': 0x89, 'è': 0x8A, 'ï': 0x8B, 'î': 0x8C,
        'ì': 0x8D, 'Ä': 0x8E, 'É': 0x90, 'ô': 0x93, 'ö': 0x94, 'ò': 0x95,
        'û': 0x96, 'ù': 0x97, 'ÿ': 0x98, 'Ö': 0x99, 'Ü': 0x9A, '£': 0x9C,
        'á': 0xA0, 'í': 0xA1, 'ó': 0xA2, 'ú': 0xA3, 'ñ': 0xA4, 'Ñ': 0xA5,
        '°': 0xF8, '€': 0xD5, 'À': 0xB7, 'Â': 0xB6, 'È': 0xD4, 'Ê': 0xD2,
        'Ë': 0xD3, 'Î': 0xD7, 'Ï': 0xD8, 'Ô': 0xE2, 'Ù': 0xEB, 'Û': 0xEA
    };

    function encodeTextBytes(str, encoding = 'cp858') {
        const out = [];
        const text = String(str ?? '');
        if (encoding === 'utf8') {
            return Array.from(new TextEncoder().encode(text));
        }
        for (let i = 0; i < text.length; i++) {
            const ch = text[i];
            const code = ch.charCodeAt(0);
            if (code >= 0x20 && code <= 0x7E) {
                out.push(code);
            } else if (CP858_MAP[ch] !== undefined) {
                out.push(CP858_MAP[ch]);
            } else {
                const ascii = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
                for (let j = 0; j < ascii.length; j++) {
                    const c = ascii.charCodeAt(j);
                    out.push(c >= 0x20 && c <= 0x7E ? c : 0x3F);
                }
            }
        }
        return out;
    }

    function wrapText(text, maxChars) {
        const words = String(text ?? '').split(/\s+/).filter(Boolean);
        if (!words.length) return [''];
        const lines = [];
        let current = '';
        for (const w of words) {
            if (!current) {
                if (w.length <= maxChars) current = w;
                else {
                    for (let i = 0; i < w.length; i += maxChars) {
                        lines.push(w.slice(i, i + maxChars));
                    }
                }
            } else if (current.length + 1 + w.length <= maxChars) {
                current += ' ' + w;
            } else {
                lines.push(current);
                if (w.length <= maxChars) current = w;
                else {
                    current = '';
                    for (let i = 0; i < w.length; i += maxChars) {
                        const chunk = w.slice(i, i + maxChars);
                        if (chunk.length === maxChars) lines.push(chunk);
                        else current = chunk;
                    }
                }
            }
        }
        if (current) lines.push(current);
        return lines;
    }

    class EscPosBuilder {
        constructor(paperWidth = '80mm', encoding = 'cp858') {
            this.paperWidth = paperWidth === '58mm' ? '58mm' : '80mm';
            this.cols = this.paperWidth === '58mm' ? 32 : 48;
            this.encoding = encoding;
            this.bytes = [];
            this.previewLines = [];
            // Init ESC @ + code page CP858 (ESC t 19)
            this.bytes.push(ESC, 0x40);
            if (encoding === 'cp858') {
                this.bytes.push(ESC, 0x74, 19);
            }
        }

        align(mode) {
            const code = mode === 'center' ? 1 : (mode === 'right' ? 2 : 0);
            this.bytes.push(ESC, 0x61, code);
            return this;
        }

        bold(on) {
            this.bytes.push(ESC, 0x45, on ? 1 : 0);
            return this;
        }

        size(widthMul = 1, heightMul = 1) {
            const n = ((Math.min(8, Math.max(1, widthMul)) - 1) << 4) | (Math.min(8, Math.max(1, heightMul)) - 1);
            this.bytes.push(GS, 0x21, n);
            return this;
        }

        line(text = '') {
            const wrapped = wrapText(text, this.cols);
            for (const l of wrapped) {
                this.bytes.push(...encodeTextBytes(l, this.encoding), LF);
                this.previewLines.push(l);
            }
            return this;
        }

        hr(char = '-') {
            const sep = char.repeat(this.cols);
            this.bytes.push(...encodeTextBytes(sep, this.encoding), LF);
            this.previewLines.push(sep);
            return this;
        }

        pair(left, right) {
            const l = String(left ?? '');
            const r = String(right ?? '');
            const space = this.cols - l.length - r.length;
            if (space >= 1) {
                const full = l + ' '.repeat(space) + r;
                this.bytes.push(...encodeTextBytes(full, this.encoding), LF);
                this.previewLines.push(full);
            } else {
                this.line(l);
                this.align('right').line(r).align('left');
            }
            return this;
        }

        qrCode(data, moduleSize = 5) {
            const payload = encodeTextBytes(String(data || ''), 'utf8');
            const len = payload.length + 3;
            const pL = len & 0xFF;
            const pH = (len >> 8) & 0xFF;
            // Model 2
            this.bytes.push(GS, 0x28, 0x6B, 4, 0, 49, 65, 50, 0);
            // Size
            this.bytes.push(GS, 0x28, 0x6B, 3, 0, 49, 67, Math.min(8, Math.max(2, moduleSize)));
            // Error correction L
            this.bytes.push(GS, 0x28, 0x6B, 3, 0, 49, 69, 48);
            // Store data
            this.bytes.push(GS, 0x28, 0x6B, pL, pH, 49, 80, 48, ...payload);
            // Print
            this.bytes.push(GS, 0x28, 0x6B, 3, 0, 49, 81, 48);
            this.previewLines.push(`[QR: ${data}]`);
            return this;
        }

        feed(n = 3) {
            this.bytes.push(ESC, 0x64, Math.max(1, Math.min(10, n)));
            return this;
        }

        cut() {
            this.feed(3);
            this.bytes.push(GS, 0x56, 66, 0);
            return this;
        }

        build() {
            return {
                bytes: new Uint8Array(this.bytes),
                preview: this.previewLines.join('\n')
            };
        }
    }

    function formatAmount(amount, currency = 'CDF') {
        const val = Number(amount || 0);
        if (currency === 'USD') return `$${val.toFixed(2)}`;
        return `${Math.round(val)} CDF`;
    }

    const EscPosEncoder = {
        EscPosBuilder,
        encodeTextBytes,
        wrapText,

        buildSaleReceipt({ sale, items = [], client = null, settings = {}, paperWidth = '80mm', encoding = 'cp858' }) {
            const b = new EscPosBuilder(paperWidth, encoding);
            const cur = sale.currency || settings.mainCurrency || 'CDF';
            const company = settings.pharmacyName || settings.businessName || 'WIDE';
            b.align('center').bold(true).size(1, 2).line(company).size(1, 1).bold(false);
            if (settings.pharmacyAddress) b.line(settings.pharmacyAddress);
            const contact = [settings.pharmacyPhones, settings.pharmacyEmail].filter(Boolean).join(' | ');
            if (contact) b.line(contact);
            const legal = [
                settings.pharmacyRCCM ? `RCCM: ${settings.pharmacyRCCM}` : '',
                settings.pharmacyIdNat ? `Id.Nat: ${settings.pharmacyIdNat}` : '',
                settings.pharmacyImpot ? `Impot: ${settings.pharmacyImpot}` : ''
            ].filter(Boolean).join(' | ');
            if (legal) b.line(legal);
            b.hr('=');
            b.align('left');
            b.pair('Ticket:', sale.saleNumber || sale.sale_number || sale.id);
            b.pair('Date:', new Date(sale.date || sale.sold_at || Date.now()).toLocaleString('fr-FR'));
            b.pair('Client:', client?.name || sale.clientName || 'Comptoir');
            b.hr('-');
            for (const it of items) {
                const qty = Number(it.quantity || 1);
                const pu = Number(it.price ?? it.unit_price ?? 0);
                const pt = Number(it.total ?? (qty * pu));
                b.line(it.productName || it.product_name || 'Article');
                b.pair(`  ${qty} x ${formatAmount(pu, cur)}`, formatAmount(pt, cur));
            }
            b.hr('-');
            b.bold(true).pair('TOTAL:', formatAmount(sale.total, cur)).bold(false);
            b.pair('Paye:', formatAmount(sale.paidAmount ?? sale.paid_amount ?? sale.total, cur));
            const bal = Number(sale.balanceDue ?? sale.balance_due ?? 0);
            if (bal > 0) b.bold(true).pair('Reste du:', formatAmount(bal, cur)).bold(false);
            b.hr('-');
            b.align('center');
            if (sale.saleNumber) b.qrCode(sale.saleNumber, 4);
            b.line(settings.invoiceFooter || 'Merci de votre visite !');
            b.cut();
            return b.build();
        },

        buildPaymentReceipt({ sale, amount, method, newBalance, receiptNumber, settings = {}, paperWidth = '80mm', encoding = 'cp858' }) {
            const b = new EscPosBuilder(paperWidth, encoding);
            const cur = sale.currency || settings.mainCurrency || 'CDF';
            b.align('center').bold(true).line(settings.pharmacyName || 'WIDE').bold(false);
            if (settings.pharmacyAddress) b.line(settings.pharmacyAddress);
            if (settings.pharmacyPhones) b.line(settings.pharmacyPhones);
            b.hr('=').line('RECU DE REMBOURSEMENT').hr('-').align('left');
            b.pair('Recu:', receiptNumber || `REC-${Date.now()}`);
            b.pair('Vente:', sale.saleNumber || sale.id);
            b.pair('Date:', new Date().toLocaleString('fr-FR'));
            b.pair('Mode:', method || 'Espèces');
            b.bold(true).pair('Montant recu:', formatAmount(amount, cur)).bold(false);
            b.pair('Solde restant:', formatAmount(newBalance, cur));
            b.hr('-').align('center').line('Merci !').cut();
            return b.build();
        },

        buildRefundReceipt({ sale, amount, method, settings = {}, paperWidth = '80mm', encoding = 'cp858' }) {
            const b = new EscPosBuilder(paperWidth, encoding);
            const cur = sale.currency || settings.mainCurrency || 'CDF';
            b.align('center').bold(true).line(settings.pharmacyName || 'WIDE').bold(false);
            b.hr('=').line('RECU D\'ANNULATION').hr('-').align('left');
            b.pair('Vente:', sale.saleNumber || sale.id);
            b.pair('Date:', new Date().toLocaleString('fr-FR'));
            b.pair('Mode:', method || 'Espèces');
            b.bold(true).pair('Rembourse:', formatAmount(amount, cur)).bold(false);
            b.hr('-').cut();
            return b.build();
        },

        buildTestReceipt({ settings = {}, printerName = 'Imprimante', paperWidth = '80mm', encoding = 'cp858' }) {
            const b = new EscPosBuilder(paperWidth, encoding);
            b.align('center').bold(true).size(1, 2).line(settings.pharmacyName || 'WIDE POS').size(1, 1).bold(false);
            b.line('Test d\'impression thermique');
            b.hr('=').align('left');
            b.pair('Imprimante:', printerName);
            b.pair('Format:', paperWidth);
            b.pair('Encodage:', encoding.toUpperCase());
            b.line('Accents: é è ê à ç ô î û ù €');
            b.pair('Date:', new Date().toLocaleString('fr-FR'));
            b.hr('-').align('center').qrCode('WIDE-V3-TEST', 4).line('Test termine avec succes').cut();
            return b.build();
        }
    };

    if (typeof window !== 'undefined') window.EscPosEncoder = EscPosEncoder;
    if (typeof module !== 'undefined' && module.exports) module.exports = EscPosEncoder;
})();

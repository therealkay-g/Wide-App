// ==========================================
// GÉNÉRATEUR DE FACTURES PDF - WIDE
// Utilise les paramètres du commerce depuis Database.settings
// ==========================================

const Facture = {

    /**
     * Charge une image (fichier local ou URL) en data URL pour jsPDF
     */
    _fetchImageAsDataUrl: (url) => {
        return new Promise((resolve) => {
            const img = new Image();
            const timer = setTimeout(() => resolve(null), 4000);
            img.onload = () => {
                clearTimeout(timer);
                try {
                    const canvas = document.createElement('canvas');
                    canvas.width = img.naturalWidth || 120;
                    canvas.height = img.naturalHeight || 120;
                    canvas.getContext('2d').drawImage(img, 0, 0);
                    resolve(canvas.toDataURL('image/png'));
                } catch (e) {
                    resolve(null);
                }
            };
            img.onerror = () => {
                clearTimeout(timer);
                resolve(null);
            };
            img.src = url;
        });
    },

    /** Logo par défaut (canvas) si aucun fichier logo n'est trouvé */
    _drawDefaultLogoDataUrl: () => {
        const size = 200;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const cx = size / 2;

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, size, size);

        ctx.fillStyle = '#e6c84a';
        ctx.beginPath();
        ctx.arc(cx, cx, cx - 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#10b981';
        const t = size * 0.14;
        const l = size * 0.32;
        ctx.fillRect(cx - t / 2, cx - l, t, l * 2);
        ctx.fillRect(cx - l, cx - t / 2, l * 2, t);

        ctx.fillStyle = '#1a1a1a';
        ctx.font = 'bold 16px Helvetica, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('WIDE', cx, size - 18);

        return canvas.toDataURL('image/png');
    },

    /**
     * Résout le logo : paramètres admin (base64) → fichiers assets → logo généré
     */
    _resolveLogoDataUrl: async () => {
        try {
            const settings = await Database.settings.getAll();
            if (settings.pharmacyLogo && String(settings.pharmacyLogo).startsWith('data:image')) {
                return settings.pharmacyLogo;
            }
        } catch (e) { /* ignore */ }

        const baseHref = window.location.href;
        const candidates = [
            'assets/images/logo.png',
            'assets/icons/pwa-512.png',
            'assets/icons/icon-512.png',
            'assets/icons/pwa-192.png'
        ];

        for (const rel of candidates) {
            try {
                const url = new URL(rel, baseHref).href;
                const data = await Facture._fetchImageAsDataUrl(url);
                if (data) return data;
            } catch (e) { /* chemin suivant */ }
        }

        return Facture._drawDefaultLogoDataUrl();
    },

    /**
     * Génère une facture PDF depuis une vente existante
     * C'est la méthode principale, appelée par printTicket
     * @param {number} saleId - ID de la vente
     */
    genererFactureFromSale: async (saleId) => {
        const sale = await Database.sales.getById(saleId);
        if (!sale) {
            Utils.showToast('Vente non trouvée', 'error');
            return;
        }

        const allItems = await Database.saleItems.getAll();
        const items = allItems.filter(item => {
            const sid = (item.saleId && typeof item.saleId === 'object' && item.saleId.id)
                ? item.saleId.id : item.saleId;
            return sid === saleId;
        });
        const products = await Database.products.getAll();
        const clients = await Database.clients.getAll();
        const client = sale.clientId ? clients.find(c => c.id === sale.clientId) : null;
        const settings = await Database.settings.getAll();
        const user = Auth.getCurrentUser();
        const saleCurrency = sale.currency || settings.mainCurrency || 'CDF';

        // Construire le tableau de médicaments
        const header = ['N°', 'Qté', 'Désignation', 'PU', 'PT'];
        const rows = items.map((item, index) => {
            let productName = item.productName || '';
            if (!productName) {
                const product = products.find(p => p.id === item.productId);
                productName = product ? (product.nom || product.name || 'Produit') : 'Produit';
            }
            const pu = parseFloat(item.price) || 0;
            const qty = item.quantity || 0;
            const pt = pu * qty;
            return [
                (index + 1).toString(),
                qty.toString(),
                productName,
                Utils.formatMoney(pu,saleCurrency),
                Utils.formatMoney(pt,saleCurrency)
            ];
        });

        const listMedicaments = [header, ...rows];

        // Date formatée
        const saleDate = sale.date
            ? new Date(sale.date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
            : new Date().toLocaleDateString('fr-FR');

        // Numéro de facture
        const numFacture = sale.saleNumber || `F-${saleId}`;

        // Total
        const total = sale.total || 0;

        // Code-barres basé sur le numéro de facture
        const barCode = numFacture.replace(/[^A-Za-z0-9]/g, '') || '000000';

        // Informations du commerce depuis les paramètres
        const pharmacyName = settings.pharmacyName || 'WIDE - Mon commerce';
        const pharmacyAddress = settings.pharmacyAddress || '';
        const pharmacyPhones = settings.pharmacyPhones || '';
        const pharmacyEmail = settings.pharmacyEmail || '';
        const pharmacyRCCM = settings.pharmacyRCCM || '';
        const pharmacyIdNat = settings.pharmacyIdNat || '';
        const pharmacyImpot = settings.pharmacyImpot || '';

        await Facture._genererPDF({
            listMedicaments,
            prixTotal: Utils.formatMoney(total,saleCurrency),
            reduction: Utils.formatMoney(0,saleCurrency),
            chargesConnexes: Utils.formatMoney(0,saleCurrency),
            date: saleDate,
            barCode: barCode,
            montantFinal: Utils.formatMoney(total,saleCurrency),
            montantPaye: Utils.formatMoney(sale.paidAmount != null ? sale.paidAmount : total,saleCurrency),
            soldeRestant: Utils.formatMoney(sale.balanceDue != null ? sale.balanceDue : Math.max(0,total-Number(sale.paidAmount != null ? sale.paidAmount : total)),saleCurrency),
            statutPaiement: sale.paymentStatus || 'paid',
            nomClient: client ? client.name : 'Comptoir',
            numFacture: numFacture,
            montantEnLettres: Facture.nombreEnLettres(total) + (saleCurrency==='USD' ? ' Dollars US' : ' Francs Congolais'),
            caissier: user ? user.username : '',
            totalArticles: items.reduce((sum, i) => sum + (i.quantity || 0), 0),
            // Informations du commerce dynamiques
            pharmacyName,
            pharmacyAddress,
            pharmacyPhones,
            pharmacyEmail,
            pharmacyRCCM,
            pharmacyIdNat,
            pharmacyImpot
        });
    },

    /**
     * Génère le PDF
     */
    _genererPDF: async (params) => {
        const {
            listMedicaments = [],
            prixTotal = '0',
            reduction = '0',
            chargesConnexes = '0',
            date = '',
            barCode = '000000',
            montantFinal = '0',
            montantPaye = '0',
            soldeRestant = '0',
            statutPaiement = 'paid',
            nomClient = '',
            numFacture = '001',
            montantEnLettres = '',
            caissier = '',
            totalArticles = 0,
            pharmacyName = 'WIDE',
            pharmacyAddress = '',
            pharmacyPhones = '',
            pharmacyEmail = '',
            pharmacyRCCM = '',
            pharmacyIdNat = '',
            pharmacyImpot = ''
        } = params;

        if (typeof window.jspdf === 'undefined') {
            Utils.showToast('Bibliothèque PDF non chargée. Rechargez l\'application.', 'error');
            return;
        }

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF('p', 'pt', 'a4');
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();

        // Couleurs du thème doré
        const GOLD = [230, 200, 74]; // #e6c84a
        const DARK = [26, 26, 26];    // #1a1a1a

        // Marges
        const mG = 50;
        const mD = 50;
        const mH = 50;
        const mB = 50;

        let y = mH;

        // ──────────────────────────────────────────────
        // EN-TÊTE GAUCHE — paramètres du commerce
        // ──────────────────────────────────────────────
        const pName = pharmacyName || 'WIDE';
        const pRCCM = pharmacyRCCM || '';
        const pIdNat = pharmacyIdNat || '';
        const pImpot = pharmacyImpot || '';
        const pPhones = pharmacyPhones || '';
        const pEmail = pharmacyEmail || '';
        const pAddress = pharmacyAddress || '';
        const legalLine = [pRCCM ? `RCCM : ${pRCCM}` : '', pIdNat ? `Id. Nat. : ${pIdNat}` : '', pImpot ? `N° Impôt : ${pImpot}` : ''].filter(Boolean).join(' | ');

        const logoDataUrl = await Facture._resolveLogoDataUrl();

        const dessinerEnTete = (startY) => {
            let tempY = startY;
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(11);
            doc.setTextColor(DARK[0], DARK[1], DARK[2]);
            doc.text(pName, mG, tempY); tempY += 15;

            // Coordonnées légales et de contact demandées pour les factures PDF.
            // Les lignes sont automatiquement renvoyées pour éviter tout débordement.
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(8.5);
            const contactLines = [];
            if (pAddress) contactLines.push(`Adresse : ${pAddress}`);
            const contactLine = [pPhones ? `Téléphone : ${pPhones}` : '', pEmail ? `E-mail : ${pEmail}` : ''].filter(Boolean).join(' | ');
            if (contactLine) contactLines.push(contactLine);
            if (legalLine) contactLines.push(legalLine);
            contactLines.forEach(line => {
                const wrapped = doc.splitTextToSize(line, 340);
                doc.text(wrapped, mG, tempY);
                tempY += wrapped.length * 11;
            });
            tempY += 5;

            // EN-TÊTE DROIT - Date & Logo
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(10);
            doc.text(`Date : ${date}`, pageWidth - mD, mH, { align: 'right' });
            
            if (logoDataUrl) {
                const logoFormat = logoDataUrl.indexOf('image/jpeg') >= 0 ? 'JPEG' : 'PNG';
                doc.addImage(logoDataUrl, logoFormat, pageWidth - mD - 80, mH + 10, 80, 80);
            }

            tempY = Math.max(tempY, mH + 100);

            // TITRE FACTURE - Centré
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(16);
            doc.setTextColor(DARK[0], DARK[1], DARK[2]);
            const titre = `FACTURE N° ${numFacture}`;
            const titreWidth = doc.getTextWidth(titre);
            doc.text(titre, (pageWidth - titreWidth) / 2, tempY);
            tempY += 30;

            // INFOS CLIENT
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(12);
            doc.text(`Client ${nomClient} doit :`, mG, tempY);
            tempY += 20;

            return tempY;
        };

        y = dessinerEnTete(mH);

        // ──────────────────────────────────────────────
        // TABLEAU DES MÉDICAMENTS - Anti-débordement
        // ──────────────────────────────────────────────
        if (listMedicaments.length > 0) {
            const header = listMedicaments[0];
            const body = listMedicaments.slice(1);

            doc.autoTable({
                startY: y,
                head: [header],
                body: body,
                theme: 'grid',
                margin: { top: 210, left: mG, right: mD },
                charSpace: 0, 
                styles: {
                    fontSize: 10,
                    cellPadding: 3,
                    textColor: [30, 30, 30],
                    lineWidth: 0.5,
                    lineColor: [40, 40, 40],
                    overflow: 'visible' // Permettre de voir si ça dépasse vraiment
                },
                headStyles: {
                    fillColor: GOLD,
                    textColor: DARK,
                    fontStyle: 'bold'
                },
                columnStyles: {
                    0: { cellWidth: 30, halign: 'center' }, 
                    1: { cellWidth: 35, halign: 'center' }, 
                    2: { cellWidth: 'auto' },               
                    3: { cellWidth: 110, halign: 'right' },  // PU Élargi à 110
                    4: { cellWidth: 110, halign: 'right' }   // PT Élargi à 110
                },
                didDrawPage: function(data) {
                    if (data.pageNumber > 1) {
                        dessinerEnTete(mH);
                    }
                }
            });

            y = doc.lastAutoTable.finalY + 30;
        }

        // ──────────────────────────────────────────────
        // TOTAUX - Alignement propre
        // ──────────────────────────────────────────────
        const rightX = pageWidth - mD;
        const valueX = rightX;
        const labelX = rightX - 220;

        if (y + 150 > pageHeight - mB) {
            doc.addPage();
            y = dessinerEnTete(mH) + 10;
        }

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(DARK[0], DARK[1], DARK[2]);

        doc.text(`Total :`, labelX, y);
        doc.text(prixTotal, valueX, y, { align: 'right' });
        y += 20;

        doc.text(`Réduction accordée :`, labelX, y);
        doc.text(reduction, valueX, y, { align: 'right' });
        y += 20;

        doc.text(`Charges connexes :`, labelX, y);
        doc.text(chargesConnexes, valueX, y, { align: 'right' });
        y += 25;

        // Montant final en Or
        doc.setFontSize(13);
        doc.setTextColor(GOLD[0], GOLD[1], GOLD[2]);
        doc.text(`Montant final à payer :`, labelX, y);
        doc.text(montantFinal, valueX, y, { align: 'right' });
        y += 22;
        doc.setFontSize(10);
        doc.setTextColor(DARK[0], DARK[1], DARK[2]);
        doc.text('Montant payé :', labelX, y);
        doc.text(montantPaye, valueX, y, { align: 'right' });
        y += 18;
        doc.text('Solde restant :', labelX, y);
        doc.text(soldeRestant, valueX, y, { align: 'right' });
        y += 18;
        doc.text('Statut : ' + (statutPaiement === 'paid' ? 'PAYÉ' : 'À CRÉDIT'), labelX, y);
        y += 25;

        // Montant en lettres
        doc.setFontSize(11);
        doc.setTextColor(34, 139, 34);
        doc.text(`En lettre : ${montantEnLettres}`, mG, y);
        y += 40;

        // ──────────────────────────────────────────────
        // MESSAGE ROUGE
        // ──────────────────────────────────────────────
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.setTextColor(200, 50, 50); // colors.red
        doc.text('LES MARCHANDISES VENDUES NE SONT NI REPRISES NI ECHANGEES', mG, y);
        y += 50;

        // ──────────────────────────────────────────────
        // CODE-BARRES
        // ──────────────────────────────────────────────
        doc.setTextColor(0, 0, 0);
        try {
            const barcodeCanvas = document.createElement('canvas');
            JsBarcode(barcodeCanvas, barCode, {
                format: 'CODE128',
                width: 1.5,
                height: 50,
                displayValue: true
            });
            const barcodeDataUrl = barcodeCanvas.toDataURL('image/png');
            doc.addImage(barcodeDataUrl, 'PNG', rightX - 160, y - 50, 150, 60);
        } catch (e) {
            console.warn('Erreur code-barres:', e);
        }

        // ──────────────────────────────────────────────
        // OUVRIR LE PDF
        // ──────────────────────────────────────────────
        const fileName = `facture_${numFacture}.pdf`;
        const pdfBlob = doc.output('blob');
        const pdfUrl = URL.createObjectURL(pdfBlob);
        let printWindow = null;

        try {
            printWindow = window.open(pdfUrl, '_blank');
        } catch (e) {
            printWindow = null;
        }

        if (printWindow) {
            printWindow.onload = () => {
                try {
                    printWindow.print();
                } catch (e) { /* ignore */ }
            };
            Utils.showToast('Facture prête à imprimer', 'success');
        } else {
            doc.save(fileName);
            Utils.showToast('Facture enregistrée : ' + fileName, 'success');
        }

        setTimeout(() => URL.revokeObjectURL(pdfUrl), 60000);
        return pdfUrl;
    },

    /**
     * Convertir un nombre en lettres (français)
     */
    nombreEnLettres: (nombre) => {
        if (nombre === 0) return 'zéro';
        if (!nombre || isNaN(nombre)) return '';

        nombre = Math.floor(Math.abs(nombre));

        const unites = ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf',
            'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
        const dizaines = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt'];

        const convertirBloc = (n) => {
            if (n === 0) return '';
            if (n < 20) return unites[n];
            if (n < 100) {
                const d = Math.floor(n / 10);
                const u = n % 10;
                if (d === 7 || d === 9) return dizaines[d] + '-' + unites[10 + u];
                if (u === 0) return dizaines[d] + (d === 8 ? 's' : '');
                if (u === 1 && d !== 8) return dizaines[d] + ' et un';
                return dizaines[d] + '-' + unites[u];
            }
            if (n < 1000) {
                const c = Math.floor(n / 100);
                const r = n % 100;
                let result = c === 1 ? 'cent' : unites[c] + ' cent';
                if (r === 0 && c > 1) result += 's';
                else if (r > 0) result += ' ' + convertirBloc(r);
                return result;
            }
            return '';
        };

        let result = '';

        if (nombre >= 1000000) {
            const millions = Math.floor(nombre / 1000000);
            result += (millions === 1 ? 'un million' : convertirBloc(millions) + ' millions');
            nombre %= 1000000;
            if (nombre > 0) result += ' ';
        }

        if (nombre >= 1000) {
            const milliers = Math.floor(nombre / 1000);
            if (milliers === 1) result += 'mille';
            else result += convertirBloc(milliers) + ' mille';
            nombre %= 1000;
            if (nombre > 0) result += ' ';
        }

        if (nombre > 0) {
            result += convertirBloc(nombre);
        }

        return result.charAt(0).toUpperCase() + result.slice(1);
    }
};

window.Facture = Facture;
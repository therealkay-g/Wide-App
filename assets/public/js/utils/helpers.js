// ==========================================
// HELPERS - Fonctions utilitaires
// ==========================================

const Utils = {
    // Taux de change chargé depuis les paramètres locaux (valeur de secours historique).
    getCurrencyConfig: async () => {
        let settings = {};
        try { settings = await Database.settings.getAll(); } catch (_) {}
        const rate = Number(settings.exchangeRate);
        return { currency: settings.mainCurrency === 'USD' ? 'USD' : 'CDF', exchangeRate: Number.isFinite(rate) && rate > 0 ? rate : 1, updatedAt: settings.exchangeRateUpdatedAt || null };
    },
    
    // Formatage monétaire
    formatMoney: (amount, currency) => {
        currency = currency || (window.appSettings && window.appSettings.mainCurrency) || 'CDF';
        // Supprime les séparateurs de milliers pour éviter les bugs d'affichage ("2 871" -> "2871")
        if (currency === 'USD') {
            return `$${Number(amount).toFixed(2)}`;
        }
        return `${Math.round(amount)} CDF`;
    },
    
    convertCurrency: (amount, fromCurrency, toCurrency, rate) => {
        const value=Number(amount);
        if(!Number.isFinite(value)) return 0;
        const from=fromCurrency==='USD'?'USD':'CDF', to=toCurrency==='USD'?'USD':'CDF';
        if(from===to) return value;
        const exchange=Number(rate || (window.appSettings && window.appSettings.exchangeRate) || 1);
        if(!(exchange>0)) return value;
        return from==='USD' ? value*exchange : value/exchange;
    },

    // Convertir USD en CDF
    usdToCdf: (usd, rate) => {
        const r = Number(rate || (window.appSettings && window.appSettings.exchangeRate) || 1);
        return Number(usd) * r;
    },
    
    // Convertir CDF en USD
    cdfToUsd: (cdf, rate) => {
        const r = Number(rate || (window.appSettings && window.appSettings.exchangeRate) || 1);
        return r > 0 ? Number(cdf) / r : 0;
    },
    
    // Formatage date
    formatDate: (date, format = 'full') => {
        const d = new Date(date);
        if (format === 'full') {
            return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
        }
        if (format === 'date') {
            return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
        }
        return d.toLocaleDateString('fr-FR');
    },
    
    // Générer SKU unique
    generateSKU: (productName) => {
        const prefix = productName.substring(0, 3).toUpperCase();
        const random = Math.random().toString(36).substring(2, 8).toUpperCase();
        return `${prefix}${random}`;
    },
    
    // Générer numéro de vente unique
    generateSaleNumber: () => {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const random = Math.floor(Math.random() * 10000);
        return `INV-${year}${month}${day}-${random}`;
    },
    
    // Calculer bénéfice
    calculateProfit: (sellingPrice, costPrice, quantity) => {
        return (sellingPrice - costPrice) * quantity;
    },
    
    // Afficher toast
    showToast: (message, type = 'success') => {
        const container = document.getElementById('toastContainer');
        if (!container) { console.log(`[WIDE ${type}] ${message}`); return; }
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
            <span>${message}</span>
        `;
        container.appendChild(toast);
        setTimeout(() => {
            toast.remove();
        }, 3000);
    },
    
    // Validation email
    validateEmail: (email) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    },
    
    // Validation téléphone
    validatePhone: (phone) => {
        return /^[0-9+\s-]{8,}$/.test(phone);
    },
    
    /** Impression HTML hors-ligne (ticket) — compatible WebView Android */
    printHtml: (html) => {
        return new Promise((resolve) => {
            const iframe = document.createElement('iframe');
            iframe.setAttribute('style', 'position:fixed;width:0;height:0;border:0;left:0;top:0;opacity:0;');
            document.body.appendChild(iframe);
            const win = iframe.contentWindow;
            const doc = win.document;
            doc.open();
            doc.write(html);
            doc.close();
            win.focus();
            setTimeout(() => {
                try {
                    win.print();
                } catch (e) {
                    console.warn('Impression iframe:', e);
                }
                setTimeout(() => {
                    document.body.removeChild(iframe);
                    resolve();
                }, 800);
            }, 450);
        });
    },

    // Export PDF
    exportToPDF: (elementId, filename) => {
        const element = document.getElementById(elementId);
        if (!element) return;
        if (typeof html2pdf === 'undefined') {
            Utils.showToast('Export PDF indisponible', 'error');
            return;
        }

        const opt = {
            margin: 10,
            filename: `${filename}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };
        
        html2pdf().set(opt).from(element).save();
    },
    
    // Export CSV
    exportToCSV: (data, filename) => {
        if (!data || data.length === 0) return;
        const headers = Object.keys(data[0]);
        const csvRows = [];
        csvRows.push(headers.join(','));
        for (const row of data) {
            const values = headers.map(header => {
                const val = row[header];
                return `"${String(val).replace(/"/g, '""')}"`;
            });
            csvRows.push(values.join(','));
        }
        const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${filename}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    }
};

// Exposer globalement
window.Utils = Utils;
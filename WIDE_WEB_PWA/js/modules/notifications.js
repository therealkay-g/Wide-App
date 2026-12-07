// ==========================================
// MODULE NOTIFICATIONS
// Port de NotificationsView (Flet/Python)
// ==========================================

const NotificationsModule = {
    // Données de notification
    data: {
        expired: [],
        oneWeek: [],
        oneMonth: [],
        twoMonths: [],
        threeMonths: [],
        lowStock: [],
        outOfStock: []
    },

    render: async (container) => {
        // Charger et classifier les produits
        await NotificationsModule._computeNotifications();
        var d = NotificationsModule.data;

        var totalNotifs = (d.expired.length > 0 ? 1 : 0)
            + (d.oneWeek.length > 0 ? 1 : 0)
            + (d.oneMonth.length > 0 ? 1 : 0)
            + (d.twoMonths.length > 0 ? 1 : 0)
            + (d.threeMonths.length > 0 ? 1 : 0)
            + (d.lowStock.length > 0 ? 1 : 0)
            + (d.outOfStock.length > 0 ? 1 : 0);

        var totalItems = d.expired.length + d.oneWeek.length + d.oneMonth.length
            + d.twoMonths.length + d.threeMonths.length + d.lowStock.length + d.outOfStock.length;

        // Mettre à jour le badge dans la sidebar
        NotificationsModule._updateSidebarBadge(totalItems);

        var html = '<div class="notifications-container">'
            + '<div class="stats-grid">'
            + '<div class="stat-card"><div class="stat-header"><span>Catégories alertes</span><i class="fas fa-exclamation-triangle"></i></div><div class="stat-value">' + totalNotifs + '</div></div>'
            + '<div class="stat-card"><div class="stat-header"><span>Produits concernés</span><i class="fas fa-pills"></i></div><div class="stat-value">' + totalItems + '</div></div>'
            + '<div class="stat-card"><div class="stat-header"><span>Expirés</span><i class="fas fa-skull-crossbones"></i></div><div class="stat-value" style="color: #ef4444;">' + d.expired.length + '</div></div>'
            + '<div class="stat-card"><div class="stat-header"><span>Rupture de stock</span><i class="fas fa-box-open"></i></div><div class="stat-value" style="color: #f59e0b;">' + d.outOfStock.length + '</div></div>'
            + '</div>'
            + '<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 16px; margin-top: 24px;">';

        // Cartes de notification
        var expiryLabel = d.expiryDays && d.expiryDays !== 30 ? ('Expire dans ' + d.expiryDays + ' jours') : 'Expire dans 1 mois';
        html += NotificationsModule._buildCard('Produits expirés', d.expired, '#ef4444', 'fas fa-skull-crossbones');
        html += NotificationsModule._buildCard('Expire dans 1 semaine', d.oneWeek, '#f97316', 'fas fa-exclamation-circle');
        html += NotificationsModule._buildCard(expiryLabel, d.oneMonth, '#f59e0b', 'fas fa-clock');
        html += NotificationsModule._buildCard('Expire dans 2 mois', d.twoMonths, '#eab308', 'fas fa-hourglass-half');
        html += NotificationsModule._buildCard('Expire dans 3 mois', d.threeMonths, '#84cc16', 'fas fa-hourglass-start');
        html += NotificationsModule._buildCard('Stock faible (< ' + (d.lowStockThreshold || 50) + ')', d.lowStock, '#3b82f6', 'fas fa-arrow-down');
        html += NotificationsModule._buildCard('Rupture de stock', d.outOfStock, '#dc2626', 'fas fa-times-circle');

        html += '</div></div>';

        container.innerHTML = html;

        // Attacher les événements d'expansion
        setTimeout(function() {
            document.querySelectorAll('.notif-card-header').forEach(function(header) {
                header.addEventListener('click', function() {
                    var card = header.closest('.notif-card');
                    var body = card.querySelector('.notif-card-body');
                    var chevron = header.querySelector('.notif-chevron');
                    if (body.style.display === 'none' || !body.style.display) {
                        body.style.display = 'block';
                        chevron.style.transform = 'rotate(180deg)';
                    } else {
                        body.style.display = 'none';
                        chevron.style.transform = 'rotate(0deg)';
                    }
                });
            });
        }, 100);
    },

    _computeNotifications: async () => {
        var products = await Database.products.getAll();
        var settings = {};
        try { settings = await Database.settings.getAll(); } catch (_) {}
        var lowStockThreshold = Number(settings.alertLowStock) > 0 ? Number(settings.alertLowStock) : 50;
        var expiryDays = Number(settings.alertExpiryDays) > 0 ? Number(settings.alertExpiryDays) : 30;
        var now = new Date();
        now.setHours(0, 0, 0, 0);

        var d = {
            expired: [],
            oneWeek: [],
            oneMonth: [],
            twoMonths: [],
            threeMonths: [],
            lowStock: [],
            outOfStock: [],
            lowStockThreshold: lowStockThreshold,
            expiryDays: expiryDays
        };

        products.forEach(function(p) {
            if (!p || !p.nom) return;
            var nom = p.nom;
            var qte = parseInt(p.quantite) || 0;
            var dateExp = p.date_dexpiration || '';

            // Classification par date d'expiration
            if (dateExp) {
                var expDate = new Date(dateExp);
                expDate.setHours(0, 0, 0, 0);
                var diffDays = Math.floor((expDate - now) / (1000 * 60 * 60 * 24));

                if (diffDays < 0) {
                    d.expired.push({ nom: nom, quantite: qte, date: dateExp, jours: diffDays });
                } else if (diffDays <= 7) {
                    d.oneWeek.push({ nom: nom, quantite: qte, date: dateExp, jours: diffDays });
                } else if (diffDays <= expiryDays) {
                    d.oneMonth.push({ nom: nom, quantite: qte, date: dateExp, jours: diffDays });
                } else if (diffDays <= 60) {
                    d.twoMonths.push({ nom: nom, quantite: qte, date: dateExp, jours: diffDays });
                } else if (diffDays <= 90) {
                    d.threeMonths.push({ nom: nom, quantite: qte, date: dateExp, jours: diffDays });
                }
            }

            // Classification par quantité
            if (qte <= 0) {
                d.outOfStock.push({ nom: nom, quantite: qte, date: dateExp });
            } else if (qte < lowStockThreshold) {
                d.lowStock.push({ nom: nom, quantite: qte, date: dateExp });
            }
        });

        NotificationsModule.data = d;
    },

    _buildCard: (title, items, color, icon) => {
        var count = items.length;
        var borderStyle = count > 0 ? 'border: 2px solid ' + color + ';' : 'border: 1px solid var(--gray-200);';
        var badgeHtml = count > 0
            ? '<span style="background: ' + color + '; color: white; border-radius: 12px; padding: 2px 10px; font-size: 12px; font-weight: 700;">' + count + '</span>'
            : '<span style="background: var(--gray-300); color: var(--gray-600); border-radius: 12px; padding: 2px 10px; font-size: 12px;">0</span>';

        var html = '<div class="notif-card" style="background: var(--gray-50); border-radius: 16px; ' + borderStyle + ' overflow: hidden; transition: all 0.2s;">'
            + '<div class="notif-card-header" style="display: flex; justify-content: space-between; align-items: center; padding: 16px; cursor: pointer; user-select: none;">'
            + '<div style="display: flex; align-items: center; gap: 10px;">'
            + '<i class="' + icon + '" style="color: ' + color + '; font-size: 18px;"></i>'
            + '<div>'
            + '<div style="font-weight: 600; color: var(--gray-800); font-size: 14px;">' + title.toUpperCase() + '</div>'
            + '<div style="font-size: 11px; color: var(--gray-500);">' + count + ' produit(s)</div>'
            + '</div>'
            + '</div>'
            + '<div style="display: flex; align-items: center; gap: 8px;">'
            + badgeHtml
            + '<i class="fas fa-chevron-down notif-chevron" style="color: var(--gray-400); font-size: 12px; transition: transform 0.3s;"></i>'
            + '</div>'
            + '</div>';

        // Body (liste des produits, masquée par défaut)
        html += '<div class="notif-card-body" style="display: none; max-height: 250px; overflow-y: auto; padding: 0 16px 16px;">';
        if (count === 0) {
            html += '<div style="text-align: center; padding: 20px; color: var(--gray-400); font-size: 12px;">Aucun produit dans cette catégorie</div>';
        } else {
            items.forEach(function(item) {
                var dateStr = item.date || 'N/A';
                var joursStr = '';
                if (typeof item.jours === 'number') {
                    if (item.jours < 0) {
                        joursStr = '<span style="color: #ef4444; font-weight: 600;">Expiré il y a ' + Math.abs(item.jours) + 'j</span>';
                    } else {
                        joursStr = '<span style="color: ' + color + '; font-weight: 600;">Dans ' + item.jours + 'j</span>';
                    }
                }

                html += '<div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--gray-200);">'
                    + '<div>'
                    + '<div style="font-weight: 500; color: var(--gray-800); font-size: 12px;">' + item.nom + '</div>'
                    + '<div style="font-size: 10px; color: var(--gray-500);">Qté: ' + item.quantite + ' | Exp: ' + dateStr + '</div>'
                    + '</div>'
                    + '<div>' + joursStr + '</div>'
                    + '</div>';
            });
        }
        html += '</div></div>';
        return html;
    },

    _updateSidebarBadge: (count) => {
        var navItem = document.querySelector('[data-page="notifications"]');
        if (!navItem) return;
        // Supprimer ancien badge
        var oldBadge = navItem.querySelector('.notif-badge');
        if (oldBadge) oldBadge.remove();
        // Ajouter nouveau badge si > 0
        if (count > 0) {
            var badge = document.createElement('span');
            badge.className = 'notif-badge';
            badge.style.cssText = 'position: absolute; top: 4px; right: 4px; background: #ef4444; color: white; border-radius: 50%; width: 18px; height: 18px; font-size: 10px; display: flex; align-items: center; justify-content: center; font-weight: 700;';
            badge.textContent = count > 99 ? '99+' : count;
            navItem.style.position = 'relative';
            navItem.appendChild(badge);
        }
    },

    // Méthode pour obtenir le compte total de notifications (utilisable depuis d'autres modules)
    getCount: async () => {
        await NotificationsModule._computeNotifications();
        var d = NotificationsModule.data;
        return d.expired.length + d.oneWeek.length + d.oneMonth.length
            + d.twoMonths.length + d.threeMonths.length + d.lowStock.length + d.outOfStock.length;
    },

    // Rafraîchir le badge sidebar (appelé après vente ou entrée de stock)
    refreshBadge: async () => {
        try {
            var count = await NotificationsModule.getCount();
            NotificationsModule._updateSidebarBadge(count);
        } catch(e) { console.warn('Refresh notifications:', e); }
    }
};

window.NotificationsModule = NotificationsModule;

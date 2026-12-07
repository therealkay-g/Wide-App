// ==========================================
// MODULE VENTES - AVEC IMPRESSION TICKET PREMIUM
// VERSION V5 - Corrigé pour le schéma medoc
// ==========================================

const SalesModule = {
    currentCart: [],
    currentClient: null,
    _saleInProgress: false,
    
    // Extraire le vrai saleId même si c'est un objet (bug ancien code)
    _extractSaleId: (saleId) => {
        if (saleId && typeof saleId === 'object' && saleId.id) {
            return saleId.id;
        }
        return saleId;
    },

    _escapeHtml: (text) => {
        if (text == null) return '';
        return String(text)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    },

    _findProductById: (products, id, nomHint) => {
        if (id == null || id === '') return null;
        const sid = String(id);
        const matches = (products || []).filter(p => p != null && String(p.id) === sid);
        if (matches.length === 0) return null;
        if (matches.length === 1) return matches[0];
        if (nomHint) {
            const key = Database._normalizeName(nomHint);
            const byName = matches.find(p => Database._normalizeName(p.nom || p.name || '') === key);
            if (byName) return byName;
        }
        return matches[0];
    },

    // Réparer les produits dont plusieurs partagent le même id (import rapide)
    ensureUniqueProductIds: async () => {
        const products = await Database.products.getAll();
        const seen = new Set();
        let changed = false;
        for (const p of products) {
            if (!p || typeof p !== 'object') continue;
            const key = p.id != null ? String(p.id) : '';
            if (!key || seen.has(key)) {
                p.id = Database._generateId();
                changed = true;
            }
            seen.add(String(p.id));
        }
        if (changed) {
            await Database._save('upharma_products', products);
            console.log('WIDE: identifiants produits dupliqués corrigés.');
        }
        return products;
    },

    _bindPosProductListClick: () => {
        const list = document.getElementById('posProductsList');
        if (!list) return;

        if (SalesModule._productListClickHandler) {
            list.removeEventListener('click', SalesModule._productListClickHandler);
        }

        SalesModule._productListClickHandler = (e) => {
            const row = e.target.closest('.add-to-cart');
            if (!row || !list.contains(row)) return;

            e.preventDefault();
            e.stopPropagation();

            const productId = row.getAttribute('data-id');
            const productNom = row.getAttribute('data-nom') || '';
            const product = SalesModule._findProductById(SalesModule._cachedProducts, productId, productNom);
            if (product) {
                SalesModule.addToCart(product);
            } else {
                Utils.showToast('Produit introuvable', 'error');
            }
        };

        list.addEventListener('click', SalesModule._productListClickHandler);
    },
    
    render: async (container) => {
        const sales = await Database.sales.getAll();
        const clients = await Database.clients.getAll();
        const settings = await Database.settings.getAll();
        window.appSettings = { ...(window.appSettings || {}), ...settings };
        const mainCurrency = window.appSettings.mainCurrency || 'CDF';

        const activeSales = sales.filter(s => s.status !== 'cancelled');
        const activeSaleIds = new Set(activeSales.map(s => String(s.id)));
        const totalSales = activeSales.length;
        const totalRevenue = activeSales.reduce((sum, s) => sum + Utils.convertCurrency(s.total || 0, s.currency || 'CDF', mainCurrency, s.exchangeRate), 0);
        const avgCart = totalSales > 0 ? totalRevenue / totalSales : 0;
        const saleItems = await Database.saleItems.getAll();
        const totalItems = saleItems
            .filter(item => activeSaleIds.has(String(SalesModule._extractSaleId(item.saleId))))
            .reduce((sum, item) => sum + (item.quantity || 1), 0);
        
        const html = `
            <div class="sales-container">
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-header">
                            <span>Total ventes</span>
                            <i class="fas fa-shopping-cart"></i>
                        </div>
                        <div class="stat-value">${totalSales}</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-header">
                            <span>Revenu total</span>
                            <i class="fas fa-chart-line"></i>
                        </div>
                        <div class="stat-value">${Utils.formatMoney(totalRevenue)}</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-header">
                            <span>Panier moyen</span>
                            <i class="fas fa-chart-simple"></i>
                        </div>
                        <div class="stat-value">${Utils.formatMoney(avgCart)}</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-header">
                            <span>Articles vendus</span>
                            <i class="fas fa-boxes"></i>
                        </div>
                        <div class="stat-value">${totalItems}</div>
                    </div>
                </div>
                
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 12px;">
                    <div style="display: flex; gap: 12px;">
                        <button id="newSaleBtn" class="btn-primary">
                            <i class="fas fa-plus"></i> Nouvelle vente
                        </button>
                        <button id="draftsBtn" class="btn-secondary" style="position: relative;">
                            <i class="fas fa-file-alt"></i> Brouillons
                            ${(() => { const d = Drafts.load().filter(d => d && d.cart && d.cart.length > 0); return d.length > 0 ? '<span style="position: absolute; top: -6px; right: -6px; background: #ef4444; color: white; border-radius: 50%; width: 20px; height: 20px; font-size: 11px; display: flex; align-items: center; justify-content: center; font-weight: 700;">' + d.length + '</span>' : ''; })()}
                        </button>
                    </div>
                    <div class="search-bar" style="margin: 0;">
                        <input type="text" id="searchSale" placeholder="🔍 Rechercher par n° vente ou client..." style="background: var(--gray-100); color: var(--gray-800); border: 1px solid var(--gray-200);">
                    </div>
                </div>
                
                <div class="table-container">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>N° Vente</th>
                                <th>Client</th>
                                <th>Date</th>
                                <th>Articles</th>
                                <th>Total</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="salesTableBody">
                            ${await SalesModule.renderSalesTable(sales, clients)}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        
        container.innerHTML = html;
        
        document.getElementById('newSaleBtn')?.addEventListener('click', () => SalesModule.showPosModal());
        document.getElementById('draftsBtn')?.addEventListener('click', () => SalesModule.showDraftsModal());
        document.getElementById('searchSale')?.addEventListener('input', (e) => SalesModule.searchSales(e.target.value));
        
        SalesModule.attachSalesTableEvents();
    },
    
    attachSalesTableEvents: () => {
        document.querySelectorAll('.print-sale').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.dataset.id;
                await SalesModule.printTicket(id);
            });
        });
        document.querySelectorAll('.view-sale').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.dataset.id;
                await SalesModule.viewSaleDetails(id);
            });
        });
        document.querySelectorAll('.edit-sale').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.dataset.id;
                await SalesModule.editSale(id);
            });
        });
        document.querySelectorAll('.cancel-sale').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.dataset.id;
                await SalesModule.cancelSale(id);
            });
        });
        document.querySelectorAll('.facture-sale').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.dataset.id;
                await Facture.genererFactureFromSale(id);
            });
        });
    },
    
    renderSalesTable: async (sales, clients) => {
        if (sales.length === 0) {
            return '<tr><td colspan="6" style="text-align: center; color: var(--gray-500);">Aucune vente enregistrée</td></tr>';
        }
        
        const sortedSales = [...sales].sort((a, b) => new Date(b.date) - new Date(a.date));
        const itemsCount = {};
        const itemsQtyCount = {};
        const allItems = await Database.saleItems.getAll();
        allItems.forEach(item => {
            // Gérer les anciens saleId stockés comme objets
            const sid = SalesModule._extractSaleId(item.saleId);
            itemsCount[sid] = (itemsCount[sid] || 0) + 1;
            itemsQtyCount[sid] = (itemsQtyCount[sid] || 0) + (item.quantity || 1);
        });
        
        return sortedSales.map(sale => {
            const client = clients.find(c => c.id === sale.clientId);
            return `
                <tr>
                    <td><strong>${sale.saleNumber || 'N/A'}</strong></td>
                    <td>${client ? client.name : 'Vente au comptoir'}</td>
                    <td>${sale.date ? Utils.formatDate(sale.date) : 'N/A'}</td>
                    <td>${itemsCount[sale.id] || sale.itemCount || 0} article(s)</td>
                    <td>${Utils.formatMoney(sale.total || 0)}</td>
                    <td>
                        <button class="view-sale btn-secondary" data-id="${sale.id}" style="padding: 4px 12px; margin-right: 4px;" title="Voir">
                            <i class="fas fa-eye"></i>
                        </button>
                        ${sale.status === 'cancelled' ? '' : `<button class="edit-sale btn-secondary" data-id="${sale.id}" style="padding: 4px 12px; margin-right: 4px;" title="Modifier"><i class="fas fa-edit"></i></button>`}
                        <button class="print-sale btn-secondary" data-id="${sale.id}" style="padding: 4px 12px; margin-right: 4px;" title="Imprimer ticket">
                            <i class="fas fa-print"></i>
                        </button>
                        ${sale.status === 'cancelled' ? '<span class="status-badge overdue">Annulée</span>' : `<button class="cancel-sale btn-danger" data-id="${sale.id}" style="padding:4px 8px;margin-right:4px" title="Annuler la vente"><i class="fas fa-ban"></i></button>`}
                        <button class="facture-sale btn-secondary" data-id="${sale.id}" style="padding: 4px 12px;" title="Facture PDF">
                            <i class="fas fa-file-pdf"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    },
    
    searchSales: async (term) => {
        if (!term.trim()) {
            const sales = await Database.sales.getAll();
            const clients = await Database.clients.getAll();
            document.getElementById('salesTableBody').innerHTML = await SalesModule.renderSalesTable(sales, clients);
            SalesModule.attachSalesTableEvents();
            return;
        }
        
        const allSales = await Database.sales.getAll();
        const clients = await Database.clients.getAll();
        const lowerTerm = term.toLowerCase();
        const filtered = allSales.filter(s => {
            // Recherche par numéro de vente
            if (s.saleNumber && s.saleNumber.toLowerCase().includes(lowerTerm)) return true;
            // Recherche par nom de client
            const client = clients.find(c => c.id === s.clientId);
            if (client && client.name && client.name.toLowerCase().includes(lowerTerm)) return true;
            return false;
        });
        document.getElementById('salesTableBody').innerHTML = await SalesModule.renderSalesTable(filtered, clients);
        SalesModule.attachSalesTableEvents();
    },
    
    // ═══════════════════════════════════════════════════════════════
    // MODAL POS (Point de Vente)
    // ═══════════════════════════════════════════════════════════════
    
    showPosModal: async () => {
        SalesModule.currentCart = [];
        SalesModule.currentClient = null;
        SalesModule._loadedDraftId = null;
        
        // Charger les produits (corriger les ids dupliqués issus de l'import)
        const products = await SalesModule.ensureUniqueProductIds();
        const clients = await Database.clients.getAll();
        
        const modalHtml = `
            <div class="modal-overlay" style="z-index: 1000;">
                <div class="modal-content" style="max-width: 1200px; width: 95%;">
                    <div class="modal-header">
                        <h3><i class="fas fa-shopping-cart"></i> Nouvelle vente</h3>
                        <button class="close-modal" id="closeModalBtn">&times;</button>
                    </div>
                    <div class="modal-body" style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px;">
                        <div>
                            <h4 style="margin-bottom: 16px; color: var(--gray-800);">📦 Produits</h4>
                            <input type="text" id="posSearchProduct" placeholder="🔍 Rechercher un produit..." style="width: 100%; padding: 10px; border: 1px solid var(--gray-200); border-radius: 8px; margin-bottom: 16px; background: var(--gray-100); color: var(--gray-800);">
                            <div id="posProductsList" style="max-height: 400px; overflow-y: auto;">
                                ${SalesModule.renderProductsList(products)}
                            </div>
                        </div>
                        <div>
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                                <h4 style="color: var(--gray-800);">🛒 Panier</h4>
                                <button id="selectClientBtn" class="btn-secondary" style="padding: 6px 12px;">
                                    <i class="fas fa-user"></i> ${SalesModule.currentClient ? SalesModule.currentClient.name : 'Sélectionner client'}
                                </button>
                            </div>
                            <div id="posCart" style="max-height: 300px; overflow-y: auto; border: 1px solid var(--gray-200); border-radius: 12px; padding: 16px; background: var(--gray-50);">
                                ${SalesModule.renderCart()}
                            </div>
                            <div style="margin-top: 20px; padding: 16px; background: var(--gray-100); border-radius: 12px;">
                                <div style="display: flex; justify-content: space-between; margin-bottom: 8px; color: var(--gray-800);">
                                    <strong>Sous-total:</strong>
                                    <span id="subtotalDisplay">${Utils.formatMoney(SalesModule.getCartTotal())}</span>
                                </div>
                                <div style="display: flex; justify-content: space-between; margin-bottom: 16px; color: var(--gray-800);">
                                    <strong>Total TTC:</strong>
                                    <strong id="totalDisplay" style="font-size: 20px; color: var(--primary-500);">${Utils.formatMoney(SalesModule.getCartTotal())}</strong>
                                </div>
                                <div style="display: flex; gap: 10px;">
                                    <button id="saveDraftBtn" class="btn-secondary" style="flex: 1; padding: 14px;">
                                        <i class="fas fa-save"></i> Brouillon
                                    </button>
                                    <button id="validateSaleBtn" class="btn-primary" style="flex: 2; padding: 14px;">
                                        <i class="fas fa-check-circle"></i> Valider la vente
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        const modalContainer = document.getElementById('modalContainer');
        modalContainer.innerHTML = modalHtml;
        
        SalesModule._cachedProducts = products;
        SalesModule.bindPosModalEvents(products, clients);
    },
    
    attachProductEvents: (products) => {
        if (products && products.length) {
            SalesModule._cachedProducts = products;
        }
        SalesModule._bindPosProductListClick();
    },
    
    // Rendu de la liste de produits avec le schéma medoc
    renderProductsList: (products) => {
        if (!products || products.length === 0) {
            return '<div style="text-align: center; padding: 40px; color: var(--gray-500);">Aucun produit disponible</div>';
        }
        
        return products.map(product => {
            const nom = product.nom || product.name || 'Sans nom';
            const marque = product.marque || product.sku || '';
            const prixVente = parseFloat(product.prix_vente) || parseFloat(product.price) || 0;
            const productId = product.id != null ? String(product.id) : '';
            const nomKey = Database._normalizeName(nom);
            
            return `
            <div style="border: 1px solid var(--gray-200); border-radius: 10px; padding: 12px; margin-bottom: 8px; cursor: pointer; background: var(--gray-50); transition: background 0.2s;" class="add-to-cart" data-id="${SalesModule._escapeHtml(productId)}" data-nom="${SalesModule._escapeHtml(nomKey)}" role="button" tabindex="0"
                onmouseover="this.style.background='var(--gray-100)'" onmouseout="this.style.background='var(--gray-50)'">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <strong style="color: var(--gray-800);">${SalesModule._escapeHtml(nom)}</strong>
                        ${marque ? `<div style="font-size: 12px; color: var(--gray-500);">${SalesModule._escapeHtml(marque)}</div>` : ''}
                    </div>
                    <div style="text-align: right;">
                        <div style="background: #16a34a; color: white; padding: 4px 10px; border-radius: 6px; font-weight: 700; font-size: 13px;">${Utils.formatMoney(prixVente)}</div>
                    </div>
                </div>
            </div>
        `}).join('');
    },
    
    renderCart: () => {
        if (SalesModule.currentCart.length === 0) {
            return '<div style="text-align: center; padding: 40px; color: var(--gray-500);">Panier vide</div>';
        }
        
        return SalesModule.currentCart.map((item, index) => {
            var lineTotal = (parseFloat(item.prix_vente) || 0) * (item.quantity || 0);
            return '<div style="background: var(--gray-100); border-radius: 8px; padding: 10px 12px; margin-bottom: 8px; border: 1px solid var(--gray-200);">'
                + '<div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">'
                + '<div style="flex: 3; min-width: 100px;"><strong style="color: var(--gray-800);">' + SalesModule._escapeHtml(item.nom || 'Produit') + '</strong></div>'
                + '<div style="flex: 1; min-width: 70px; display: flex; align-items: center;">'
                    + '<button class="update-qty" data-index="' + index + '" data-delta="-1" style="background: var(--gray-300); border: none; width: 24px; height: 24px; border-radius: 4px; cursor: pointer; font-weight: bold; color: #1a1a1a;">−</button>'
                    + '<input type="number" class="qty-input" data-index="' + index + '" value="' + item.quantity + '" min="1" style="width: 42px; text-align: center; border: 1px solid #bbb; border-radius: 4px; padding: 3px; margin: 0 2px; background: #fff; color: var(--gray-800);">'
                    + '<button class="update-qty" data-index="' + index + '" data-delta="1" style="background: var(--gray-300); border: none; width: 24px; height: 24px; border-radius: 4px; cursor: pointer; font-weight: bold; color: var(--gray-800);">+</button>'
                + '</div>'
                + '<div style="flex: 2; min-width: 80px;">'
                    + '<input type="text" class="price-input" data-index="' + index + '" value="' + (parseFloat(item.prix_vente) || 0) + '" style="width: 100%; border: 1px solid var(--gray-300); border-radius: 4px; padding: 4px 6px; background: var(--gray-100); color: var(--gray-800); font-size: 12px; text-align: right;">'
                + '</div>'
                + '<div style="flex: 2; min-width: 80px; text-align: right;">'
                    + '<strong style="color: var(--primary-500); font-size: 13px; font-weight: 700;">' + Utils.formatMoney(lineTotal) + '</strong>'
                + '</div>'
                + '<div style="flex: 0; min-width: 30px;">'
                    + '<button class="remove-item" data-index="' + index + '" style="background: none; border: none; color: #e53e3e; cursor: pointer; padding: 4px;"><i class="fas fa-trash"></i></button>'
                + '</div>'
            + '</div>'
            + '</div>';
        }).join('');
    },
    
    // Ajouter au panier avec le schéma medoc
    addToCart: (product) => {
        if (!product || product.id == null) {
            Utils.showToast('Ce produit ne peut pas être ajouté (identifiant manquant)', 'error');
            return;
        }

        const productNom = product.nom || product.name || 'Sans nom';
        const nomKey = Database._normalizeName(productNom);
        const existing = SalesModule.currentCart.find(item =>
            String(item.id) === String(product.id) &&
            Database._normalizeName(item.nom || '') === nomKey
        );
        if (existing) {
            existing.quantity++;
            // Remonter le produit en tête du panier
            const idx = SalesModule.currentCart.indexOf(existing);
            if (idx > 0) {
                SalesModule.currentCart.splice(idx, 1);
                SalesModule.currentCart.unshift(existing);
            }
        } else {
            SalesModule.currentCart.unshift({
                id: product.id,
                nom: productNom,
                prix_vente: parseFloat(product.prix_vente) || parseFloat(product.price) || 0,
                prix_achat: parseFloat(product.prix_achat) || 0,
                quantity: 1
            });
        }
        
        SalesModule.refreshCart();
        SalesModule._resetProductSearch();
    },

    // Vider la barre de recherche produit et réafficher tous les produits
    _resetProductSearch: () => {
        const searchInput = document.getElementById('posSearchProduct');
        if (searchInput) searchInput.value = '';
        const list = document.getElementById('posProductsList');
        if (list && SalesModule._cachedProducts && SalesModule._cachedProducts.length > 0) {
            list.innerHTML = SalesModule.renderProductsList(SalesModule._cachedProducts);
            // Ré-attacher le gestionnaire de clic par délégation
            SalesModule._bindPosProductListClick();
        }
    },
    
    refreshCart: () => {
        const cartDiv = document.getElementById('posCart');
        if (cartDiv) {
            cartDiv.innerHTML = SalesModule.renderCart();
            SalesModule.attachCartEvents();
        }
        SalesModule.updateTotalDisplay();
    },
    
    attachCartEvents: () => {
        document.querySelectorAll('.update-qty').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const index = parseInt(btn.dataset.index);
                const delta = parseInt(btn.dataset.delta);
                if (index < 0 || index >= SalesModule.currentCart.length) return;
                
                const newQty = SalesModule.currentCart[index].quantity + delta;
                if (newQty > 0) {
                    SalesModule.currentCart[index].quantity = newQty;
                } else if (newQty <= 0) {
                    SalesModule.currentCart.splice(index, 1);
                }
                
                SalesModule.refreshCart();
            });
        });
        
        document.querySelectorAll('.qty-input').forEach(input => {
            input.addEventListener('change', () => {
                const index = parseInt(input.dataset.index);
                if (index < 0 || index >= SalesModule.currentCart.length) return;
                
                const newQty = parseInt(input.value) || 1;
                if (newQty > 0) {
                    SalesModule.currentCart[index].quantity = newQty;
                } else {
                    SalesModule.currentCart.splice(index, 1);
                }
                
                SalesModule.refreshCart();
            });
        });
        
        // Prix unitaire éditable (comme dans le composant Medicament Flet)
        document.querySelectorAll('.price-input').forEach(input => {
            input.addEventListener('change', () => {
                const index = parseInt(input.dataset.index);
                if (index < 0 || index >= SalesModule.currentCart.length) return;
                
                const newPrice = parseFloat(input.value) || 0;
                SalesModule.currentCart[index].prix_vente = newPrice;
                SalesModule.refreshCart();
            });
        });
        
        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const index = parseInt(btn.dataset.index);
                if (index >= 0 && index < SalesModule.currentCart.length) {
                    SalesModule.currentCart.splice(index, 1);
                }
                SalesModule.refreshCart();
            });
        });
    },
    
    updateTotalDisplay: () => {
        const total = SalesModule.getCartTotal();
        const subtotalDisplay = document.getElementById('subtotalDisplay');
        const totalDisplay = document.getElementById('totalDisplay');
        
        if (subtotalDisplay) subtotalDisplay.textContent = Utils.formatMoney(total);
        if (totalDisplay) totalDisplay.textContent = Utils.formatMoney(total);
    },
    
    getCartTotal: () => {
        return SalesModule.currentCart.reduce((sum, item) => {
            const price = parseFloat(item.prix_vente) || 0;
            const qty = parseInt(item.quantity, 10) || 0;
            return sum + (price * qty);
        }, 0);
    },
    
    // ═══════════════════════════════════════════════════════════════
    // SÉLECTION CLIENT
    // ═══════════════════════════════════════════════════════════════
    
    showClientSelector: (clients) => {
        const selectorHtml = `
            <div class="modal-overlay" style="z-index: 1100;">
                <div class="modal-content" style="max-width: 500px;">
                    <div class="modal-header">
                        <h3>Sélectionner un client</h3>
                        <button class="close-selector" id="closeSelectorBtn">&times;</button>
                    </div>
                    <div class="modal-body">
                        <button id="noClientBtn" class="btn-secondary" style="width: 100%; margin-bottom: 12px; padding: 10px;">
                            <i class="fas fa-store"></i> Vente au comptoir (sans client)
                        </button>
                        <button id="newClientQuick" class="btn-primary" style="width: 100%; margin-bottom: 16px;">
                            <i class="fas fa-plus"></i> Nouveau client
                        </button>
                        <input type="text" id="searchClientSelector" placeholder="🔍 Rechercher un client..." style="width: 100%; padding: 10px; border: 1px solid var(--gray-200); border-radius: 8px; margin-bottom: 16px; background: var(--gray-100); color: var(--gray-800);">
                        <div id="clientsList" style="max-height: 300px; overflow-y: auto;">
                            ${clients.map(client => `
                                <div class="client-item" data-id="${client.id}" style="padding: 12px; border-bottom: 1px solid var(--gray-200); cursor: pointer;">
                                    <strong style="color: var(--gray-800);">${client.name}</strong>
                                    <div style="font-size: 12px; color: var(--gray-500);">${client.phone || 'Pas de téléphone'}</div>
                                </div>
                            `).join('')}
                            ${clients.length === 0 ? '<div style="text-align: center; padding: 40px; color: var(--gray-500);">Aucun client enregistré</div>' : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        const modalContainer = document.getElementById('modalContainer');
        const existingModal = modalContainer.innerHTML;
        modalContainer.innerHTML = selectorHtml;
        
        const closeSelector = () => {
            modalContainer.innerHTML = existingModal;
            // Ré-attacher les événements du POS modal
            SalesModule.reattachPosEvents();
        };
        
        document.getElementById('closeSelectorBtn')?.addEventListener('click', closeSelector);
        
        document.getElementById('noClientBtn')?.addEventListener('click', () => {
            SalesModule.currentClient = null;
            closeSelector();
            const selectClientBtn = document.getElementById('selectClientBtn');
            if (selectClientBtn) {
                selectClientBtn.innerHTML = '<i class="fas fa-user"></i> Sélectionner client';
            }
        });
        
        document.getElementById('newClientQuick')?.addEventListener('click', () => {
            // Remplacer le contenu du modal par le formulaire nouveau client
            const selectorContent = document.querySelector('#modalContainer .modal-content');
            if (!selectorContent) return;
            selectorContent.innerHTML = `
                <div class="modal-header">
                    <h3><i class="fas fa-user-plus"></i> Nouveau client</h3>
                    <button class="close-modal" id="closeNewClientBtn">&times;</button>
                </div>
                <div class="modal-body">
                    <div style="margin-bottom: 14px;">
                        <label style="display: block; margin-bottom: 6px; color: var(--gray-700); font-weight: 600;">Nom <span style="color:#e53e3e">*</span></label>
                        <input type="text" id="newClientName" placeholder="Nom complet du client" style="width: 100%; padding: 10px; border: 1px solid var(--gray-200); border-radius: 8px; background: var(--gray-100); color: var(--gray-800);">
                    </div>
                    <div style="margin-bottom: 14px;">
                        <label style="display: block; margin-bottom: 6px; color: var(--gray-700); font-weight: 600;">Téléphone</label>
                        <input type="text" id="newClientPhone" placeholder="ex: 06 00 00 00 00" style="width: 100%; padding: 10px; border: 1px solid var(--gray-200); border-radius: 8px; background: var(--gray-100); color: var(--gray-800);">
                    </div>
                    <div style="display: flex; gap: 10px; margin-top: 20px;">
                        <button id="cancelNewClientBtn" class="btn-secondary" style="flex: 1; padding: 12px;">Annuler</button>
                        <button id="saveNewClientBtn" class="btn-primary" style="flex: 2; padding: 12px;"><i class="fas fa-save"></i> Enregistrer</button>
                    </div>
                </div>
            `;
            document.getElementById('closeNewClientBtn')?.addEventListener('click', closeSelector);
            document.getElementById('cancelNewClientBtn')?.addEventListener('click', closeSelector);
            document.getElementById('saveNewClientBtn')?.addEventListener('click', async () => {
                const name = document.getElementById('newClientName')?.value?.trim();
                if (!name) {
                    Utils.showToast('Le nom du client est obligatoire', 'error');
                    return;
                }
                const phone = document.getElementById('newClientPhone')?.value?.trim() || null;
                const newClient = { name, phone, email: null, address: null, createdAt: new Date().toISOString() };
                const clientObj = await Database.clients.add(newClient);
                SalesModule.currentClient = { id: clientObj.id, name, phone };
                closeSelector();
                const selectClientBtn = document.getElementById('selectClientBtn');
                if (selectClientBtn) {
                    selectClientBtn.innerHTML = `<i class="fas fa-user"></i> ${name}`;
                }
                Utils.showToast(`Client "${name}" ajouté avec succès`, 'success');
            });
            document.getElementById('newClientName')?.focus();
        });
        
        const attachClientItemEvents = () => {
            document.querySelectorAll('.client-item').forEach(item => {
                item.addEventListener('click', () => {
                    const clientId = item.dataset.id;
                    const client = clients.find(c => String(c.id) === String(clientId));
                    SalesModule.currentClient = client;
                    closeSelector();
                    const selectClientBtn = document.getElementById('selectClientBtn');
                    if (selectClientBtn) {
                        selectClientBtn.innerHTML = `<i class="fas fa-user"></i> ${client.name}`;
                    }
                });
            });
        };
        
        document.getElementById('searchClientSelector')?.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            const filtered = clients.filter(c => c.name && c.name.toLowerCase().includes(term));
            const clientsList = document.getElementById('clientsList');
            if (clientsList) {
                clientsList.innerHTML = filtered.map(client => `
                    <div class="client-item" data-id="${client.id}" style="padding: 12px; border-bottom: 1px solid var(--gray-200); cursor: pointer;">
                        <strong style="color: var(--gray-800);">${client.name}</strong>
                        <div style="font-size: 12px; color: var(--gray-500);">${client.phone || 'Pas de téléphone'}</div>
                    </div>
                `).join('');
                attachClientItemEvents();
            }
        });
        
        attachClientItemEvents();
    },
    
    bindPosModalEvents: (products, clients) => {
        SalesModule.attachCartEvents();
        SalesModule.attachProductEvents(products);
        
        document.getElementById('closeModalBtn')?.addEventListener('click', () => {
            document.getElementById('modalContainer').innerHTML = '';
        });
        
        document.getElementById('validateSaleBtn')?.addEventListener('click', async () => {
            await SalesModule.validateSale();
        });
        
        document.getElementById('saveDraftBtn')?.addEventListener('click', () => {
            SalesModule.saveDraft();
        });
        
        document.getElementById('selectClientBtn')?.addEventListener('click', () => {
            SalesModule.showClientSelector(clients);
        });
        
        const allProducts = products || SalesModule._cachedProducts || [];
        document.getElementById('posSearchProduct')?.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            const filteredProducts = allProducts.filter(p => {
                const nom = (p.nom || '').toLowerCase();
                const marque = (p.marque || '').toLowerCase();
                return nom.includes(term) || marque.includes(term);
            });
            const posProductsList = document.getElementById('posProductsList');
            if (posProductsList) {
                posProductsList.innerHTML = SalesModule.renderProductsList(filteredProducts);
            }
        });
    },
    
    // Ré-attacher tous les événements du POS modal après fermeture du sélecteur client
    reattachPosEvents: () => {
        const products = SalesModule._cachedProducts || [];
        SalesModule.attachProductEvents(products);
        SalesModule.attachCartEvents();
        
        if (SalesModule._editingSaleId) {
            const saleId = SalesModule._editingSaleId;
            document.getElementById('saveEditBtn')?.addEventListener('click', async () => {
                await SalesModule.updateSale(saleId);
            });
            document.getElementById('posSearchProduct')?.addEventListener('input', (e) => {
                const term = e.target.value.toLowerCase();
                const filtered = products.filter(p => {
                    const nom = (p.nom || '').toLowerCase();
                    const marque = (p.marque || '').toLowerCase();
                    return nom.includes(term) || marque.includes(term);
                });
                const posProductsList = document.getElementById('posProductsList');
                if (posProductsList) posProductsList.innerHTML = SalesModule.renderProductsList(filtered);
            });
            Database.clients.getAll().then(clients => {
                document.getElementById('selectClientBtn')?.addEventListener('click', () => {
                    SalesModule.showClientSelector(clients);
                });
            });
            return;
        }
        
        Database.clients.getAll().then(clients => {
            SalesModule.bindPosModalEvents(products, clients);
        });
    },
    
    // ═══════════════════════════════════════════════════════════════
    // VALIDATION VENTE
    // ═══════════════════════════════════════════════════════════════
    
    validateSale: async () => {
        if (SalesModule._saleInProgress) { Utils.showToast('Validation déjà en cours.','info'); return false; }
        if (!navigator.onLine) { Utils.showToast('Connexion Internet requise : impossible de valider une vente hors ligne.', 'error'); return false; }
        if (!SalesModule.currentCart.length) { Utils.showToast('Le panier est vide','error'); return false; }
        const total=Number(SalesModule.getCartTotal());
        if (!Number.isFinite(total) || total<=0) { Utils.showToast('Total de vente invalide','error'); return false; }
        const currentUser=Auth.getCurrentUser();
        if (!currentUser) { Utils.showToast('Utilisateur non authentifié','error'); return false; }
        const paymentInput=prompt(`Total de la vente : ${Utils.formatMoney(total)}\nMontant payé maintenant (0 à ${total}) :`,String(total));
        if(paymentInput===null) return false;
        const paidAmount=Number(String(paymentInput).replace(',','.'));
        if(!Number.isFinite(paidAmount)||paidAmount<0||paidAmount>total) { Utils.showToast('Montant payé invalide','error'); return false; }
        let newClientData = null;
        if(paidAmount<total && !SalesModule.currentClient) {
            if(!confirm('Une vente à crédit doit être liée à un client. Voulez-vous créer un client maintenant ?')) return false;
            const clientName=prompt('Nom du client :','');
            if(!clientName || !clientName.trim()) { Utils.showToast('Nom du client obligatoire','error'); return false; }
            const clientPhone=prompt('Téléphone du client (facultatif) :','') || '';
            newClientData={name:clientName.trim(),phone:clientPhone.trim()};
        }
        let paymentMethod='À crédit';
        if(paidAmount>0) { paymentMethod=prompt('Mode de paiement (Espèces, Mobile Money, Carte, Autre) :','Espèces'); if(paymentMethod===null) return false; paymentMethod=paymentMethod.trim(); if(!paymentMethod) { Utils.showToast('Mode de paiement obligatoire','error'); return false; } }
        const dueDate=paidAmount<total ? prompt("Date d'échéance (AAAA-MM-JJ, facultative) :", '') : '';
        if(dueDate && (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate) || !Number.isFinite(Date.parse(dueDate+'T00:00:00')))) { Utils.showToast("Date d'échéance invalide",'error'); return false; }
        const observations = paidAmount < total ? (prompt('Observations (facultatif) :','') || '') : '';
        const previousClient = SalesModule.currentClient;
        const idempotencyKey = `sale-${currentUser.id}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
        SalesModule._saleInProgress = true;
        let transactionCommitted = false;
        try {
            if (newClientData) {
                SalesModule.currentClient = await Database.clients.add(newClientData);
            }
            const itemsPayload = SalesModule.currentCart.map(item => ({
                product_id: item.id,
                quantity: Number(item.quantity),
                unit_price: Number(item.prix_vente)
            }));
            const savedSale = await Database.sales.createAtomic({
                idempotency_key: idempotencyKey,
                client_id: SalesModule.currentClient?.id || null,
                paid_amount: paidAmount,
                payment_method: paymentMethod,
                due_date: dueDate || null,
                observations,
                items: itemsPayload
            });
            transactionCommitted = true;
            SalesModule._saleInProgress = false;
            SalesModule.currentCart = [];
            SalesModule.currentClient = null;
            Utils.showToast(paidAmount < total ? `Vente confirmée par Supabase. Reste dû : ${Utils.formatMoney(total - paidAmount)}` : 'Vente confirmée et enregistrée sur Supabase !', 'success');
            try { await NotificationsModule.refreshBadge(); } catch (_) {}
            document.getElementById('modalContainer').innerHTML = '';

            // Impression thermique automatique après confirmation serveur uniquement
            if (window.PrinterManager && PrinterManager.isAutoPrintEnabled()) {
                try {
                    await PrinterManager.printReceipt(savedSale.id);
                    Utils.showToast('Ticket envoyé à l’imprimante thermique.', 'success');
                } catch (printErr) {
                    if (confirm(`Vente enregistrée (${savedSale.saleNumber}), mais l’impression a échoué : ${printErr.message}\n\nRéessayer l’impression ?`)) {
                        try { await PrinterManager.printReceipt(savedSale.id); } catch (_) { await SalesModule.printTicket(savedSale.id); }
                    }
                }
            } else if (confirm('Voulez-vous imprimer le ticket ?')) {
                await SalesModule.printTicket(savedSale.id);
            }

            const pageContent = document.getElementById('pageContent');
            if (pageContent) await SalesModule.render(pageContent);
            return true;
        } catch (error) {
            SalesModule._saleInProgress = false;
            if (!transactionCommitted) SalesModule.currentClient = previousClient;
            console.error('Erreur transaction vente Supabase:', error);
            Utils.showToast('Vente non enregistrée : ' + error.message, 'error');
            return false;
        }
    },

    cancelSale: async (saleId) => {
        if (!navigator.onLine) { Utils.showToast('Connexion Internet requise pour annuler une vente.', 'error'); return false; }
        const sale = await Database.sales.getById(saleId);
        if (!sale) { Utils.showToast('Vente introuvable', 'error'); return false; }
        if (sale.status === 'cancelled') { Utils.showToast('Cette vente est déjà annulée.', 'info'); return false; }
        const refundAmount = Number(sale.paidAmount != null ? sale.paidAmount : Math.max(0, Number(sale.total || 0) - Number(sale.balanceDue || 0)));
        const message = refundAmount > 0
            ? `Annuler la vente ${sale.saleNumber || sale.id} et rembourser ${Utils.formatMoney(refundAmount)} au client ?`
            : `Annuler la vente ${sale.saleNumber || sale.id} et supprimer le solde à recevoir ?`;
        if (!confirm(message)) return false;
        const refundMethod = refundAmount > 0 ? prompt('Mode de remboursement :', 'Espèces') : 'Espèces';
        if (refundAmount > 0 && !refundMethod) return false;
        try {
            await Database.sales.cancelAtomic(sale.id, refundMethod || 'Espèces');
            Utils.showToast('Vente annulée sur Supabase, stock restauré.', 'success');
            await SalesModule.render(document.getElementById('pageContent'));
            if (refundAmount > 0) {
                if (window.PrinterManager && PrinterManager.isAutoPrintEnabled()) {
                    try { await PrinterManager.printRefundReceipt({ sale, amount: refundAmount, method: refundMethod }); }
                    catch (_) {}
                } else if (confirm('Imprimer le reçu de remboursement ?')) {
                    const settings = await Database.settings.getAll();
                    const user = Auth.getCurrentUser();
                    const esc = SalesModule._escapeHtml;
                    const receipt = `<html><meta charset="utf-8"><title>Remboursement ${sale.saleNumber || sale.id}</title><body style="font:14px Arial;padding:28px"><h2>${esc(settings.businessName || settings.pharmacyName || 'WIDE')}</h2><p>${esc(settings.pharmacyAddress || '')}</p><p>${esc(settings.pharmacyPhones || '')}</p><hr><h3>Reçu de remboursement — annulation</h3><p>Vente : ${esc(sale.saleNumber || sale.id)}</p><p>Date : ${Utils.formatDate(new Date().toISOString(), 'full')}</p><p>Montant remboursé : <b>${Utils.formatMoney(refundAmount, sale.currency || 'CDF')}</b></p><p>Mode : ${esc(refundMethod)}</p><p>Utilisateur : ${esc(user?.fullName || user?.username || 'Utilisateur')}</p></body></html>`;
                    await Utils.printHtml(receipt);
                }
            }
            return true;
        } catch (error) {
            console.error('Annulation vente:', error);
            Utils.showToast('Annulation impossible : ' + error.message, 'error');
            return false;
        }
    },

    // ═══════════════════════════════════════════════════════════════
    // IMPRESSION TICKET (caisse) — 100% hors-ligne
    // ═══════════════════════════════════════════════════════════════

    printTicket: async (saleId) => {
        SalesModule._showCurrencySelector(saleId);
    },

    _showCurrencySelector: (saleId) => {
        var modalContainer = document.getElementById('modalContainer');
        var html = ''
            + '<div class="modal-overlay" style="z-index: 1200;">'
            + '<div class="modal-content" style="max-width: 420px;">'
            + '<div class="modal-header">'
            + '<h3><i class="fas fa-money-bill-wave"></i> Devise du ticket</h3>'
            + '<button class="close-modal" id="closeCurrencyBtn">&times;</button>'
            + '</div>'
            + '<div class="modal-body" style="text-align: center;">'
            + '<p style="color: var(--gray-600); margin-bottom: 20px;">Choisissez la devise pour imprimer le ticket</p>'
            + '<div style="display: flex; gap: 12px; flex-wrap: wrap; justify-content: center;">'
            + '<button class="btn-primary currency-choice" data-devise="CDF" style="flex: 1; min-width: 100px; padding: 16px; font-size: 16px; background: linear-gradient(135deg, #2563eb, #1d4ed8);"><strong>CDF</strong><div style="font-size: 11px; margin-top: 4px;">Franc Congolais</div></button>'
            + '<button class="btn-primary currency-choice" data-devise="USD" style="flex: 1; min-width: 100px; padding: 16px; font-size: 16px; background: linear-gradient(135deg, #16a34a, #15803d);"><strong>USD</strong><div style="font-size: 11px; margin-top: 4px;">Dollar</div></button>'
            + '<button class="btn-primary currency-choice" data-devise="BOTH" style="flex: 1; min-width: 100px; padding: 16px; font-size: 16px; background: linear-gradient(135deg, #d97706, #b45309);"><strong>CDF + USD</strong><div style="font-size: 11px; margin-top: 4px;">Les deux</div></button>'
            + '</div>'
            + '</div>'
            + '</div></div>';

        // Sauvegarder le contenu actuel du modal
        var previousModal = modalContainer.innerHTML;
        modalContainer.innerHTML = html;

        document.getElementById('closeCurrencyBtn').addEventListener('click', function() {
            modalContainer.innerHTML = previousModal;
        });

        document.querySelectorAll('.currency-choice').forEach(function(btn) {
            btn.addEventListener('click', async function() {
                var devise = btn.dataset.devise;
                modalContainer.innerHTML = previousModal;
                await SalesModule._generateTicket(saleId, devise);
            });
        });
    },

    _generateTicket: async (saleId, devise) => {
        var sale = await Database.sales.getById(saleId);
        if (!sale) { Utils.showToast('Vente non trouvée', 'error'); return; }

        var allItems = await Database.saleItems.getAll();
        var items = allItems.filter(function(item) {
            var sid = SalesModule._extractSaleId(item.saleId);
            return sid === saleId;
        });
        var products = await Database.products.getAll();
        var clients = await Database.clients.getAll();
        var client = sale.clientId ? clients.find(function(c) { return c.id === sale.clientId; }) : null;
        var settings = await Database.settings.getAll();
        var user = Auth.getCurrentUser();
        var exchangeRate = parseFloat(sale.exchangeRate || settings.exchangeRate) || 1;

        // Build items data
        var itemsData = [];
        var totalQty = 0;
        items.forEach(function(item) {
            var productName = item.productName || '';
            if (!productName) {
                var product = products.find(function(p) { return p.id === item.productId; });
                productName = product ? (product.nom || product.name || 'Produit') : 'Produit';
            }
            var qty = item.quantity || 0;
            var price = item.price || 0;
            var total = item.total || (price * qty) || 0;
            totalQty += qty;
            itemsData.push({ name: productName, quantity: qty, price: price, total: total });
        });

        // Pharmacie info
        var pName = settings.businessName || settings.pharmacyName || 'WIDE';
        var pAddress = settings.pharmacyAddress || '';
        var pPhones = settings.pharmacyPhones || '';

        // Code-barres
        var barcodeHtml = '';
        try {
            var barcodeCanvas = document.createElement('canvas');
            var barCodeValue = (sale.saleNumber || String(saleId)).replace(/[^A-Za-z0-9]/g, '') || '000000';
            JsBarcode(barcodeCanvas, barCodeValue, {
                format: 'CODE128', width: 1.5, height: 40,
                displayValue: true, fontSize: 10, margin: 5, background: 'transparent'
            });
            barcodeHtml = '<div class="barcode-section"><img src="' + barcodeCanvas.toDataURL('image/png') + '" alt="Code-barres"></div>';
        } catch (e) { console.warn('Erreur code-barres:', e); }

        // Formatage des montants selon la devise
        var baseCurrency = sale.currency === 'USD' ? 'USD' : 'CDF';
        var toCDF = amount => baseCurrency === 'USD' ? Number(amount) * exchangeRate : Number(amount);
        var toUSD = amount => baseCurrency === 'USD' ? Number(amount) : Number(amount) / exchangeRate;
        var formatPrice = function(amount) {
            if (devise === 'CDF') return toCDF(amount).toFixed(2) + ' FC';
            if (devise === 'USD') return toUSD(amount).toFixed(2) + ' $';
            return toCDF(amount).toFixed(2) + ' FC<br><span style="font-size:9px;color:#16a34a;">(' + toUSD(amount).toFixed(2) + ' $)</span>';
        };

        var deviseLabel = devise === 'CDF' ? 'Francs Congolais (FC)' : devise === 'USD' ? 'Dollars US ($)' : 'FC + USD';

        // Date
        var dateStr = 'N/A';
        if (sale.date) {
            try { dateStr = new Date(sale.date).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch(e) {}
        }

        // Build item rows
        var itemsRows = '';
        itemsData.forEach(function(item) {
            itemsRows += '<tr><td><div class="item-name">' + item.name.substring(0, 25) + '</div>';
            itemsRows += '<div class="item-details">' + formatPrice(item.price) + ' / unité</div></td>';
            itemsRows += '<td style="text-align: center;">' + item.quantity + '</td>';
            itemsRows += '<td>' + formatPrice(item.total) + '</td></tr>';
        });

        // Contact
        var contactHtml = '';
        if (pAddress) contactHtml += pAddress + '<br>';
        if (pPhones) contactHtml += 'Tél: ' + pPhones;

        // Grand total
        var saleTotal = sale.total || 0;
        var grandTotalText = '';
        if (devise === 'CDF') {
            grandTotalText = toCDF(saleTotal).toFixed(2) + ' FC';
        } else if (devise === 'USD') {
            grandTotalText = toUSD(saleTotal).toFixed(2) + ' $';
        } else {
            grandTotalText = toCDF(saleTotal).toFixed(2) + ' FC / ' + toUSD(saleTotal).toFixed(2) + ' $';
        }

        // ========== BUILD TICKET HTML ==========
        var t = '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Ticket ' + pName + '</title>';
        t += '<style>';
        t += '* { margin: 0; padding: 0; box-sizing: border-box; }';
        t += 'body { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; font-size: 11px; width: 80mm; margin: 0 auto; padding: 0; background: #fafafa; color: #1a1a1a; line-height: 1.4; }';
        t += '.ticket { background: white; padding: 20px 16px; position: relative; overflow: hidden; }';
        t += '.ticket::before { content: ""; position: absolute; top: 0; left: 0; right: 0; height: 4px; background: linear-gradient(90deg, #d4af37 0%, #f4d03f 50%, #d4af37 100%); }';
        t += '.header { text-align: center; padding: 16px 0 12px; border-bottom: 2px solid #d4af37; margin-bottom: 12px; }';
        t += '.logo-icon { font-size: 28px; margin-bottom: 8px; color: #d4af37; }';
        t += '.pharmacy-name { font-family: Georgia, "Times New Roman", serif; font-size: 20px; font-weight: 700; color: #1a1a1a; letter-spacing: 1px; text-transform: uppercase; }';
        t += '.pharmacy-subtitle { font-size: 9px; color: #666; margin-top: 4px; letter-spacing: 2px; text-transform: uppercase; }';
        t += '.contact-info { font-size: 9px; color: #666; margin-top: 8px; line-height: 1.6; }';
        t += '.divider { height: 1px; background: linear-gradient(90deg, transparent 0%, #d4af37 50%, transparent 100%); margin: 12px 0; }';
        t += '.sale-info { background: linear-gradient(135deg, #f8f9fa 0%, #fff 100%); border: 1px solid #e9ecef; border-radius: 8px; padding: 10px; margin-bottom: 12px; }';
        t += '.info-row { display: flex; justify-content: space-between; margin: 4px 0; font-size: 10px; }';
        t += '.info-label { color: #666; font-weight: 500; }';
        t += '.info-value { color: #1a1a1a; font-weight: 600; }';
        t += '.sale-number { font-size: 14px; font-weight: 700; color: #d4af37; text-align: center; margin-bottom: 8px; letter-spacing: 1px; }';
        t += '.section-title { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; color: #d4af37; margin-bottom: 8px; text-align: center; }';
        t += '.items-table { width: 100%; border-collapse: separate; border-spacing: 0; }';
        t += '.items-table thead th { font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #666; padding: 6px 4px; border-bottom: 2px solid #d4af37; text-align: left; }';
        t += '.items-table thead th:last-child { text-align: right; }';
        t += '.items-table tbody td { padding: 8px 4px; border-bottom: 1px dotted #ddd; font-size: 10px; vertical-align: top; }';
        t += '.items-table tbody td:last-child { text-align: right; font-weight: 600; }';
        t += '.item-name { font-weight: 600; color: #1a1a1a; }';
        t += '.item-details { font-size: 8px; color: #888; margin-top: 2px; }';
        t += '.totals-section { margin-top: 12px; padding-top: 12px; border-top: 2px solid #d4af37; }';
        t += '.total-row { display: flex; justify-content: space-between; align-items: center; margin: 6px 0; }';
        t += '.total-label { font-size: 10px; color: #666; }';
        t += '.total-value { font-size: 11px; font-weight: 600; color: #1a1a1a; }';
        t += '.grand-total { background: linear-gradient(135deg, #1a1a1a 0%, #333 100%); color: #d4af37; padding: 12px; border-radius: 8px; margin-top: 10px; display: flex; justify-content: space-between; align-items: center; }';
        t += '.grand-total-label { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; }';
        t += '.grand-total-value { font-size: 16px; font-weight: 700; }';
        t += '.devise-badge { display: inline-block; background: #d4af37; color: #1a1a1a; padding: 2px 8px; border-radius: 4px; font-size: 8px; font-weight: 700; margin-top: 4px; }';
        t += '.barcode-section { text-align: center; margin: 16px 0; padding: 10px; background: #f8f9fa; border-radius: 8px; border: 1px dashed #ddd; }';
        t += '.barcode-section img { max-width: 100%; height: auto; }';
        t += '.footer { text-align: center; margin-top: 16px; padding-top: 12px; border-top: 1px solid #eee; }';
        t += '.thank-you { font-family: Georgia, "Times New Roman", serif; font-size: 14px; color: #d4af37; margin-bottom: 6px; }';
        t += '.footer-text { font-size: 8px; color: #999; line-height: 1.6; }';
        t += '.footer-brand { font-weight: 700; color: #1a1a1a; margin-top: 8px; font-size: 9px; letter-spacing: 2px; text-transform: uppercase; }';
        t += '.cut-line { text-align: center; margin: 16px 0 0; color: #ccc; font-size: 10px; letter-spacing: 4px; }';
        t += '@media print { body { background: white; margin: 0; padding: 0; } .ticket { box-shadow: none; } }';
        t += '</style></head><body><div class="ticket">';

        // Header
        t += '<div class="header">';
        t += '<div class="logo-icon">✚</div>';
        t += '<div class="pharmacy-name">' + pName + '</div>';
        t += '<div class="pharmacy-subtitle">Pharmacie &amp; Santé</div>';
        t += '<div class="contact-info">' + contactHtml + '</div>';
        t += '</div>';
        t += '<div class="divider"></div>';
        t += '<div class="sale-number">N° ' + (sale.saleNumber || 'N/A') + '</div>';

        // Sale info
        t += '<div class="sale-info">';
        t += '<div class="info-row"><span class="info-label">Date:</span><span class="info-value">' + dateStr + '</span></div>';
        t += '<div class="info-row"><span class="info-label">Caissier:</span><span class="info-value">' + (user ? user.username : '') + '</span></div>';
        t += '<div class="info-row"><span class="info-label">Client:</span><span class="info-value">' + (client ? client.name : 'Vente au comptoir') + '</span></div>';
        t += '<div class="info-row"><span class="info-label">Devise:</span><span class="info-value"><span class="devise-badge">' + deviseLabel + '</span></span></div>';
        if (devise === 'BOTH') {
            t += '<div class="info-row"><span class="info-label">Taux:</span><span class="info-value">1 $ = ' + exchangeRate + ' FC</span></div>';
        }
        t += '</div>';

        // Items
        t += '<div style="margin: 12px 0;"><div class="section-title">Détail des articles</div>';
        t += '<table class="items-table"><thead><tr><th>Article</th><th style="text-align:center;">Qté</th><th style="text-align:right;">Total</th></tr></thead>';
        t += '<tbody>' + itemsRows + '</tbody></table></div>';

        // Totals
        t += '<div class="totals-section">';
        t += '<div class="total-row"><span class="total-label">Articles:</span><span class="total-value">' + totalQty + '</span></div>';
        t += '<div class="grand-total"><span class="grand-total-label">Total TTC</span><span class="grand-total-value">' + grandTotalText + '</span></div>';
        if (Number(sale.paidAmount || 0) < Number(saleTotal)) {
            t += '<div class="info-row"><span class="info-label">Déjà payé</span><span class="info-value">' + formatPrice(Number(sale.paidAmount || 0)) + '</span></div>';
            t += '<div class="info-row"><span class="info-label">Solde restant</span><span class="info-value">' + formatPrice(Number(sale.balanceDue != null ? sale.balanceDue : saleTotal-(sale.paidAmount||0))) + '</span></div>';
            t += '<div class="info-row"><span class="info-label">Statut</span><span class="info-value">VENTE À CRÉDIT</span></div>';
        }
        t += '</div>';

        // Barcode
        t += barcodeHtml;

        // Footer
        t += '<div class="footer">';
        t += '<div class="thank-you">Merci de votre confiance</div>';
        t += '<div class="footer-text">Les médicaments ne se remplacent pas entre eux.<br>Un produit vendu ne peut être remis.<br>Conservez vos médicaments hors de portée des enfants.</div>';
        t += '<div class="footer-brand">' + pName + ' - Gestion de Pharmacie</div>';
        t += '</div>';
        t += '<div class="cut-line">✂ - - - - - - - - - - - - - - - - - - ✂</div>';
        t += '</div></body></html>';

        if (typeof Utils !== 'undefined' && Utils.printHtml) {
            await Utils.printHtml(t);
        } else {
            var printWindow = window.open('', '_blank', 'width=400,height=700');
            if (printWindow) {
                printWindow.document.write(t);
                printWindow.document.close();
                setTimeout(function() { printWindow.print(); }, 500);
            } else {
                Utils.showToast("Impossible d'ouvrir l'impression", 'error');
            }
        }
    },

    _buildItemsRows: (items) => {
        return items.map(item => 
            '<tr><td><div class="item-name">' + item.name.substring(0, 25) + '</div>' +
            '<div class="item-details">' + Utils.formatMoney(item.price) + ' / unité</div></td>' +
            '<td style="text-align:center;">' + item.quantity + '</td>' +
            '<td>' + Utils.formatMoney(item.total) + '</td></tr>'
        ).join('');
    },
    
    _buildBarcodeHtml: (src) => {
        if (!src) return '';
        return '<div class="barcode-section"><img src="' + src + '" alt="Code-barres"></div>';
    },
    

    
    // ═══════════════════════════════════════════════════════════════
    // DÉTAILS VENTE
    // ═══════════════════════════════════════════════════════════════
    
    viewSaleDetails: async (saleId) => {
        const sale = await Database.sales.getById(saleId);
        if (!sale) {
            Utils.showToast('Vente non trouvée', 'error');
            return;
        }
        
        const allItems = await Database.saleItems.getAll();
        const items = allItems.filter(item => {
            const sid = SalesModule._extractSaleId(item.saleId);
            return sid === saleId;
        });
        const products = await Database.products.getAll();
        const clients = await Database.clients.getAll();
        const client = sale.clientId ? clients.find(c => c.id === sale.clientId) : null;
        
        const itemsHtml = items.map(item => {
            let productName = item.productName || '';
            if (!productName) {
                const product = products.find(p => p.id === item.productId);
                productName = product ? (product.nom || product.name || 'Produit') : 'Produit';
            }
            return `
                <div style="border-bottom: 1px solid var(--gray-200); padding: 8px 0; color: var(--gray-800);">
                    ${item.quantity}x ${productName} - ${Utils.formatMoney(item.total || 0)}
                </div>
            `;
        }).join('');
        
        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Vente ${sale.saleNumber}</h3>
                        <button class="close-modal" id="closeDetailsBtn">&times;</button>
                    </div>
                    <div class="modal-body">
                        <p style="color: var(--gray-800);"><strong>Date:</strong> ${Utils.formatDate(sale.date)}</p>
                        <p style="color: var(--gray-800);"><strong>Client:</strong> ${client ? client.name : 'Vente au comptoir'}</p>
                        <p style="color: var(--gray-800);"><strong>Total:</strong> ${Utils.formatMoney(sale.total || 0)}</p>
                        <h4 style="color: var(--gray-800); margin-top: 16px;">Articles:</h4>
                        ${itemsHtml || '<div style="color: var(--gray-500); padding: 12px;">Aucun article</div>'}
                    </div>
                    <div class="modal-footer">
                        <button class="btn-secondary" id="closeDetailsBtn2">Fermer</button>
                        <button class="btn-secondary" id="editFromDetailsBtn" style="margin-left: 8px;"><i class="fas fa-edit"></i> Modifier</button>
                        <button class="btn-secondary" id="factureFromDetailsBtn" style="margin-left: 8px;"><i class="fas fa-file-pdf"></i> Facture PDF</button>
                        <button class="btn-primary" id="printFromDetailsBtn">Imprimer</button>
                    </div>
                </div>
            </div>
        `;
        
        const modalContainer = document.getElementById('modalContainer');
        modalContainer.innerHTML = modalHtml;
        
        document.getElementById('closeDetailsBtn')?.addEventListener('click', () => {
            modalContainer.innerHTML = '';
        });
        
        document.getElementById('closeDetailsBtn2')?.addEventListener('click', () => {
            modalContainer.innerHTML = '';
        });
        
        document.getElementById('printFromDetailsBtn')?.addEventListener('click', async () => {
            modalContainer.innerHTML = '';
            await SalesModule.printTicket(saleId);
        });
        
        document.getElementById('editFromDetailsBtn')?.addEventListener('click', async () => {
            modalContainer.innerHTML = '';
            await SalesModule.editSale(saleId);
        });
        
        document.getElementById('factureFromDetailsBtn')?.addEventListener('click', async () => {
            await Facture.genererFactureFromSale(saleId);
        });
    },
    
    // ═══════════════════════════════════════════════════════════════
    // MODIFIER UNE VENTE
    // ═══════════════════════════════════════════════════════════════
    
    editSale: async (saleId) => {
        Utils.showToast('Les ventes validées sur Supabase sont immuables pour garantir l’audit. Annulez la vente puis enregistrez-en une nouvelle.', 'info');
        return;
    },
    
    updateSale: async (saleId) => {
        if (SalesModule.currentCart.length === 0) {
            Utils.showToast('Le panier est vide', 'error');
            return;
        }

        const keys = ['upharma_sales', 'upharma_saleItems', 'upharma_products', 'upharma_stock', 'upharma_mouvements'];
        const snapshot = {};
        keys.forEach(k => snapshot[k] = localStorage.getItem(k));
        let updateCommitted = false;

        try {
            const existingSale = await Database.sales.getById(saleId);
            if (!existingSale) throw new Error('Vente introuvable');
            if (existingSale.status === 'cancelled') throw new Error('Impossible de modifier une vente annulée');

            const allSaleItems = await Database.saleItems.getAll();
            const oldItems = allSaleItems.filter(item => String(SalesModule._extractSaleId(item.saleId)) === String(saleId));
            const oldQtyByProduct = new Map();
            for (const item of oldItems) {
                const pid = String(item.productId);
                oldQtyByProduct.set(pid, (oldQtyByProduct.get(pid) || 0) + Number(item.quantity || 0));
            }

            const newQtyByProduct = new Map();
            for (const item of SalesModule.currentCart) {
                const q = Number(item.quantity);
                const price = Number(item.prix_vente);
                if (!item.id || !Number.isInteger(q) || q <= 0 || !Number.isFinite(price) || price < 0) {
                    throw new Error('Produit, quantité ou prix invalide.');
                }
                const pid = String(item.id);
                newQtyByProduct.set(pid, (newQtyByProduct.get(pid) || 0) + q);
            }

            const allProductIds = new Set([...oldQtyByProduct.keys(), ...newQtyByProduct.keys()]);
            const products = await Database.products.getAll();
            const stocks = await Database.stock.getAll();
            const now = new Date().toISOString();

            for (const pid of allProductIds) {
                const delta = (newQtyByProduct.get(pid) || 0) - (oldQtyByProduct.get(pid) || 0);
                if (delta === 0) continue;

                const product = products.find(p => String(p.id) === pid);
                if (!product) throw new Error(`Produit introuvable (ID ${pid}).`);
                const productStocks = stocks
                    .filter(x => String(x.produit_id ?? x.productId) === pid)
                    .sort((a, b) => String(a.expiryDate || a.date_dexpiration || '9999-12-31').localeCompare(String(b.expiryDate || b.date_dexpiration || '9999-12-31')));

                const batchTotal = productStocks.reduce((sum, x) => sum + Number(x.qte != null ? x.qte : x.quantity || 0), 0);
                const available = product.quantite != null && productStocks.length
                    ? Math.min(Number(product.quantite), batchTotal)
                    : (product.quantite != null ? Number(product.quantite) : batchTotal);

                if (delta > 0) {
                    if (!Number.isFinite(available) || available < delta) {
                        throw new Error(`Stock insuffisant pour ${product.nom || product.name || pid}. Disponible : ${Math.max(0, available)}.`);
                    }
                    await Database.products.update(product.id, { quantite: Number(product.quantite != null ? product.quantite : batchTotal) - delta });
                    let remaining = delta;
                    for (const row of productStocks) {
                        const rowQty = Number(row.qte != null ? row.qte : row.quantity || 0);
                        const take = Math.min(remaining, rowQty);
                        if (take > 0) {
                            const stockUpdate = {};
                            if (row.qte != null) stockUpdate.qte = rowQty - take;
                            if (row.quantity != null) stockUpdate.quantity = rowQty - take;
                            await Database.stock.update(row.id, stockUpdate);
                            remaining -= take;
                        }
                        if (remaining <= 0) break;
                    }
                    await Database.mouvements.add({
                        designation: product.nom || product.name || '',
                        qte: delta,
                        pu: Number(product.prix_achat || 0),
                        pv: Number(product.prix_vente || 0),
                        typ: 'sortie',
                        produit_id: product.id,
                        date: now,
                        reason: 'Modification vente',
                        saleId,
                        saleNumber: existingSale.saleNumber
                    });
                } else {
                    const restore = Math.abs(delta);
                    const currentQty = product.quantite != null ? Number(product.quantite) : batchTotal;
                    await Database.products.update(product.id, { quantite: currentQty + restore });
                    if (productStocks.length) {
                        const row = productStocks[0];
                        const rowQty = Number(row.qte != null ? row.qte : row.quantity || 0);
                        const stockUpdate = {};
                        if (row.qte != null) stockUpdate.qte = rowQty + restore;
                        if (row.quantity != null) stockUpdate.quantity = rowQty + restore;
                        await Database.stock.update(row.id, stockUpdate);
                    }
                    await Database.mouvements.add({
                        designation: product.nom || product.name || '',
                        qte: restore,
                        typ: 'entree',
                        produit_id: product.id,
                        date: now,
                        reason: 'Modification vente',
                        saleId,
                        saleNumber: existingSale.saleNumber
                    });
                }
            }

            const newTotal = SalesModule.getCartTotal();
            const paidAmount = Number(existingSale.paidAmount || 0);
            const balanceDue = Math.max(0, newTotal - paidAmount);
            const editDateInput = document.getElementById('editSaleDate');
            const newDate = editDateInput && editDateInput.value ? new Date(editDateInput.value).toISOString() : undefined;

            // 1. Mettre à jour la vente
            const updateData = {
                clientId: SalesModule.currentClient?.id || null,
                clientName: SalesModule.currentClient?.name || null,
                total: newTotal,
                balanceDue,
                isCreditSale: balanceDue > 0,
                paymentStatus: balanceDue <= 0.000001 ? 'paid' : (paidAmount > 0 ? 'partial' : 'unpaid'),
                itemCount: SalesModule.currentCart.length,
                totalQuantity: SalesModule.currentCart.reduce((s, i) => s + Number(i.quantity || 0), 0),
                modifiedAt: now
            };
            if (newDate) updateData.date = newDate;

            await Database.sales.update(saleId, updateData);

            // 2. Supprimer les anciens articles de cette vente
            const remainingItems = allSaleItems.filter(item => {
                const sid = SalesModule._extractSaleId(item.saleId);
                return String(sid) !== String(saleId);
            });
            Database._save('upharma_saleItems', remainingItems);

            // 3. Ajouter les nouveaux articles
            for (const item of SalesModule.currentCart) {
                const q = Number(item.quantity);
                const price = Number(item.prix_vente);
                const cost = Number(item.prix_achat || 0);
                await Database.saleItems.add({
                    saleId: saleId,
                    productId: item.id,
                    productName: item.nom,
                    quantity: q,
                    price,
                    costPrice: cost,
                    totalCost: cost * q,
                    estimatedProfit: (price - cost) * q,
                    total: price * q
                });
            }

            updateCommitted = true;
            SalesModule._editingSaleId = null;
            Utils.showToast('Vente modifiée avec succès!', 'success');

            const modalContainer = document.getElementById('modalContainer');
            if (modalContainer) modalContainer.innerHTML = '';

            if (confirm('Voulez-vous regénérer la facture ?')) {
                await SalesModule.printTicket(saleId);
            }

            const pageContent = document.getElementById('pageContent');
            if (pageContent) SalesModule.render(pageContent);
        } catch (error) {
            if (!updateCommitted) {
                for (const key of keys) {
                    try {
                        if (snapshot[key] === null) localStorage.removeItem(key);
                        else localStorage.setItem(key, snapshot[key]);
                    } catch (e) { console.error('Rollback modification vente', e); }
                }
            }
            console.error('Erreur lors de la modification:', error);
            Utils.showToast('Erreur: ' + error.message, 'error');
        }
    },
    
    // ═══════════════════════════════════════════════════════════════
    // BROUILLONS (Drafts)
    // ═══════════════════════════════════════════════════════════════
    
    saveDraft: () => {
        if (SalesModule.currentCart.length === 0) {
            Utils.showToast('Le panier est vide, rien à sauvegarder', 'error');
            return;
        }
        
        const draft = {
            type: 'vente',
            cart: [...SalesModule.currentCart],
            client: SalesModule.currentClient ? { ...SalesModule.currentClient } : null,
            total: SalesModule.getCartTotal(),
            itemCount: SalesModule.currentCart.length
        };
        
        Drafts.add(draft);
        Utils.showToast('Brouillon sauvegardé avec succès!', 'success');
        
        // Fermer le modal POS
        const modalContainer = document.getElementById('modalContainer');
        if (modalContainer) modalContainer.innerHTML = '';
        
        // Rafraîchir la page pour mettre à jour le badge
        const pageContent = document.getElementById('pageContent');
        if (pageContent) SalesModule.render(pageContent);
    },
    
    showDraftsModal: () => {
        const drafts = Drafts.load();
        
        const draftsListHtml = drafts.length === 0 
            ? '<div style="text-align: center; padding: 40px; color: var(--gray-500);"><i class="fas fa-file-alt" style="font-size: 32px; margin-bottom: 12px; display: block;"></i>Aucun brouillon sauvegardé</div>'
            : drafts.sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0)).map(draft => {
                const date = new Date(draft.updatedAt || draft.createdAt || Date.now());
                const dateStr = date.toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
                const clientName = SalesModule._escapeHtml(draft.client ? draft.client.name : 'Sans client');
                const itemCount = draft.itemCount || (draft.cart ? draft.cart.length : 0);
                const total = draft.total || 0;
                
                // Aperçu des premiers produits
                const preview = draft.cart ? draft.cart.slice(0, 3).map(i => SalesModule._escapeHtml(i.nom || 'Produit')).join(', ') : '';
                const moreItems = draft.cart && draft.cart.length > 3 ? ` +${draft.cart.length - 3}` : '';
                
                return `
                    <div style="border: 1px solid var(--gray-200); border-radius: 12px; padding: 16px; margin-bottom: 12px; background: var(--gray-50); transition: all 0.2s;"
                         onmouseover="this.style.borderColor='var(--primary-500)'; this.style.boxShadow='0 2px 8px rgba(0,0,0,0.08)';"
                         onmouseout="this.style.borderColor='var(--gray-200)'; this.style.boxShadow='none';">
                        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
                            <div>
                                <div style="font-weight: 600; color: var(--gray-800); font-size: 14px;"><i class="fas fa-user" style="color: var(--primary-500); margin-right: 6px;"></i>${clientName}</div>
                                <div style="font-size: 11px; color: var(--gray-400); margin-top: 4px;"><i class="fas fa-clock" style="margin-right: 4px;"></i>${dateStr}</div>
                            </div>
                            <div style="text-align: right;">
                                <div style="font-weight: 700; color: var(--primary-500); font-size: 15px;">${Utils.formatMoney(total)}</div>
                                <div style="font-size: 11px; color: var(--gray-500);">${itemCount} article(s)</div>
                            </div>
                        </div>
                        <div style="font-size: 12px; color: var(--gray-500); margin-bottom: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                            ${preview}${moreItems}
                        </div>
                        <div style="display: flex; gap: 8px; justify-content: flex-end;">
                            <button class="delete-draft btn-secondary" data-id="${draft.id}" style="padding: 6px 14px; color: #ef4444; font-size: 12px;">
                                <i class="fas fa-trash"></i> Supprimer
                            </button>
                            <button class="load-draft btn-primary" data-id="${draft.id}" style="padding: 6px 14px; font-size: 12px;">
                                <i class="fas fa-shopping-cart"></i> Reprendre
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
        
        const modalHtml = `
            <div class="modal-overlay" style="z-index: 1000;">
                <div class="modal-content" style="max-width: 600px;">
                    <div class="modal-header">
                        <h3><i class="fas fa-file-alt"></i> Brouillons (${drafts.length})</h3>
                        <button class="close-modal" id="closeDraftsBtn">&times;</button>
                    </div>
                    <div class="modal-body" style="max-height: 500px; overflow-y: auto;">
                        ${draftsListHtml}
                    </div>
                    ${drafts.length > 0 ? `
                    <div class="modal-footer">
                        <button id="clearAllDraftsBtn" class="btn-secondary" style="color: #ef4444;"><i class="fas fa-trash-alt"></i> Tout supprimer</button>
                    </div>` : ''}
                </div>
            </div>
        `;
        
        const modalContainer = document.getElementById('modalContainer');
        modalContainer.innerHTML = modalHtml;
        
        // Fermer
        document.getElementById('closeDraftsBtn')?.addEventListener('click', () => {
            modalContainer.innerHTML = '';
        });
        
        // Supprimer tout
        document.getElementById('clearAllDraftsBtn')?.addEventListener('click', () => {
            if (confirm('Supprimer tous les brouillons ?')) {
                Drafts.clear();
                Utils.showToast('Tous les brouillons ont été supprimés', 'success');
                modalContainer.innerHTML = '';
                const pageContent = document.getElementById('pageContent');
                if (pageContent) SalesModule.render(pageContent);
            }
        });
        
        // Supprimer un brouillon
        document.querySelectorAll('.delete-draft').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.dataset.id;
                Drafts.delete(id);
                Utils.showToast('Brouillon supprimé', 'success');
                // Rafraîchir le modal
                SalesModule.showDraftsModal();
            });
        });
        
        // Charger un brouillon
        document.querySelectorAll('.load-draft').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.dataset.id;
                await SalesModule.loadDraft(id);
            });
        });
    },
    
    loadDraft: async (draftId) => {
        const draft = Drafts.getById(draftId);
        if (!draft) {
            Utils.showToast('Brouillon non trouvé', 'error');
            return;
        }
        
        // Fermer le modal brouillons
        const modalContainer = document.getElementById('modalContainer');
        if (modalContainer) modalContainer.innerHTML = '';
        
        // Restaurer le panier et le client
        SalesModule.currentCart = draft.cart || [];
        SalesModule.currentClient = draft.client || null;
        
        // Ouvrir le POS modal avec les données restaurées
        const products = await SalesModule.ensureUniqueProductIds();
        const clients = await Database.clients.getAll();
        
        const modalHtml = `
            <div class="modal-overlay" style="z-index: 1000;">
                <div class="modal-content" style="max-width: 1200px; width: 95%;">
                    <div class="modal-header">
                        <h3><i class="fas fa-shopping-cart"></i> Reprendre la vente</h3>
                        <button class="close-modal" id="closeModalBtn">&times;</button>
                    </div>
                    <div class="modal-body" style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px;">
                        <div>
                            <h4 style="margin-bottom: 16px; color: var(--gray-800);">📦 Produits</h4>
                            <input type="text" id="posSearchProduct" placeholder="🔍 Rechercher un produit..." style="width: 100%; padding: 10px; border: 1px solid var(--gray-200); border-radius: 8px; margin-bottom: 16px; background: var(--gray-100); color: var(--gray-800);">
                            <div id="posProductsList" style="max-height: 400px; overflow-y: auto;">
                                ${SalesModule.renderProductsList(products)}
                            </div>
                        </div>
                        <div>
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                                <h4 style="color: var(--gray-800);">🛒 Panier</h4>
                                <button id="selectClientBtn" class="btn-secondary" style="padding: 6px 12px;">
                                    <i class="fas fa-user"></i> ${SalesModule.currentClient ? SalesModule.currentClient.name : 'Sélectionner client'}
                                </button>
                            </div>
                            <div id="posCart" style="max-height: 300px; overflow-y: auto; border: 1px solid var(--gray-200); border-radius: 12px; padding: 16px; background: var(--gray-50);">
                                ${SalesModule.renderCart()}
                            </div>
                            <div style="margin-top: 20px; padding: 16px; background: var(--gray-100); border-radius: 12px;">
                                <div style="display: flex; justify-content: space-between; margin-bottom: 8px; color: var(--gray-800);">
                                    <strong>Sous-total:</strong>
                                    <span id="subtotalDisplay">${Utils.formatMoney(SalesModule.getCartTotal())}</span>
                                </div>
                                <div style="display: flex; justify-content: space-between; margin-bottom: 16px; color: var(--gray-800);">
                                    <strong>Total TTC:</strong>
                                    <strong id="totalDisplay" style="font-size: 20px; color: var(--primary-500);">${Utils.formatMoney(SalesModule.getCartTotal())}</strong>
                                </div>
                                <div style="display: flex; gap: 10px;">
                                    <button id="saveDraftBtn" class="btn-secondary" style="flex: 1; padding: 14px;">
                                        <i class="fas fa-save"></i> Brouillon
                                    </button>
                                    <button id="validateSaleBtn" class="btn-primary" style="flex: 2; padding: 14px;">
                                        <i class="fas fa-check-circle"></i> Valider la vente
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        modalContainer.innerHTML = modalHtml;
        SalesModule._cachedProducts = products;
        SalesModule._loadedDraftId = draftId;
        
        document.getElementById('closeModalBtn')?.addEventListener('click', () => {
            modalContainer.innerHTML = '';
        });
        
        document.getElementById('selectClientBtn')?.addEventListener('click', () => {
            SalesModule.showClientSelector(clients);
        });
        
        SalesModule.attachProductEvents(products);
        
        document.getElementById('posSearchProduct')?.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            const filteredProducts = products.filter(p => {
                const nom = (p.nom || '').toLowerCase();
                const marque = (p.marque || '').toLowerCase();
                return nom.includes(term) || marque.includes(term);
            });
            const posProductsList = document.getElementById('posProductsList');
            if (posProductsList) {
                posProductsList.innerHTML = SalesModule.renderProductsList(filteredProducts);
            }
        });
        
        document.getElementById('validateSaleBtn')?.addEventListener('click', async () => {
            const saved = await SalesModule.validateSale();
            // Ne supprimer le brouillon qu'après l'enregistrement effectif de la vente.
            if (saved === true && SalesModule._loadedDraftId) {
                Drafts.delete(SalesModule._loadedDraftId);
                SalesModule._loadedDraftId = null;
                const pageContent = document.getElementById('pageContent');
                if (pageContent) await SalesModule.render(pageContent);
            }
        });
        
        document.getElementById('saveDraftBtn')?.addEventListener('click', () => {
            // Mettre à jour le brouillon existant
            if (SalesModule._loadedDraftId) {
                Drafts.update(SalesModule._loadedDraftId, {
                    cart: [...SalesModule.currentCart],
                    client: SalesModule.currentClient ? { ...SalesModule.currentClient } : null,
                    total: SalesModule.getCartTotal(),
                    itemCount: SalesModule.currentCart.length
                });
                Utils.showToast('Brouillon mis à jour!', 'success');
            } else {
                SalesModule.saveDraft();
            }
            modalContainer.innerHTML = '';
            const pageContent = document.getElementById('pageContent');
            if (pageContent) SalesModule.render(pageContent);
        });
        
        SalesModule.attachCartEvents();
        
        Utils.showToast('Brouillon chargé', 'success');
    }
};

window.SalesModule = SalesModule;

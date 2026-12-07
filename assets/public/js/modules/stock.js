// ==========================================
// MODULE STOCK
// ==========================================

const StockModule = {
    _productId: batch => batch.productId != null ? batch.productId : batch.produit_id,
    _qty: batch => Number(batch.quantity != null ? batch.quantity : batch.qte || 0),
    _productName: product => product ? (product.nom || product.name || 'Produit') : 'Produit',
    _salePrice: product => Number(product && (product.prix_vente != null ? product.prix_vente : product.price) || 0),
    render: async (container) => {
        const batches = await Database.stock.getAll();
        const products = await Database.products.getAll();
        
        // Calculer les statistiques
        let totalCost = 0;
        let totalValue = 0;
        
        batches.forEach(batch => {
            const product = products.find(p => String(p.id) === String(StockModule._productId(batch)));
            if (product) {
                totalCost += (batch.costPrice || batch.pu || 0) * StockModule._qty(batch);
                totalValue += StockModule._salePrice(product) * StockModule._qty(batch);
            }
        });
        
        const profit = totalValue - totalCost;
        
        // Compter par statut
        const today = new Date();
        const expiringSoon = batches.filter(b => {
            if (!b.expiryDate) return false;
            const expiry = new Date(b.expiryDate);
            const daysDiff = (expiry - today) / (1000 * 60 * 60 * 24);
            return daysDiff <= 30 && daysDiff > 0;
        });
        const expired = batches.filter(b => {
            if (!b.expiryDate) return false;
            return new Date(b.expiryDate) < today;
        });
        const lowStock = batches.filter(b => StockModule._qty(b) <= 10 && StockModule._qty(b) > 0);
        const outOfStock = batches.filter(b => StockModule._qty(b) === 0);
        
        const html = `
            <div class="stock-container">
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-header">
                            <span>Coût total achat</span>
                            <i class="fas fa-chart-line"></i>
                        </div>
                        <div class="stat-value">${Utils.formatMoney(totalCost)}</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-header">
                            <span>Valeur totale</span>
                            <i class="fas fa-chart-line"></i>
                        </div>
                        <div class="stat-value">${Utils.formatMoney(totalValue)}</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-header">
                            <span>Bénéfice potentiel</span>
                            <i class="fas fa-chart-line"></i>
                        </div>
                        <div class="stat-value" style="color: #10b981;">${Utils.formatMoney(profit)}</div>
                    </div>
                </div>
                
                <div style="display: flex; gap: 12px; margin-bottom: 24px; flex-wrap: wrap;">
                    <button id="filterAll" class="btn-secondary active-filter">Tous (${batches.length})</button>
                    <button id="filterExpiring" class="btn-secondary">⚠️ Expire bientôt (${expiringSoon.length})</button>
                    <button id="filterExpired" class="btn-secondary">❌ Expirés (${expired.length})</button>
                    <button id="filterLowStock" class="btn-secondary">📦 Stock faible (${lowStock.length})</button>
                    <button id="filterOutStock" class="btn-secondary">⚡ Épuisés (${outOfStock.length})</button>
                </div>
                
                <div style="margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
                    <div class="search-bar" style="margin: 0; flex: 1;">
                        <input type="text" id="searchStock" placeholder="🔍 Rechercher par produit, SKU ou lot...">
                    </div>
                    <button id="addStockBtn" class="btn-primary">
                        <i class="fas fa-plus"></i> Ajouter un lot
                    </button>
                </div>
                
                <div class="table-container">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Produit</th>
                                <th>Lot</th>
                                <th>Quantité</th>
                                <th>Prix achat</th>
                                <th>Prix vente</th>
                                <th>Expiration</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="stockTableBody">
                            ${await StockModule.renderStockTable(batches, products)}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        
        container.innerHTML = html;
        
        // Événements
        document.getElementById('addStockBtn')?.addEventListener('click', () => StockModule.showAddStockModal());
        document.getElementById('searchStock')?.addEventListener('input', (e) => StockModule.searchStock(e.target.value));
        
        // Filtres
        document.getElementById('filterAll')?.addEventListener('click', () => StockModule.filterStock('all'));
        document.getElementById('filterExpiring')?.addEventListener('click', () => StockModule.filterStock('expiring'));
        document.getElementById('filterExpired')?.addEventListener('click', () => StockModule.filterStock('expired'));
        document.getElementById('filterLowStock')?.addEventListener('click', () => StockModule.filterStock('lowStock'));
        document.getElementById('filterOutStock')?.addEventListener('click', () => StockModule.filterStock('outStock'));
        
        // Événements pour les boutons d'édition et suppression de stock
        document.querySelectorAll('.edit-stock').forEach(btn => {
            btn.addEventListener('click', () => {
                const batchId = btn.dataset.id;
                StockModule.showAddStockModal(batchId);
            });
        });
        
        document.querySelectorAll('.delete-stock').forEach(btn => {
            btn.addEventListener('click', async () => {
                const batchId = btn.dataset.id;
                if (confirm('Êtes-vous sûr de vouloir supprimer ce lot ?')) {
                    try {
                        const batch=await Database.stock.getById(batchId);
                        const pid=StockModule._productId(batch), qty=StockModule._qty(batch);
                        const product=await Database.products.getById(pid);
                        if(product && Number(product.quantite||0)<qty) throw new Error('Quantité globale incohérente : suppression bloquée.');
                        await Database.stock.delete(batchId);
                        if(product) await Database.products.update(pid,{quantite:Number(product.quantite||0)-qty});
                        await Database.mouvements.add({designation:product?.nom||product?.name||'',qte:qty,typ:'sortie',produit_id:pid,date:new Date().toISOString(),reason:'Suppression lot'});
                        Utils.showToast('Lot supprimé et stock ajusté', 'success');
                    } catch(error) {
                        Utils.showToast('Suppression annulée : '+error.message,'error');
                    }
                    StockModule.render(document.getElementById('pageContent'));
                }
            });
        });
    },
    
    renderStockTable: async (batches, products) => {
        if (batches.length === 0) {
            return '<tr><td colspan="7" style="text-align: center;">Aucun stock. Cliquez sur "Ajouter un lot" pour commencer.</td></tr>';
        }
        
        const today = new Date();
        
        return batches.map(batch => {
            const product = products.find(p => String(p.id) === String(StockModule._productId(batch)));
            if (!product) return '';
            
            let expiryStatus = '';
            let expiryClass = '';
            if (batch.expiryDate) {
                const expiry = new Date(batch.expiryDate);
                const daysDiff = (expiry - today) / (1000 * 60 * 60 * 24);
                if (daysDiff < 0) {
                    expiryStatus = '❌ Expiré';
                    expiryClass = 'color: #ef4444;';
                } else if (daysDiff <= 30) {
                    expiryStatus = `⚠️ ${Math.round(daysDiff)} jours`;
                    expiryClass = 'color: #f59e0b;';
                } else {
                    expiryStatus = Utils.formatDate(batch.expiryDate, 'date');
                }
            } else {
                expiryStatus = 'N/A';
            }
            
            let stockStatus = '';
            let stockClass = '';
            if (StockModule._qty(batch) === 0) {
                stockStatus = 'Épuisé';
                stockClass = 'color: #ef4444;';
            } else if (StockModule._qty(batch) <= 10) {
                stockStatus = `Stock faible (${StockModule._qty(batch)})`;
                stockClass = 'color: #f59e0b;';
            } else {
                stockStatus = StockModule._qty(batch);
            }
            
            return `
                <tr>
                    <td><strong>${StockModule._productName(product)}</strong><br><small>SKU: ${product.sku || product.reference || '—'}</small></td>
                    <td>${batch.lotNumber || 'N/A'}</td>
                    <td style="${stockClass}"><strong>${stockStatus}</strong></td>
                    <td>${batch.costPrice ? Utils.formatMoney(batch.costPrice) : 'N/A'}</td>
                    <td>${Utils.formatMoney(StockModule._salePrice(product))}</td>
                    <td style="${expiryClass}">${expiryStatus}</td>
                    <td>
                        <button class="edit-stock btn-secondary" data-id="${batch.id}" style="padding: 4px 12px; margin-right: 8px;">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="delete-stock btn-danger" data-id="${batch.id}" style="padding: 4px 12px;">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    },
    
    filterStock: async (filter) => {
        const allBatches = await Database.stock.getAll();
        const products = await Database.products.getAll();
        const today = new Date();
        
        let filtered = [];
        switch (filter) {
            case 'expiring':
                filtered = allBatches.filter(b => {
                    if (!b.expiryDate) return false;
                    const expiry = new Date(b.expiryDate);
                    const daysDiff = (expiry - today) / (1000 * 60 * 60 * 24);
                    return daysDiff <= 30 && daysDiff > 0;
                });
                break;
            case 'expired':
                filtered = allBatches.filter(b => {
                    if (!b.expiryDate) return false;
                    return new Date(b.expiryDate) < today;
                });
                break;
            case 'lowStock':
                filtered = allBatches.filter(b => StockModule._qty(b) <= 10 && StockModule._qty(b) > 0);
                break;
            case 'outStock':
                filtered = allBatches.filter(b => StockModule._qty(b) === 0);
                break;
            default:
                filtered = allBatches;
        }
        
        document.getElementById('stockTableBody').innerHTML = await StockModule.renderStockTable(filtered, products);
        
        // Mettre à jour les boutons actifs
        document.querySelectorAll('[id^="filter"]').forEach(btn => {
            btn.classList.remove('active-filter');
        });
        document.getElementById(`filter${filter.charAt(0).toUpperCase() + filter.slice(1)}`)?.classList.add('active-filter');
    },
    
    searchStock: async (term) => {
        if (!term.trim()) {
            const batches = await Database.stock.getAll();
            const products = await Database.products.getAll();
            document.getElementById('stockTableBody').innerHTML = await StockModule.renderStockTable(batches, products);
            return;
        }
        
        const allBatches = await Database.stock.getAll();
        const products = await Database.products.getAll();
        const filtered = allBatches.filter(batch => {
            const product = products.find(p => String(p.id) === String(StockModule._productId(batch)));
            return product && (
                String(product.nom || product.name || '').toLowerCase().includes(term.toLowerCase()) ||
                String(product.sku || product.reference || '').toLowerCase().includes(term.toLowerCase()) ||
                (batch.lotNumber && batch.lotNumber.toLowerCase().includes(term.toLowerCase()))
            );
        });
        document.getElementById('stockTableBody').innerHTML = await StockModule.renderStockTable(filtered, products);
    },
    
    showAddStockModal: async (batchId = null) => {
        const products = await Database.products.getAll();
        let batch = null;
        if (batchId) {
            batch = await Database.stock.getById(batchId);
        }
        
        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>${batch ? 'Modifier' : 'Ajouter'} un lot de stock</h3>
                        <button class="close-modal">&times;</button>
                    </div>
                    <div class="modal-body">
                        <form id="stockForm">
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label>Produit *</label>
                                <select id="stockProductId" ${batch ? "disabled" : ""} required style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 8px;">
                                    <option value="">Sélectionner un produit</option>
                                    ${products.map(p => `<option value="${p.id}" ${batch && String(StockModule._productId(batch)) === String(p.id) ? 'selected' : ''}>${p.nom || p.name || 'Produit'} (${p.sku || p.reference || '—'})</option>`).join('')}
                                </select>
                            </div>
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label>Numéro de lot</label>
                                <input type="text" id="stockLotNumber" value="${batch ? batch.lotNumber || '' : ''}" placeholder="Ex: LOT2024001" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 8px;">
                            </div>
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label>Quantité *</label>
                                <input type="number" id="stockQuantity" value="${batch ? StockModule._qty(batch) : ''}" required style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 8px;">
                            </div>
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label>Coût d'achat unitaire *</label>
                                <input type="number" id="stockCostPrice" value="${batch ? (batch.costPrice ?? batch.pu ?? '') : ''}" required style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 8px;">
                            </div>
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label>Date d'expiration</label>
                                <input type="date" id="stockExpiryDate" value="${batch && batch.expiryDate ? batch.expiryDate.split('T')[0] : ''}" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 8px;">
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button class="btn-secondary close-modal">Annuler</button>
                        <button class="btn-primary" id="saveStockBtn">${batch ? 'Modifier' : 'Ajouter'}</button>
                    </div>
                </div>
            </div>
        `;
        
        const modalContainer = document.getElementById('modalContainer');
        modalContainer.innerHTML = modalHtml;
        
        document.querySelectorAll('.close-modal').forEach(btn => {
            btn.addEventListener('click', () => {
                modalContainer.innerHTML = '';
            });
        });
        
        document.getElementById('saveStockBtn').addEventListener('click', async () => {
            const productId = document.getElementById('stockProductId').value;
            const lotNumber = document.getElementById('stockLotNumber').value || `LOT${Date.now()}`;
            const quantity = Number(document.getElementById('stockQuantity').value);
            const costPrice = Number(document.getElementById('stockCostPrice').value);
            const expiryDate = document.getElementById('stockExpiryDate').value;
            if (!productId || !Number.isInteger(quantity) || quantity <= 0 || !Number.isFinite(costPrice) || costPrice < 0) {
                Utils.showToast('Veuillez vérifier le produit, la quantité et le prix d’achat.', 'error');
                return;
            }
            try {
                const product=await Database.products.getById(productId);
                if(!product) throw new Error('Produit introuvable.');
                const oldQty=batch?StockModule._qty(batch):0;
                const delta=batch?quantity-oldQty:quantity;
                const currentQty=Number(product.quantite||0);
                if(currentQty+delta<0) throw new Error('Cette modification rendrait le stock négatif.');
                const stockData={
                    productId,produit_id:productId,lotNumber,quantity,qte:quantity,
                    costPrice,expiryDate:expiryDate||null,
                    entryDate:batch?.entryDate||new Date().toISOString().slice(0,10)
                };
                if(batch) await Database.stock.update(batch.id,stockData);
                else await Database.stock.add(stockData);
                await Database.products.update(productId,{
                    quantite:currentQty+delta,prix_achat:costPrice,
                    prix_vente:product.prix_vente||product.price||0,
                    date_derniere_entree:delta>0?new Date().toISOString().slice(0,10):product.date_derniere_entree,
                    date_dexpiration:expiryDate||product.date_dexpiration||''
                });
                if(delta!==0) await Database.mouvements.add({
                    designation:product.nom||product.name||'',qte:Math.abs(delta),
                    pu:costPrice,pv:product.prix_vente||product.price||0,
                    typ:delta>0?'entree':'sortie',produit_id:productId,
                    date:new Date().toISOString(),lotNumber,expiryDate:expiryDate||null,
                    reason:batch?'Ajustement lot':'Entrée de stock'
                });
            } catch(error) {
                console.error('Stock update:',error);
                Utils.showToast('Opération stock annulée : '+error.message,'error');
                return;
            }
            modalContainer.innerHTML = '';
            StockModule.render(document.getElementById('pageContent'));
        });
    }
};

window.StockModule = StockModule;
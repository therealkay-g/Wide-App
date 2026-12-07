// ==========================================
// MODULE RAPPORTS
// ==========================================

const ReportsModule = {
    _saleValue: (sale, amount) => Utils.convertCurrency(amount, sale.currency || 'CDF', window.appSettings?.mainCurrency || 'CDF', sale.exchangeRate),
    currentReport: 'sales',
    
    render: async (container) => {
        const html = `
            <div class="reports-container">
                <div class="reports-sidebar" style="background: white; border-radius: 20px; padding: 24px; margin-bottom: 24px;">
                    <h3 style="margin-bottom: 20px;">SÉLECTIONNER UN RAPPORT</h3>
                    
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; margin-bottom: 24px;">
                        <button class="report-btn btn-secondary" data-report="sales">
                            <i class="fas fa-shopping-cart"></i> Ventes
                        </button>
                        <button class="report-btn btn-secondary" data-report="products">
                            <i class="fas fa-capsules"></i> Produits
                        </button>
                        <button class="report-btn btn-secondary" data-report="stock">
                            <i class="fas fa-boxes"></i> Stock
                        </button>
                        <button class="report-btn btn-secondary" data-report="clients">
                            <i class="fas fa-users"></i> Clients
                        </button>
                        <button class="report-btn btn-secondary" data-report="debts">
                            <i class="fas fa-hand-holding-dollar"></i> Dettes clients
                        </button>
                    </div>
                    
                    <h4 style="margin-bottom: 12px;">STATISTIQUES</h4>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px;">
                        <button class="report-btn btn-secondary" data-report="lowStock">
                            <i class="fas fa-exclamation-triangle"></i> Stock faible
                        </button>
                        <button class="report-btn btn-secondary" data-report="expired">
                            <i class="fas fa-skull-crosswalk"></i> Produits expirés
                        </button>
                        <button class="report-btn btn-secondary" data-report="expiring">
                            <i class="fas fa-hourglass-half"></i> Expiration proche
                        </button>
                    </div>
                </div>
                
                <div id="reportContent" class="report-content" style="background: white; border-radius: 20px; padding: 24px;">
                    ${await ReportsModule.loadReport('sales')}
                </div>
            </div>
        `;
        
        container.innerHTML = html;
        
        const reportContent = document.getElementById('reportContent');
        reportContent?.addEventListener('click', async (event) => {
            const payButton = event.target.closest('[data-record-payment]');
            if (!payButton) return;
            const saleId = payButton.getAttribute('data-record-payment');
            const sale = await Database.sales.getById(Number(saleId)) || await Database.sales.getById(saleId);
            if (!sale) { Utils.showToast('Vente introuvable', 'error'); return; }
            await CreditsModule.showDetail(sale.id);
        });

        document.querySelectorAll('.report-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const report = btn.dataset.report;
                ReportsModule.currentReport = report;
                
                // Mettre à jour l'état des boutons
                document.querySelectorAll('.report-btn').forEach(b => {
                    b.classList.remove('active');
                });
                btn.classList.add('active');
                
                const content = await ReportsModule.loadReport(report);
                document.getElementById('reportContent').innerHTML = content;
            });
        });
    },
    
    loadReport: async (type) => {
        switch (type) {
            case 'sales':
                return await ReportsModule.salesReport();
            case 'products':
                return await ReportsModule.productsReport();
            case 'stock':
                return await ReportsModule.stockReport();
            case 'clients':
                return await ReportsModule.clientsReport();
            case 'debts':
                return await ReportsModule.debtsReport();
            case 'lowStock':
                return await ReportsModule.lowStockReport();
            case 'expired':
                return await ReportsModule.expiredReport();
            case 'expiring':
                return await ReportsModule.expiringReport();
            default:
                return await ReportsModule.salesReport();
        }
    },
    
    salesReport: async () => {
        const sales = await Database.sales.getAll();
        const clients = await Database.clients.getAll();
        const saleItems = await Database.saleItems.getAll();
        
        const activeSales = sales.filter(s => s.status !== 'cancelled');
        const totalSales = activeSales.length;
        const totalRevenue = activeSales.reduce((sum, s) => sum + ReportsModule._saleValue(s,s.total||0), 0);
        const avgCart = totalSales > 0 ? totalRevenue / totalSales : 0;
        const activeSaleIds = new Set(activeSales.map(s=>String(s.id)));
        const saleById=new Map(activeSales.map(s=>[String(s.id),s]));
        const estimatedProfit = saleItems.filter(item=>activeSaleIds.has(String(item.saleId && item.saleId.id ? item.saleId.id : item.saleId))).reduce((sum, item) => {
            const sale=saleById.get(String(item.saleId && item.saleId.id ? item.saleId.id : item.saleId));
            const profit=Number(item.estimatedProfit != null ? item.estimatedProfit : ((Number(item.price || 0) - Number(item.costPrice || 0)) * Number(item.quantity || 1)));
            return sum + (sale ? ReportsModule._saleValue(sale,profit) : profit);
        }, 0);
        const refundsTotal = sales.reduce((sum,s)=>sum+ReportsModule._saleValue(s,s.refundedAmount||0),0);
        const outstanding = activeSales.reduce((sum, sale) => sum + ReportsModule._saleValue(sale,sale.balanceDue != null ? sale.balanceDue : Math.max(0, Number(sale.total || 0) - Number(sale.paidAmount != null ? sale.paidAmount : (sale.balanceDue != null ? Math.max(0,Number(sale.total||0)-Number(sale.balanceDue||0)) : sale.total || 0)))), 0);
        const collected = activeSales.reduce((sum, sale) => sum + ReportsModule._saleValue(sale,Math.max(0,Number(sale.paidAmount != null ? sale.paidAmount : (sale.balanceDue != null ? Math.max(0,Number(sale.total||0)-Number(sale.balanceDue||0)) : sale.total || 0))-Number(sale.refundedAmount||0))), 0);
        const unpaidCount = activeSales.filter(s => Number(s.balanceDue != null ? s.balanceDue : Math.max(0, Number(s.total||0)-Number(s.paidAmount||0))) > 0).length;
        
        const today = new Date().toDateString();
        const todaySales = activeSales.filter(s => new Date(s.date).toDateString() === today);
        
        const html = `
            <div>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                    <h2>Rapport des ventes</h2>
                    <div style="display: flex; gap: 12px;">
                        <button id="exportSalesBtn" class="btn-secondary">
                            <i class="fas fa-file-csv"></i> CSV
                        </button>
                        <button id="exportSalesPDFBtn" class="btn-primary">
                            <i class="fas fa-file-pdf"></i> PDF
                        </button>
                    </div>
                </div>
                <p style="color: #666; margin-bottom: 24px;">Généré le ${new Date().toLocaleString('fr-FR')}</p>
                <div class="report-financial-summary"><p><strong>Chiffre d'affaires :</strong> ${Utils.formatMoney(totalRevenue)}</p><p><strong>Encaissements cumulés :</strong> ${Utils.formatMoney(collected)}</p><p><strong>Créances restantes :</strong> ${Utils.formatMoney(outstanding)} (${unpaidCount} ventes)</p><p><strong>Remboursements :</strong> ${Utils.formatMoney(refundsTotal)}</p></div>
                
                <div class="stats-grid" style="margin-bottom: 32px;">
                    <div class="stat-card">
                        <div class="stat-value">${totalSales}</div>
                        <div>Total ventes</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${Utils.formatMoney(totalRevenue)}</div>
                        <div>Revenu total</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${Utils.formatMoney(avgCart)}</div>
                        <div>Panier moyen</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value" style="color:#059669">${Utils.formatMoney(estimatedProfit)}</div>
                        <div>Bénéfice brut estimé</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${Utils.formatMoney(collected)}</div>
                        <div>Montants encaissés</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value" style="color:#dc2626">${Utils.formatMoney(outstanding)}</div>
                        <div>Reste à recevoir</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${todaySales.length}</div>
                        <div>Ventes aujourd'hui</div>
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
                            </tr>
                        </thead>
                        <tbody>
                            ${activeSales.slice().sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 100).map(sale => {
                                const client = clients.find(c => c.id === sale.clientId);
                                const itemsCount = saleItems.filter(i => i.saleId === sale.id).length;
                                return `
                                    <tr>
                                        <td>${sale.saleNumber}</td>
                                        <td>${client ? client.name : 'Vente au comptoir'}</td>
                                        <td>${Utils.formatDate(sale.date)}</td>
                                        <td>${itemsCount}</td>
                                        <td>${Utils.formatMoney(ReportsModule._saleValue(sale,sale.total||0))}</td>
                                    </tr>
                                `;
                            }).join('')}
                            ${activeSales.length === 0 ? '<tr><td colspan="5" style="text-align: center;">Aucune vente enregistrée</td></tr>' : ''}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        
        setTimeout(() => {
            document.getElementById('exportSalesBtn')?.addEventListener('click', async () => {
                const salesData = await Database.sales.getAll();
                const clientsData = await Database.clients.getAll();
                const exportData = salesData.filter(sale=>sale.status!=='cancelled').map(sale => ({
                    'Numéro vente': sale.saleNumber,
                    'Client': clientsData.find(c => c.id === sale.clientId)?.name || 'Vente au comptoir',
                    'Date': new Date(sale.date).toLocaleString('fr-FR'),
                    'Total': ReportsModule._saleValue(sale,sale.total||0),
                    'Montant payé': ReportsModule._saleValue(sale,sale.paidAmount != null ? sale.paidAmount : (sale.balanceDue != null ? Math.max(0,Number(sale.total||0)-Number(sale.balanceDue||0)) : sale.total||0)),
                    'Reste dû': ReportsModule._saleValue(sale,sale.balanceDue || 0),
                    'Statut': sale.status
                }));
                Utils.exportToCSV(exportData, 'rapport_ventes');
            });
            document.getElementById('exportSalesPDFBtn')?.addEventListener('click', () => {
                Utils.exportToPDF('reportContent', 'rapport_ventes_' + new Date().getTime());
            });
        }, 100);
        
        return html;
    },
    
    productsReport: async () => {
        const products = await Database.products.getAll();
        const categories = await Database.categories.getAll();
        
        const totalValue = products.reduce((sum, p) => sum + (parseFloat(p.prix_vente) || 0), 0);
        const totalStock = products.reduce((sum, p) => sum + (parseInt(p.quantite) || 0), 0);
        
        const html = `
            <div>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                    <h2>Rapport des produits</h2>
                    <div style="display: flex; gap: 12px;">
                        <button id="exportProductsBtn" class="btn-secondary">
                            <i class="fas fa-file-csv"></i> CSV
                        </button>
                        <button id="exportProductsPDFBtn" class="btn-primary">
                            <i class="fas fa-file-pdf"></i> PDF
                        </button>
                    </div>
                </div>
                <p style="color: #666; margin-bottom: 24px;">Généré le ${new Date().toLocaleString('fr-FR')}</p>
                
                
                <div class="stats-grid" style="margin-bottom: 32px;">
                    <div class="stat-card">
                        <div class="stat-value">${products.length}</div>
                        <div>Total produits</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${categories.length}</div>
                        <div>Catégories</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${Utils.formatMoney(totalValue / (products.length || 1))}</div>
                        <div>Prix moyen</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${totalStock}</div>
                        <div>Unités en stock</div>
                    </div>
                </div>
                
                <div class="table-container">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Nom</th>
                                <th>Marque</th>
                                <th>Catégorie</th>
                                <th>Prix</th>
                                <th>Unité</th>
                                <th>En stock</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${products.map(product => {
                                const category = categories.find(c => c.id === product.categoryId);
                                const totalQty = parseInt(product.quantite) || 0;
                                return `
                                    <tr>
                                        <td><strong>${product.nom || product.name || '-'}</strong></td>
                                        <td>${product.marque || '-'}</td>
                                        <td>${category ? category.name : '-'}</td>
                                        <td>${Utils.formatMoney(parseFloat(product.prix_vente) || 0)}</td>
                                        <td>${product.unit || 'pièce'}</td>
                                        <td>${totalQty}</td>
                                    </tr>
                                `;
                            }).join('')}
                            ${products.length === 0 ? '<tr><td colspan="6" style="text-align: center;">Aucun produit enregistré</td></tr>' : ''}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        
        setTimeout(() => {
            document.getElementById('exportProductsBtn')?.addEventListener('click', async () => {
                const productsData = await Database.products.getAll();
                const categoriesData = await Database.categories.getAll();
                const batchesData = await Database.stock.getAll();
                const exportData = productsData.map(p => {
                    const category = categoriesData.find(c => c.id === p.categoryId);
                    return {
                        'Nom': p.nom || p.name || '-',
                        'Marque': p.marque || '-',
                        'Catégorie': category?.name || '-',
                        'Prix (CDF)': p.prix_vente || 0,
                        'Unité': p.unit || 'pièce',
                        'Quantité en stock': p.quantite || 0
                    };
                });
                Utils.exportToCSV(exportData, 'rapport_produits');
            });
            document.getElementById('exportProductsPDFBtn')?.addEventListener('click', () => {
                Utils.exportToPDF('reportContent', 'rapport_produits_' + new Date().getTime());
            });
        }, 100);
        
        return html;
    },
    
    stockReport: async () => {
        const batches = await Database.stock.getAll();
        const products = await Database.products.getAll();
        
        const totalCost = batches.reduce((sum, b) => sum + (b.costPrice || 0) * b.quantity, 0);
        const totalValue = batches.reduce((sum, b) => {
            const product = products.find(p => p.id === b.productId);
            return sum + (product ? product.price * b.quantity : 0);
        }, 0);
        
        const html = `
            <div>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                    <h2>Rapport du stock</h2>
                    <div style="display: flex; gap: 12px;">
                        <button id="exportStockBtn" class="btn-secondary">
                            <i class="fas fa-file-csv"></i> CSV
                        </button>
                        <button id="exportStockPDFBtn" class="btn-primary">
                            <i class="fas fa-file-pdf"></i> PDF
                        </button>
                    </div>
                </div>
                <p style="color: #666; margin-bottom: 24px;">Généré le ${new Date().toLocaleString('fr-FR')}</p>
                
                
                <div class="stats-grid" style="margin-bottom: 32px;">
                    <div class="stat-card">
                        <div class="stat-value">${batches.length}</div>
                        <div>Lots en stock</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${Utils.formatMoney(totalCost)}</div>
                        <div>Coût total achat</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${Utils.formatMoney(totalValue)}</div>
                        <div>Valeur totale</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${Utils.formatMoney(totalValue - totalCost)}</div>
                        <div>Bénéfice potentiel</div>
                    </div>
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
                            </tr>
                        </thead>
                        <tbody>
                            ${products.map(product => {
                                const totalQty = parseInt(product.quantite) || 0;
                                return `
                                    <tr>
                                        <td>${product.nom || product.name || '-'}</td>
                                        <td>${product.marque || '-'}</td>
                                        <td>${totalQty}</td>
                                        <td>${product.prix_achat ? Utils.formatMoney(parseFloat(product.prix_achat)) : '-'}</td>
                                        <td>${Utils.formatMoney(parseFloat(product.prix_vente) || 0)}</td>
                                        <td>${product.date_dexpiration || '-'}</td>
                                    </tr>
                                `;
                            }).join('')}
                            ${products.length === 0 ? '<tr><td colspan="6" style="text-align: center;">Aucun stock enregistré</td></tr>' : ''}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        
        setTimeout(() => {
            document.getElementById('exportStockBtn')?.addEventListener('click', async () => {
                const batchesData = await Database.stock.getAll();
                const productsData = await Database.products.getAll();
                const exportData = batchesData.map(b => {
                    const product = productsData.find(p => p.id === b.productId);
                    return {
                        'Produit': product?.name || '-',
                        'Numéro lot': b.lotNumber || '-',
                        'Quantité': b.quantity,
                        'Prix achat (CDF)': b.costPrice || 0,
                        'Prix vente (CDF)': product?.price || 0,
                        'Date expiration': b.expiryDate || '-'
                    };
                });
                Utils.exportToCSV(exportData, 'rapport_stock');
            });
            document.getElementById('exportStockPDFBtn')?.addEventListener('click', () => {
                Utils.exportToPDF('reportContent', 'rapport_stock_' + new Date().getTime());
            });
        }, 100);
        
        return html;
    },
    
    debtsReport: async () => {
        const sales = await Database.sales.getAll();
        const clients = await Database.clients.getAll();
        const debts = sales.filter(s=>s.status!=='cancelled').map(sale => ({
            sale,
            client: clients.find(c => String(c.id) === String(sale.clientId)),
            balance: Number(sale.balanceDue != null ? sale.balanceDue : Math.max(0, Number(sale.total || 0) - Number(sale.paidAmount != null ? sale.paidAmount : (sale.balanceDue != null ? Math.max(0,Number(sale.total||0)-Number(sale.balanceDue||0)) : sale.total || 0))))
        })).filter(row => row.balance > 0).sort((a, b) => new Date(a.sale.date) - new Date(b.sale.date));
        const totalDue = debts.reduce((sum, row) => sum + ReportsModule._saleValue(row.sale,row.balance), 0);
        return `<div><h2>Dettes clients</h2>
            <div class="stats-grid" style="margin:20px 0"><div class="stat-card"><div class="stat-value">${debts.length}</div><div>Ventes impayées ou partielles</div></div><div class="stat-card"><div class="stat-value" style="color:#dc2626">${Utils.formatMoney(totalDue)}</div><div>Total à recevoir</div></div></div>
            <div class="table-container"><table class="data-table"><thead><tr><th>Vente</th><th>Client</th><th>Date</th><th>Total</th><th>Payé</th><th>Reste dû</th><th>Action</th></tr></thead><tbody>
            ${debts.map(row => `<tr><td>${row.sale.saleNumber || row.sale.id}</td><td>${row.client ? row.client.name : 'Client supprimé / inconnu'}</td><td>${Utils.formatDate(row.sale.date)}</td><td>${Utils.formatMoney(ReportsModule._saleValue(row.sale,row.sale.total||0))}</td><td>${Utils.formatMoney(ReportsModule._saleValue(row.sale,row.sale.paidAmount||0))}</td><td style="color:#dc2626;font-weight:700">${Utils.formatMoney(ReportsModule._saleValue(row.sale,row.balance))}</td><td><button class="btn-primary" data-record-payment="${String(row.sale.id).replace(/[^a-zA-Z0-9_-]/g, '')}" style="padding:6px 10px">Enregistrer paiement</button></td></tr>`).join('') || '<tr><td colspan="7" style="text-align:center">Aucune dette client</td></tr>'}
            </tbody></table></div><p style="color:#777;margin-top:12px">Les paiements complémentaires sont enregistrés dans l'historique de la créance.</p></div>`;
    },

    clientsReport: async () => {
        const clients = await Database.clients.getAll();
        const sales = await Database.sales.getAll();
        
        const clientStats = clients.map(client => {
            const clientSales = sales.filter(s => s.clientId === client.id);
            const totalSpent = clientSales.reduce((sum, s) => sum + s.total, 0);
            return {
                ...client,
                purchaseCount: clientSales.length,
                totalSpent
            };
        }).sort((a, b) => b.totalSpent - a.totalSpent);
        
        const html = `
            <div>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                    <h2>Rapport des clients</h2>
                    <div style="display: flex; gap: 12px;">
                        <button id="exportClientsBtn" class="btn-secondary">
                            <i class="fas fa-file-csv"></i> CSV
                        </button>
                        <button id="exportClientsPDFBtn" class="btn-primary">
                            <i class="fas fa-file-pdf"></i> PDF
                        </button>
                    </div>
                </div>
                <p style="color: #666; margin-bottom: 24px;">Généré le ${new Date().toLocaleString('fr-FR')}</p>
                
                
                <div class="stats-grid" style="margin-bottom: 32px;">
                    <div class="stat-card">
                        <div class="stat-value">${clients.length}</div>
                        <div>Total clients</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${clientStats.reduce((sum, c) => sum + c.purchaseCount, 0)}</div>
                        <div>Total achats</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${Utils.formatMoney(clientStats.reduce((sum, c) => sum + c.totalSpent, 0))}</div>
                        <div>Total dépensé</div>
                    </div>
                </div>
                
                <div class="table-container">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Client</th>
                                <th>Téléphone</th>
                                <th>Achats</th>
                                <th>Total dépensé</th>
                                <th>Panier moyen</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${clientStats.map(client => `
                                <tr>
                                    <td><strong>${client.name}</strong></td>
                                    <td>${client.phone || '-'}</td>
                                    <td>${client.purchaseCount}</td>
                                    <td>${Utils.formatMoney(client.totalSpent)}</td>
                                    <td>${client.purchaseCount > 0 ? Utils.formatMoney(client.totalSpent / client.purchaseCount) : '0 CDF'}</td>
                                </tr>
                            `).join('')}
                            ${clients.length === 0 ? '<tr><td colspan="5" style="text-align: center;">Aucun client enregistré</td></tr>' : ''}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        
        setTimeout(() => {
            document.getElementById('exportClientsBtn')?.addEventListener('click', async () => {
                const clientsData = await Database.clients.getAll();
                const salesData = await Database.sales.getAll();
                const exportData = clientsData.map(c => {
                    const clientSales = salesData.filter(s => s.status!=='cancelled' && String(s.clientId) === String(c.id));
                    const totalSpent = clientSales.reduce((sum, s) => sum + ReportsModule._saleValue(s,s.total||0), 0);
                    return {
                        'Nom': c.name,
                        'Téléphone': c.phone || '-',
                        'Email': c.email || '-',
                        'Adresse': c.address || '-',
                        'Nombre achats': clientSales.length,
                        'Total dépensé (CDF)': totalSpent
                    };
                });
                Utils.exportToCSV(exportData, 'rapport_clients');
            });
            document.getElementById('exportClientsPDFBtn')?.addEventListener('click', () => {
                Utils.exportToPDF('reportContent', 'rapport_clients_' + new Date().getTime());
            });
        }, 100);
        
        return html;
    },
    
    lowStockReport: async () => {
        const products = await Database.products.getAll();
        const lowStockProducts = products.filter(p => (parseInt(p.quantite) || 0) <= 20 && (parseInt(p.quantite) || 0) > 0);
        
        const html = `
            <div>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                    <h2>⚠️ Produits en stock faible</h2>
                    <button id="exportLowStockPDFBtn" class="btn-primary">
                        <i class="fas fa-file-pdf"></i> PDF
                    </button>
                </div>
                <p style="color: #666; margin-bottom: 24px;">Généré le ${new Date().toLocaleString('fr-FR')}</p>
                
                
                <div class="table-container">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Produit</th>
                                <th>Marque</th>
                                <th>Quantité restante</th>
                                <th>Seuil alerte</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${lowStockProducts.map(p => `
                                <tr>
                                    <td><strong>${p.nom || p.name || '-'}</strong></td>
                                    <td>${p.marque || '-'}</td>
                                    <td style="color: #f59e0b;">${p.quantite}</td>
                                    <td>20</td>
                                </tr>
                            `).join('')}
                            ${lowStockProducts.length === 0 ? '<tr><td colspan="4" style="text-align: center;">Aucun produit en stock faible</td></tr>' : ''}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        
        setTimeout(() => {
            document.getElementById('exportLowStockPDFBtn')?.addEventListener('click', () => {
                Utils.exportToPDF('reportContent', 'rapport_stock_faible_' + new Date().getTime());
            });
        }, 100);
        
        return html;
    },
    
    expiredReport: async () => {
        const products = await Database.products.getAll();
        const today = new Date();
        const expiredProducts = products.filter(p => p.date_dexpiration && new Date(p.date_dexpiration) < today);
        
        const html = `
            <div>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                    <h2>❌ Produits expirés</h2>
                    <button id="exportExpiredPDFBtn" class="btn-primary">
                        <i class="fas fa-file-pdf"></i> PDF
                    </button>
                </div>
                <p style="color: #666; margin-bottom: 24px;">Généré le ${new Date().toLocaleString('fr-FR')}</p>
                
                
                <div class="table-container">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Produit</th>
                                <th>Marque</th>
                                <th>Quantité</th>
                                <th>Date expiration</th>
                                <th>Valeur perdue</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${expiredProducts.map(p => {
                                const lostValue = (parseFloat(p.prix_achat) || 0) * (parseInt(p.quantite) || 0);
                                return `
                                    <tr>
                                        <td><strong>${p.nom || p.name || '-'}</strong></td>
                                        <td>${p.marque || '-'}</td>
                                        <td>${p.quantite}</td>
                                        <td style="color: #ef4444;">${p.date_dexpiration}</td>
                                        <td style="color: #ef4444;">${Utils.formatMoney(lostValue)}</td>
                                    </tr>
                                `;
                            }).join('')}
                            ${expiredProducts.length === 0 ? '<tr><td colspan="5" style="text-align: center;">Aucun produit expiré</td></tr>' : ''}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        
        setTimeout(() => {
            document.getElementById('exportExpiredPDFBtn')?.addEventListener('click', () => {
                Utils.exportToPDF('reportContent', 'rapport_expires_' + new Date().getTime());
            });
        }, 100);
        
        return html;
    },
    
    expiringReport: async () => {
        const products = await Database.products.getAll();
        const today = new Date();
        const expiringProducts = products.filter(p => {
            if (!p.date_dexpiration) return false;
            const expiry = new Date(p.date_dexpiration);
            const daysDiff = (expiry - today) / (1000 * 60 * 60 * 24);
            return daysDiff <= 60 && daysDiff > 0;
        }).sort((a, b) => new Date(a.date_dexpiration) - new Date(b.date_dexpiration));
        
        const html = `
            <div>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                    <h2>⏰ Produits expirant bientôt</h2>
                    <button id="exportExpiringPDFBtn" class="btn-primary">
                        <i class="fas fa-file-pdf"></i> PDF
                    </button>
                </div>
                <p style="color: #666; margin-bottom: 24px;">Généré le ${new Date().toLocaleString('fr-FR')}</p>
                
                
                <div class="table-container">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Produit</th>
                                <th>Marque</th>
                                <th>Quantité</th>
                                <th>Date expiration</th>
                                <th>Jours restants</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${expiringProducts.map(p => {
                                const expiry = new Date(p.date_dexpiration);
                                const daysLeft = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
                                return `
                                    <tr>
                                        <td><strong>${p.nom || p.name || '-'}</strong></td>
                                        <td>${p.marque || '-'}</td>
                                        <td>${p.quantite}</td>
                                        <td>${p.date_dexpiration}</td>
                                        <td style="color: ${daysLeft <= 15 ? '#ef4444' : '#f59e0b'};">${daysLeft} jours</td>
                                    </tr>
                                `;
                            }).join('')}
                            ${expiringProducts.length === 0 ? '<tr><td colspan="5" style="text-align: center;">Aucun produit expirant bientôt</td></tr>' : ''}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        
        setTimeout(() => {
            document.getElementById('exportExpiringPDFBtn')?.addEventListener('click', () => {
                Utils.exportToPDF('reportContent', 'rapport_expiration_proche_' + new Date().getTime());
            });
        }, 100);
        
        return html;
    }
};

window.ReportsModule = ReportsModule;
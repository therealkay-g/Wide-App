// ==========================================
// MODULE DASHBOARD
// ==========================================

const DashboardModule = {
    _saleValue: (sale, amount) => Utils.convertCurrency(amount, sale.currency || 'CDF', window.appSettings?.mainCurrency || 'CDF', sale.exchangeRate),
    render: async (container) => {
        // Récupérer les données
        const sales = await Database.sales.getAll();
        const products = await Database.products.getAll();
        const clients = await Database.clients.getAll();
        
        // Calculer les statistiques
        const today = new Date().toDateString();
        const activeSales = sales.filter(s => s.status !== 'cancelled');
        const todaySales = activeSales.filter(s => new Date(s.date).toDateString() === today);
        const weekSales = activeSales.filter(s => {
            const saleDate = new Date(s.date);
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            return saleDate >= weekAgo;
        });
        const monthSales = activeSales.filter(s => {
            const saleDate = new Date(s.date);
            const monthAgo = new Date();
            monthAgo.setMonth(monthAgo.getMonth() - 1);
            return saleDate >= monthAgo;
        });
        
        const todayTotal = todaySales.reduce((sum, s) => sum + DashboardModule._saleValue(s,s.total||0), 0);
        const cashInToday = sales.reduce((sum,s) => sum + (Array.isArray(s.payments) && s.payments.length ? s.payments.filter(p=>new Date(p.date).toDateString()===today).reduce((n,p)=>n+DashboardModule._saleValue(s,p.amount||0),0) : (new Date(s.date).toDateString()===today ? DashboardModule._saleValue(s,s.paidAmount != null?s.paidAmount:(s.balanceDue != null ? Math.max(0,Number(s.total||0)-Number(s.balanceDue||0)) : s.total||0)):0)),0);
        const cashOutToday = sales.reduce((sum,s) => sum + (Array.isArray(s.refunds)?s.refunds.filter(r=>new Date(r.date).toDateString()===today).reduce((n,r)=>n+DashboardModule._saleValue(s,r.amount||0),0):0),0);
        const todayCollected = cashInToday-cashOutToday;
        const outstanding = activeSales.reduce((sum,s)=>sum+DashboardModule._saleValue(s,s.balanceDue != null?s.balanceDue:Math.max(0,Number(s.total||0)-Number(s.paidAmount != null?s.paidAmount:(s.balanceDue != null ? Math.max(0,Number(s.total||0)-Number(s.balanceDue||0)) : s.total||0)))),0);
        const weekTotal = weekSales.reduce((sum, s) => sum + DashboardModule._saleValue(s,s.total||0), 0);
        const monthTotal = monthSales.reduce((sum, s) => sum + DashboardModule._saleValue(s,s.total||0), 0);
        const avgCart = activeSales.length > 0 ? activeSales.reduce((sum, s) => sum + DashboardModule._saleValue(s,s.total||0), 0) / activeSales.length : 0;
        
        // Récupérer les dernières ventes
        const recentSales = [...sales].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
        
        // Préparer les données pour le graphique
        const last7Days = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            last7Days.push(date.toLocaleDateString('fr-FR', { weekday: 'short' }));
        }
        
        const dailySales = last7Days.map((day, index) => {
            const date = new Date();
            date.setDate(date.getDate() - (6 - index));
            const daySales = activeSales.filter(s => new Date(s.date).toDateString() === date.toDateString());
            return daySales.reduce((sum, s) => sum + DashboardModule._saleValue(s,s.total||0), 0);
        });
        
        const html = `
            <div class="dashboard-container">
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-header">
                            <span>Chiffre d'affaires aujourd'hui</span>
                            <i class="fas fa-calendar-day"></i>
                        </div>
                        <div class="stat-value">${Utils.formatMoney(todayTotal)}</div>
                        <div class="stat-sub">${todaySales.length} vente(s)</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-header">
                            <span>Cette semaine</span>
                            <i class="fas fa-calendar-week"></i>
                        </div>
                        <div class="stat-value">${Utils.formatMoney(weekTotal)}</div>
                        <div class="stat-sub">${weekSales.length} vente(s)</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-header">
                            <span>Ce mois</span>
                            <i class="fas fa-calendar-alt"></i>
                        </div>
                        <div class="stat-value">${Utils.formatMoney(monthTotal)}</div>
                        <div class="stat-sub">${monthSales.length} vente(s)</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-header">
                            <span>Encaissements aujourd'hui</span>
                            <i class="fas fa-cash-register"></i>
                        </div>
                        <div class="stat-value">${Utils.formatMoney(todayCollected)}</div>
                        <div class="stat-sub">Paiements réellement reçus</div>
                    </div>
                </div>
                
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-header">
                            <span>Total produits</span>
                            <i class="fas fa-capsules"></i>
                        </div>
                        <div class="stat-value">${products.length}</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-header">
                            <span>Total clients</span>
                            <i class="fas fa-users"></i>
                        </div>
                        <div class="stat-value">${clients.length}</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-header">
                            <span>Total ventes</span>
                            <i class="fas fa-shopping-cart"></i>
                        </div>
                        <div class="stat-value">${activeSales.length}</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-header"><span>Créances restantes</span><i class="fas fa-hand-holding-usd"></i></div>
                        <div class="stat-value">${Utils.formatMoney(outstanding)}</div>
                        <div class="stat-sub">Solde clients à recouvrer</div>
                    </div>
                </div>
                
                <div class="chart-container" style="background: white; border-radius: 20px; padding: 24px; margin-bottom: 32px;">
                    <h3 style="margin-bottom: 20px;">Ventes des 7 derniers jours</h3>
                    <canvas id="salesChart" height="100"></canvas>
                </div>
                
                <div class="table-container">
                    <h3 style="padding: 20px 24px 0; margin-bottom: 0;">Dernières ventes</h3>
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>N° Vente</th>
                                <th>Date</th>
                                <th>Total</th>
                                <th>Statut</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${recentSales.length > 0 ? recentSales.map(sale => `
                                <tr>
                                    <td>${sale.saleNumber}</td>
                                    <td>${Utils.formatDate(sale.date)}</td>
                                    <td>${Utils.formatMoney(DashboardModule._saleValue(sale,sale.total||0))}</td>
                                    <td>${sale.status === 'cancelled'
                                        ? '<span class="badge" style="background: rgba(239, 68, 68, 0.15); color: #ef4444;">Annulée</span>'
                                        : '<span class="badge success">Terminée</span>'}</td>
                                </tr>
                            `).join('') : `
                                <tr>
                                    <td colspan="4" style="text-align: center;">Aucune vente enregistrée</td>
                                </tr>
                            `}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        
        container.innerHTML = html;
        
        // Créer le graphique
        const ctx = document.getElementById('salesChart');
        if (ctx) {
            new Chart(ctx, {
                type: 'line',
                data: {
                    labels: last7Days,
                    datasets: [{
                        label: 'Chiffre d’affaires',
                        data: dailySales,
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        tension: 0.4,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        legend: {
                            position: 'top',
                        }
                    }
                }
            });
        }
    }
};

window.DashboardModule = DashboardModule;
// ==========================================
// MODULE CLIENTS
// ==========================================

const ClientsModule = {
    render: async (container) => {
        const clients = await Database.clients.getAll();
        const sales = await Database.sales.getAll();
        const settings = await Database.settings.getAll();
        window.appSettings = {...(window.appSettings||{}),...settings};
        
        const html = `
            <div class="clients-container">
                <div style="margin-bottom: 24px; display: flex; gap: 12px;">
                    <button id="newClientBtn" class="btn-primary">
                        <i class="fas fa-plus"></i> Nouveau client
                    </button>
                </div>
                
                <div class="table-container">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Nom</th>
                                <th>Téléphone</th>
                                <th>Email</th>
                                <th>Adresse</th>
                                <th>Achats</th>
                                <th>Crédits</th>
                                <th>Payé</th>
                                <th>Dette</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="clientsTableBody">
                            ${ClientsModule.renderClientsTable(clients, sales)}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        
        container.innerHTML = html;
        
        document.getElementById('newClientBtn')?.addEventListener('click', () => ClientsModule.showClientModal());
        
        document.querySelectorAll('.client-credit-history').forEach(btn => {
            btn.addEventListener('click', () => CreditsModule.showClientHistory(btn.dataset.id));
        });

        // Événements pour edit et delete
        document.querySelectorAll('.edit-client').forEach(btn => {
            btn.addEventListener('click', () => {
                const clientId = btn.dataset.id;
                ClientsModule.showClientModal(clientId);
            });
        });
        
        document.querySelectorAll('.delete-client').forEach(btn => {
            btn.addEventListener('click', async () => {
                const clientId = btn.dataset.id;
                const linkedSales = (await Database.sales.getAll()).filter(s=>String(s.clientId)===String(clientId));
                if (linkedSales.length) {
                    Utils.showToast('Suppression impossible : ce client possède un historique de ventes/crédits. Désactivez-le ou conservez sa fiche.','error');
                    return;
                }
                if (confirm('Êtes-vous sûr de vouloir supprimer ce client ?')) {
                    await Database.clients.delete(clientId);
                    Utils.showToast('Client supprimé avec succès', 'success');
                    ClientsModule.render(document.getElementById('pageContent'));
                }
            });
        });
    },
    
    renderClientsTable: (clients, sales = []) => {
        if (clients.length === 0) {
            return '<tr><td colspan="9" style="text-align: center;">Aucun client. Cliquez sur "Nouveau client" pour commencer.</td></tr>';
        }
        
        const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
        return clients.map(client => {
            const ownSales = sales.filter(s => s.status !== 'cancelled' && String(s.clientId) === String(client.id));
            const targetCurrency=window.appSettings?.mainCurrency||'CDF';
            const convert=(s,value)=>Utils.convertCurrency(value,s.currency||'CDF',targetCurrency,s.exchangeRate);
            const purchases = ownSales.reduce((n,s)=>n+convert(s,s.total),0);
            const debt = ownSales.reduce((n,s)=>n+convert(s,s.balanceDue != null ? s.balanceDue : Math.max(0,Number(s.total||0)-Number(s.paidAmount||0))),0);
            const creditTotal = ownSales.filter(s=>s.isCreditSale===true || (s.isCreditSale==null && Number(s.balanceDue||0)>0)).reduce((n,s)=>n+convert(s,s.total),0);
            const paidTotal = ownSales.reduce((n,s)=>n+convert(s,s.paidAmount != null ? s.paidAmount : Math.max(0,Number(s.total||0)-Number(s.balanceDue||0))),0);
            return `
            <tr>
                <td><strong>${esc(client.name)}</strong></td>
                <td>${esc(client.phone || '-')}</td>
                <td>${esc(client.email || '-')}</td>
                <td>${esc(client.address || '-')}</td>
                <td>${Utils.formatMoney(purchases)}</td>
                <td>${Utils.formatMoney(creditTotal)}</td>
                <td>${Utils.formatMoney(paidTotal)}</td>
                <td>${Utils.formatMoney(debt)}</td>
                <td>
                    <button class="client-credit-history btn-secondary" data-id="${client.id}" title="Historique financier" style="padding:4px 8px;margin-right:6px"><i class="fas fa-file-invoice-dollar"></i></button>
                    <button class="edit-client btn-secondary" data-id="${client.id}" style="padding: 4px 12px; margin-right: 8px;">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="delete-client btn-danger" data-id="${client.id}" style="padding: 4px 12px;">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `; }).join('');
    },
    
    showClientModal: async (clientId = null) => {
        let client = null;
        if (clientId) {
            client = await Database.clients.getById(clientId);
        }
        
        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>${client ? 'Modifier' : 'Nouveau'} client</h3>
                        <button class="close-modal">&times;</button>
                    </div>
                    <div class="modal-body">
                        <form id="clientForm">
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label>Nom du client *</label>
                                <input type="text" id="clientName" value="${client ? client.name : ''}" required style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 8px;">
                            </div>
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label>Téléphone</label>
                                <input type="tel" id="clientPhone" value="${client ? client.phone || '' : ''}" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 8px;">
                            </div>
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label>Email</label>
                                <input type="email" id="clientEmail" value="${client ? client.email || '' : ''}" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 8px;">
                            </div>
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label>Adresse</label>
                                <textarea id="clientAddress" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 8px; min-height: 80px;">${client ? client.address || '' : ''}</textarea>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button class="btn-secondary close-modal">Annuler</button>
                        <button class="btn-primary" id="saveClientBtn">${client ? 'Modifier' : 'Créer'}</button>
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
        
        document.getElementById('saveClientBtn').addEventListener('click', async () => {
            const name = document.getElementById('clientName').value;
            const phone = document.getElementById('clientPhone').value;
            const email = document.getElementById('clientEmail').value;
            const address = document.getElementById('clientAddress').value;
            
            if (!name.trim()) {
                Utils.showToast('Veuillez entrer un nom', 'error');
                return;
            }
            
            const clientData = { name, phone, email, address };
            
            if (client) {
                await Database.clients.update(client.id, clientData);
                Utils.showToast('Client modifié avec succès', 'success');
            } else {
                await Database.clients.add(clientData);
                Utils.showToast('Client créé avec succès', 'success');
            }
            
            modalContainer.innerHTML = '';
            ClientsModule.render(document.getElementById('pageContent'));
        });
    }
};

window.ClientsModule = ClientsModule;
// ==========================================
// MODULE PRODUITS + STOCK (Fusion)
// ==========================================

const ProductsModule = {
    // État
    currentPage: 0,
    itemsPerPage: 50,
    allMedocsForPreview: [],
    totalItems: 0,
    totalPages: 0,

    render: async (container) => {
        // Récupère les données via les méthodes de db_utils.py
        ProductsModule.allMedocsForPreview = await Database.products.getMedocsForListPreview();
        ProductsModule.totalItems = ProductsModule.allMedocsForPreview.length;
        ProductsModule.totalPages = Math.ceil(ProductsModule.totalItems / ProductsModule.itemsPerPage) || 1;

        const html = `
            <div class="products-container">
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-header">
                            <span>Total Produits</span>
                            <i class="fas fa-capsules"></i>
                        </div>
                        <div class="stat-value">${ProductsModule.totalItems}</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-header">
                            <span>En stock</span>
                            <i class="fas fa-boxes"></i>
                        </div>
                        <div class="stat-value">${ProductsModule.totalItems}</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-header">
                            <span>Pages</span>
                            <i class="fas fa-file-alt"></i>
                        </div>
                        <div class="stat-value">${ProductsModule.currentPage + 1}/${ProductsModule.totalPages}</div>
                    </div>
                </div>

                <div class="search-bar">
                    <input type="text" id="searchProduct" placeholder="🔍 Rechercher par nom...">
                </div>

                <div style="margin-bottom: 20px; display: flex; gap: 12px;">
                    <button id="newProductBtn" class="btn-primary"><i class="fas fa-plus"></i> Nouveau produit</button>
                    <button id="stockEntryBtn" class="btn-primary" style="background: linear-gradient(135deg, #f59e0b, #d97706);"><i class="fas fa-truck-loading"></i> Entrée de stock</button>
                    <button id="refreshBtn" class="btn-secondary"><i class="fas fa-sync-alt"></i></button>
                </div>

                <div class="table-container">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Désignation</th>
                                <th>Forme</th>
                                <th>Date d'expiration</th>
                                <th>Prix d'achat</th>
                                <th>Prix de vente</th>
                                <th>Stock</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="productsTableBody">
                            <tr><td colspan="7" style="text-align: center; padding: 40px;">Chargement...</td></tr>
                        </tbody>
                    </table>
                </div>

                <!-- Pagination -->
                <div class="pagination" style="display: flex; justify-content: center; align-items: center; gap: 16px; padding: 20px;">
                    <button id="prevPageBtn" class="btn-secondary" style="height: 40px; border-radius: 10px; background: #2563eb; color: white; border: none; padding: 0 16px; cursor: pointer;"
                        ${ProductsModule.currentPage === 0 ? 'disabled' : ''}>
                        <i class="fas fa-chevron-left"></i> Précédent
                    </button>
                    <span id="pageInfo" style="font-weight: 500;">Page ${ProductsModule.currentPage + 1} sur ${ProductsModule.totalPages}</span>
                    <button id="nextPageBtn" class="btn-secondary" style="height: 40px; border-radius: 10px; background: #2563eb; color: white; border: none; padding: 0 16px; cursor: pointer;"
                        ${ProductsModule.currentPage >= ProductsModule.totalPages - 1 ? 'disabled' : ''}>
                        Suivant <i class="fas fa-chevron-right"></i>
                    </button>
                </div>
            </div>
        `;

        container.innerHTML = html;

        // Rendu asynchrone du tableau avec quantités
        await ProductsModule.renderTableWithQuantities();

        // Événements
        document.getElementById('newProductBtn')?.addEventListener('click', () => ProductsModule.showProductModal());
        document.getElementById('stockEntryBtn')?.addEventListener('click', () => ProductsModule.showStockEntryModal());
        document.getElementById('refreshBtn')?.addEventListener('click', () => ProductsModule.refresh());

        // Recherche
        document.getElementById('searchProduct')?.addEventListener('input', (e) => {
            ProductsModule.searchMedocs(e.target.value);
        });

        // Pagination
        document.getElementById('prevPageBtn')?.addEventListener('click', () => ProductsModule.previousPage());
        document.getElementById('nextPageBtn')?.addEventListener('click', () => ProductsModule.nextPage());

        // Événements d'édition (délégués)
        document.getElementById('productsTableBody')?.addEventListener('click', (e) => {
            const editBtn = e.target.closest('.edit-product');
            if (editBtn) {
                const row = editBtn.closest('tr');
                const cells = row.querySelectorAll('td');
                const medoc = [
                    cells[0].textContent,  // nom
                    cells[1].textContent,  // forme
                    '',                     // date_entree (cachée)
                    cells[2].textContent,  // date_expiration
                    cells[3].textContent,  // prix_achat
                    cells[4].textContent,  // prix_vente
                    cells[5].textContent   // stock
                ];
                ProductsModule.showEditModal(medoc);
            }
        });
    },

    // ═══════════════════════════════════════════════════════════════
    // RENDU DU TABLEAU (équivalent __products() de Python)
    // ═══════════════════════════════════════════════════════════════

    renderTableWithQuantities: async (productsData = null) => {
        const data = productsData || ProductsModule.allMedocsForPreview;
        const startIndex = ProductsModule.currentPage * ProductsModule.itemsPerPage;
        const endIndex = startIndex + ProductsModule.itemsPerPage;
        const pageData = data.slice(startIndex, endIndex);

        const tbody = document.getElementById('productsTableBody');
        if (!tbody) return;

        if (pageData.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 40px;">Aucun produit trouvé.</td></tr>';
            return;
        }

        const rows = [];
        for (const medoc of pageData) {
            const nom = medoc[0];
            const forme = medoc[1] || '';
            const dateExpiration = medoc[3] || '';
            const prixAchat = medoc[4] || 0;
            const prixVente = medoc[5] || 0;
            const quantite = await ProductsModule.getMedocQuantity(nom);

            rows.push(`
                <tr data-nom="${nom}">
                    <td><strong>${nom}</strong></td>
                    <td>${forme}</td>
                    <td>${dateExpiration}</td>
                    <td style="text-align: right;">${parseFloat(prixAchat).toFixed(2)}</td>
                    <td style="text-align: right;">${parseFloat(prixVente).toFixed(2)}</td>
                    <td style="text-align: right;">${quantite}</td>
                    <td style="text-align: center;">
                        <button class="edit-product btn-secondary" style="padding: 4px 12px; margin-right: 8px;" title="Modifier">
                            <i class="fas fa-edit"></i>
                        </button>
                    </td>
                </tr>
            `);
        }

        tbody.innerHTML = rows.join('');
    },

    // ═══════════════════════════════════════════════════════════════
    // PAGINATION (équivalent __next_page / __previous_page)
    // ═══════════════════════════════════════════════════════════════

    nextPage: () => {
        if (ProductsModule.currentPage < ProductsModule.totalPages - 1) {
            ProductsModule.currentPage++;
            ProductsModule.updateTable();
        }
    },

    previousPage: () => {
        if (ProductsModule.currentPage > 0) {
            ProductsModule.currentPage--;
            ProductsModule.updateTable();
        }
    },

    updateTable: async () => {
        await ProductsModule.renderTableWithQuantities();

        const pageInfo = document.getElementById('pageInfo');
        const prevBtn = document.getElementById('prevPageBtn');
        const nextBtn = document.getElementById('nextPageBtn');

        if (pageInfo) pageInfo.textContent = `Page ${ProductsModule.currentPage + 1} sur ${ProductsModule.totalPages}`;
        if (prevBtn) prevBtn.disabled = ProductsModule.currentPage === 0;
        if (nextBtn) nextBtn.disabled = ProductsModule.currentPage >= ProductsModule.totalPages - 1;
    },

    // ═══════════════════════════════════════════════════════════════
    // RECHERCHE (équivalent __search_medoc)
    // ═══════════════════════════════════════════════════════════════

    searchMedocs: async (term) => {
        if (!term.trim()) {
            await ProductsModule.restoreSearchBar();
            return;
        }

        const productsFound = await Database.products.getMedocsByContainingName(term);

        if (productsFound && productsFound.length > 0) {
            ProductsModule.currentPage = 0;
            ProductsModule.allMedocsForPreview = productsFound;
            ProductsModule.totalItems = productsFound.length;
            ProductsModule.totalPages = Math.ceil(ProductsModule.totalItems / ProductsModule.itemsPerPage) || 1;
            await ProductsModule.updateTable();
        } else {
            Utils.showToast('Aucun produit trouvé', 'warning');
            const tbody = document.getElementById('productsTableBody');
            if (tbody) {
                tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 40px;">Aucun produit trouvé.</td></tr>';
            }
        }
    },

    restoreSearchBar: async () => {
        ProductsModule.currentPage = 0;
        ProductsModule.allMedocsForPreview = await Database.products.getMedocsForListPreview();
        ProductsModule.totalItems = ProductsModule.allMedocsForPreview.length;
        ProductsModule.totalPages = Math.ceil(ProductsModule.totalItems / ProductsModule.itemsPerPage) || 1;
        await ProductsModule.updateTable();
    },

    refresh: async () => {
        await ProductsModule.restoreSearchBar();
        Utils.showToast('Liste actualisée', 'success');
    },

    // ═══════════════════════════════════════════════════════════════
    // QUANTITÉ (équivalent get_medoc_quantity_by_id)
    // ═══════════════════════════════════════════════════════════════

    getMedocQuantity: async (name) => {
        try {
            return await Database.products.getMedocQuantity(name);
        } catch (e) {
            console.error('Error getting quantity:', e);
            return 0;
        }
    },

    // ═══════════════════════════════════════════════════════════════
    // MODAL ÉDITION (équivalent __modifie_medoc)
    // ═══════════════════════════════════════════════════════════════

    showEditModal: (medoc) => {
        const ancienNom = (medoc[0] || '').trim().toUpperCase();
        const nom = medoc[0] || '';
        const forme = medoc[1] || '';
        const prixAchat = medoc[4] || '';
        const prixVente = medoc[5] || '';
        const dateExpiration = medoc[3] || '';
        const stock = medoc[6] || '0';

        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Modifier un produit</h3>
                        <button class="close-modal">&times;</button>
                    </div>
                    <div class="modal-body">
                        <form id="editProductForm">
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label>Nom du produit</label>
                                <input type="text" id="editNom" value="${nom}" required style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 8px;">
                            </div>
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label>Forme du produit</label>
                                <input type="text" id="editForme" value="${forme}" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 8px;">
                            </div>
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label>Prix d'achat</label>
                                <input type="number" id="editPrixAchat" value="${prixAchat}" step="0.01" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 8px;">
                            </div>
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label>Prix de vente *</label>
                                <input type="number" id="editPrixVente" value="${prixVente}" step="0.01" required style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 8px;">
                            </div>
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label>Date d'expiration</label>
                                <input type="date" id="editDateExpiration" value="${dateExpiration}" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 8px;">
                            </div>
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label>Stock</label>
                                <input type="number" id="editStock" value="${stock}" style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 8px;">
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button id="deleteProductBtn" class="btn-danger" style="padding: 10px 20px; margin-right: 8px;">Supprimer</button>
                        <button id="updateProductBtn" class="btn-primary" style="padding: 10px 20px;">Mettre à jour</button>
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

        // Mise à jour (équivalent __update_medoc_accounts_produit_db)
        document.getElementById('updateProductBtn').addEventListener('click', async () => {
            const newNom = document.getElementById('editNom').value;
            const newForme = document.getElementById('editForme').value;
            const newPrixAchat = document.getElementById('editPrixAchat').value;
            const newPrixVente = document.getElementById('editPrixVente').value;
            const newDateExp = document.getElementById('editDateExpiration').value;
            const newStock = document.getElementById('editStock').value;

            if (!newNom || !newPrixVente || !newForme) {
                Utils.showToast('Veuillez remplir tous les champs obligatoires', 'error');
                return;
            }

            try {
                await Database.products.updateMedocFields(ancienNom, 
                    ['nom', 'marque', 'prix_achat', 'prix_vente', 'date_dexpiration'],
                    [newNom.toUpperCase().trim(), newForme.toUpperCase().trim(), newPrixAchat, newPrixVente, newDateExp]
                );

                const medocId = await Database.products.getMedocIdByName(newNom);
                if (medocId) {
                    await Database.products.updateMedocQuantityById(medocId, parseInt(newStock));
                    await Database.mouvements.updateMedocQuantityById(medocId, parseInt(newStock));
                    await Database.mouvements.updateMedocDesignationById(medocId, newForme);
                }

                ProductsModule.allMedocsForPreview = await Database.products.getMedocsForListPreview();

                modalContainer.innerHTML = '';
                ProductsModule.updateTable();
                Utils.showToast('Le produit a été modifié avec succès', 'success');
            } catch (e) {
                console.error('Error updating medoc:', e);
                Utils.showToast('Une erreur est survenue, veuillez réessayer !', 'error');
            }
        });

        // Suppression (équivalent __delete_medoc_accounts_produit_db)
        document.getElementById('deleteProductBtn').addEventListener('click', async () => {
            if (!nom) return;

            try {
                await Database.products.deleteMedoc(nom);
                ProductsModule.allMedocsForPreview = await Database.products.getMedocsForListPreview();
                ProductsModule.totalItems = ProductsModule.allMedocsForPreview.length;
                ProductsModule.totalPages = Math.ceil(ProductsModule.totalItems / ProductsModule.itemsPerPage) || 1;

                modalContainer.innerHTML = '';
                ProductsModule.updateTable();
                Utils.showToast('Le produit a été supprimé avec succès', 'success');
            } catch (e) {
                console.error('Error deleting medoc:', e);
                Utils.showToast('Une erreur est survenue, veuillez réessayer !', 'error');
            }
        });
    },

    // ═══════════════════════════════════════════════════════════════
    // MODAL NOUVEAU PRODUIT + STOCK (Fusionné)
    // ═══════════════════════════════════════════════════════════════

    showProductModal: async () => {
        const profileFieldsHtml = window.WIDEConfig ? await WIDEConfig.renderProductFields() : '';
        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal-content" style="max-width: 650px; max-height: 90vh; overflow-y: auto;">
                    <div class="modal-header">
                        <h3>Nouveau produit</h3>
                        <button class="close-modal">&times;</button>
                    </div>
                    <div class="modal-body">
                        <form id="newProductForm">
                            <h4 style="margin-top:0;margin-bottom:12px;color:#2563eb;border-bottom:2px solid #e5e7eb;padding-bottom:8px;">Informations générales</h4>
                            <div class="form-group" style="margin-bottom:16px;">
                                <label>Nom du produit *</label>
                                <input type="text" id="newNom" required style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;">
                            </div>
                            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
                                <div class="form-group" style="margin-bottom:16px;">
                                    <label>Prix d'achat unitaire *</label>
                                    <input type="number" id="newPrixAchat" min="0" step="0.01" required style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;">
                                </div>
                                <div class="form-group" style="margin-bottom:16px;">
                                    <label>Prix de vente unitaire *</label>
                                    <input type="number" id="newPrixVente" min="0" step="0.01" required style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;">
                                </div>
                            </div>
                            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
                                <div class="form-group" style="margin-bottom:16px;">
                                    <label>Quantité initiale *</label>
                                    <input type="number" id="newStockQuantite" min="0" value="0" required style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;">
                                </div>
                                <div class="form-group" style="margin-bottom:16px;">
                                    <label>Seuil d'alerte du stock</label>
                                    <input type="number" id="newStockAlert" min="0" value="10" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;">
                                </div>
                            </div>
                            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
                                <div class="form-group" style="margin-bottom:16px;">
                                    <label>Date d'entrée</label>
                                    <input type="date" id="newDateEntree" value="${new Date().toISOString().split('T')[0]}" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;">
                                </div>
                                <div class="form-group" style="margin-bottom:16px;">
                                    <label>Date d'expiration (facultative)</label>
                                    <input type="date" id="newDateExpiration" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;">
                                </div>
                            </div>
                            <div class="form-group" style="margin-bottom:16px;">
                                <label>Photo du produit (facultative)</label>
                                <input type="file" id="newProductPhoto" accept="image/*" style="width:100%;padding:8px;border:1px solid #ddd;border-radius:8px;">
                            </div>
                            ${profileFieldsHtml}
                            <h4 style="margin-top:22px;margin-bottom:12px;color:#2563eb;border-bottom:2px solid #e5e7eb;padding-bottom:8px;">Informations du premier lot</h4>
                            <div class="form-group" style="margin-bottom:16px;">
                                <label>Numéro de lot (facultatif)</label>
                                <input type="text" id="newStockLotNumber" placeholder="Généré automatiquement si vide" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;">
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button class="close-modal btn-secondary" style="padding:10px 20px;margin-right:8px;">Annuler</button>
                        <button id="saveNewProductBtn" class="btn-primary" style="padding:10px 20px;">Créer le produit</button>
                    </div>
                </div>
            </div>`;

        const modalContainer = document.getElementById('modalContainer');
        modalContainer.innerHTML = modalHtml;
        document.querySelectorAll('.close-modal').forEach(btn => btn.addEventListener('click', () => { modalContainer.innerHTML = ''; }));

        document.getElementById('saveNewProductBtn').addEventListener('click', async () => {
            const nom = document.getElementById('newNom').value.trim();
            const prixAchat = parseFloat(document.getElementById('newPrixAchat').value);
            const prixVente = parseFloat(document.getElementById('newPrixVente').value);
            const dateEntree = document.getElementById('newDateEntree').value;
            const dateExpiration = document.getElementById('newDateExpiration').value;
            const stockQuantite = parseInt(document.getElementById('newStockQuantite').value, 10);
            const seuilAlerte = parseInt(document.getElementById('newStockAlert').value, 10) || 0;
            const lotNumber = document.getElementById('newStockLotNumber').value.trim() || `LOT${Date.now()}`;
            const photoFile = document.getElementById('newProductPhoto').files[0];

            if (!nom || !Number.isFinite(prixAchat) || prixAchat < 0 || !Number.isFinite(prixVente) || prixVente < 0 || !Number.isInteger(stockQuantite) || stockQuantite < 0) {
                Utils.showToast('Vérifiez le nom, les prix et la quantité du produit.', 'error');
                return;
            }
            if (await Database.products.isMedocExists(nom)) {
                Utils.showToast('Un produit portant ce nom existe déjà.', 'error');
                return;
            }

            const saveProduct = async (photoData) => {
                const transactionKeys=['upharma_products','upharma_stock','upharma_mouvements'];
                const snapshot={}; transactionKeys.forEach(k=>snapshot[k]=localStorage.getItem(k));
                try {
                    const customFields = window.WIDEConfig ? WIDEConfig.collectProductFields(document.getElementById('newProductForm')) : {};
                    const product = {
                        nom, date_entree: dateEntree || new Date().toISOString().slice(0, 10),
                        date_dexpiration: dateExpiration || '', prix_achat: prixAchat, prix_vente: prixVente,
                        quantite: 0, seuil_alerte: seuilAlerte, photo: photoData || '', customFields,
                        ...customFields
                    };
                    // Insertion directe : évite l'ancien ajout automatique et erroné de 100 unités.
                    const added = await Database.products.add(product);
                    const productId = added.id;
                    if (stockQuantite > 0) {
                        await Database.stock.add({ productId, produit_id:productId, lotNumber, quantity:stockQuantite, qte:stockQuantite, costPrice:prixAchat, expiryDate:dateExpiration || null });
                        await Database.products.update(productId,{quantite:stockQuantite});
                        await Database.mouvements.add({designation:nom,qte:stockQuantite,pu:prixAchat,pv:prixVente,typ:'entree',produit_id:productId,date:new Date().toISOString(),lotNumber,expiryDate:dateExpiration||null});
                    }
                    ProductsModule.allMedocsForPreview = await Database.products.getMedocsForListPreview();
                    ProductsModule.totalItems = ProductsModule.allMedocsForPreview.length;
                    ProductsModule.totalPages = Math.ceil(ProductsModule.totalItems / ProductsModule.itemsPerPage) || 1;
                    modalContainer.innerHTML = '';
                    ProductsModule.updateTable();
                    Utils.showToast('Produit créé avec succès.', 'success');
                    if (window.NotificationsModule) NotificationsModule.refreshBadge();
                } catch (error) {
                    for(const key of transactionKeys){try{if(snapshot[key]===null)localStorage.removeItem(key);else localStorage.setItem(key,snapshot[key]);}catch(restoreError){console.error('Rollback création produit',restoreError);}}
                    console.error('Erreur création produit WIDE:', error);
                    Utils.showToast('Création annulée : ' + error.message, 'error');
                }
            };

            if (photoFile) {
                if (!photoFile.type.startsWith('image/')) { Utils.showToast('Le fichier choisi doit être une image.', 'error'); return; }
                const reader = new FileReader();
                reader.onload = () => saveProduct(reader.result);
                reader.onerror = () => Utils.showToast('Lecture de la photo impossible.', 'error');
                reader.readAsDataURL(photoFile);
            } else {
                await saveProduct('');
            }
        });
    },

    // ═══════════════════════════════════════════════════════════════
    // ENTRÉE DE STOCK : une réception par lot, avec prix et dates
    // ═══════════════════════════════════════════════════════════════
    showStockEntryModal: async () => {
        const products = await Database.products.getAll();
        const options = products.map(p => `<option value="${p.id}" data-cost="${Number(p.prix_achat || 0)}" data-sale="${Number(p.prix_vente || 0)}">${String(p.nom || p.name || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}</option>`).join('');
        const today = new Date().toISOString().slice(0, 10);
        const modalContainer = document.getElementById('modalContainer');
        modalContainer.innerHTML = `
            <div class="modal-overlay" style="z-index:1000;">
                <div class="modal-content" style="max-width:620px;max-height:90vh;overflow-y:auto;">
                    <div class="modal-header"><h3><i class="fas fa-truck-loading" style="color:#f59e0b;"></i> Entrée de stock</h3><button class="close-modal" id="closeStockEntryBtn">&times;</button></div>
                    <div class="modal-body">
                        <form id="wideStockEntryForm">
                            <div class="form-group" style="margin-bottom:14px;"><label>Produit *</label><select id="stockEntryProduct" required style="width:100%;padding:11px;border:1px solid #ddd;border-radius:8px;"><option value="">Sélectionner un produit</option>${options}</select></div>
                            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
                                <div class="form-group"><label>Quantité reçue *</label><input id="stockEntryQuantity" type="number" min="1" step="1" required value="1" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;"></div>
                                <div class="form-group"><label>Numéro de lot</label><input id="stockEntryLot" type="text" placeholder="Facultatif" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;"></div>
                            </div>
                            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
                                <div class="form-group"><label>Prix d'achat unitaire *</label><input id="stockEntryCost" type="number" min="0" step="0.01" required style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;"></div>
                                <div class="form-group"><label>Prix de vente unitaire *</label><input id="stockEntrySale" type="number" min="0" step="0.01" required style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;"></div>
                            </div>
                            <div style="background:var(--gray-100);border-radius:10px;padding:13px;margin:8px 0 16px;display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                                <div><small style="color:var(--gray-500);">Valeur d'achat reçue</small><strong id="stockEntryTotalCost" style="display:block;">0</strong></div>
                                <div><small style="color:var(--gray-500);">Gain estimé</small><strong id="stockEntryEstimatedGain" style="display:block;color:#16a34a;">0</strong></div>
                            </div>
                            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
                                <div class="form-group"><label>Date d'entrée *</label><input id="stockEntryDate" type="date" required value="${today}" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;"></div>
                                <div class="form-group"><label>Date d'expiration</label><input id="stockEntryExpiry" type="date" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;"></div>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer"><button class="btn-secondary" id="cancelStockEntryBtn">Annuler</button><button class="btn-primary" id="saveStockEntryBtn"><i class="fas fa-save"></i> Enregistrer l'entrée</button></div>
                </div>
            </div>`;

        const close = () => { modalContainer.innerHTML = ''; };
        document.getElementById('closeStockEntryBtn').addEventListener('click', close);
        document.getElementById('cancelStockEntryBtn').addEventListener('click', close);
        const recalculate = () => {
            const qty = Math.max(0, Number(document.getElementById('stockEntryQuantity').value) || 0);
            const cost = Math.max(0, Number(document.getElementById('stockEntryCost').value) || 0);
            const sale = Math.max(0, Number(document.getElementById('stockEntrySale').value) || 0);
            document.getElementById('stockEntryTotalCost').textContent = Utils.formatMoney(qty * cost);
            const gain = qty * (sale - cost);
            const gainEl = document.getElementById('stockEntryEstimatedGain');
            gainEl.textContent = (gain >= 0 ? '+' : '') + Utils.formatMoney(gain);
            gainEl.style.color = gain >= 0 ? '#16a34a' : '#dc2626';
        };
        ['stockEntryQuantity','stockEntryCost','stockEntrySale'].forEach(id => document.getElementById(id).addEventListener('input', recalculate));
        document.getElementById('stockEntryProduct').addEventListener('change', e => {
            const option = e.target.selectedOptions[0];
            if (option && option.value) {
                document.getElementById('stockEntryCost').value = option.dataset.cost || '';
                document.getElementById('stockEntrySale').value = option.dataset.sale || '';
                recalculate();
            }
        });
        document.getElementById('saveStockEntryBtn').addEventListener('click', async () => {
            const productId = document.getElementById('stockEntryProduct').value;
            const quantity = Number(document.getElementById('stockEntryQuantity').value);
            const costPrice = Number(document.getElementById('stockEntryCost').value);
            const salePrice = Number(document.getElementById('stockEntrySale').value);
            const entryDate = document.getElementById('stockEntryDate').value;
            const expiryDate = document.getElementById('stockEntryExpiry').value || null;
            const lotNumber = document.getElementById('stockEntryLot').value.trim() || `LOT${Date.now()}`;
            if (!productId || !Number.isInteger(quantity) || quantity <= 0 || !Number.isFinite(costPrice) || costPrice < 0 || !Number.isFinite(salePrice) || salePrice < 0 || !entryDate) {
                Utils.showToast("Vérifiez le produit, la quantité, les prix et la date d'entrée.", 'error');
                return;
            }
            if (expiryDate && expiryDate < entryDate) {
                Utils.showToast("La date d'expiration ne peut pas précéder la date d'entrée.", 'error');
                return;
            }
            try {
                const product = await Database.products.getById(productId);
                if (!product) throw new Error('Produit introuvable');
                await Database.stock.add({
                    productId, produit_id:productId, lotNumber, quantity, qte:quantity, costPrice, salePrice,
                    entryDate, expiryDate
                });
                await Database.products.update(productId, {
                    prix_achat: costPrice,
                    prix_vente: salePrice,
                    quantite: (Number(product.quantite) || 0) + quantity,
                    date_derniere_entree: entryDate,
                    date_dexpiration: expiryDate || product.date_dexpiration || ''
                });
                await Database.mouvements.add({
                    designation: product.nom || product.name || '', qte: quantity,
                    pu: costPrice, pv: salePrice, typ: 'entree', produit_id: productId,
                    date: entryDate, lotNumber, expiryDate
                });
                close();
                ProductsModule.allMedocsForPreview = await Database.products.getMedocsForListPreview();
                ProductsModule.totalItems = ProductsModule.allMedocsForPreview.length;
                ProductsModule.totalPages = Math.ceil(ProductsModule.totalItems / ProductsModule.itemsPerPage) || 1;
                await ProductsModule.updateTable();
                Utils.showToast('Entrée de stock enregistrée avec succès.', 'success');
                if (window.NotificationsModule) NotificationsModule.refreshBadge();
            } catch (error) {
                console.error('Erreur entrée de stock WIDE:', error);
                Utils.showToast('Erreur lors de l’entrée de stock : ' + error.message, 'error');
            }
        });
        recalculate();
    }
};

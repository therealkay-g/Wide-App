// ==========================================
// MODULE ADMINISTRATION - VERSION SOMBRE UNIQUEMENT
// ==========================================

const AdminModule = {
    currentTab: 'users',
    
    defaultRoles: [
        { name: 'admin', label: 'Administrateur' },
        { name: 'manager', label: 'Gérant' },
        { name: 'cashier', label: 'Caissier' }
    ],
    
    render: async (container) => {
        const html = `
            <div class="admin-container">
                <div class="admin-tabs" style="display: flex; flex-wrap: wrap; gap: 8px; background: var(--gray-100); border-radius: 20px; padding: 8px; margin-bottom: 24px;">
                    <button class="admin-tab ${AdminModule.currentTab === 'users' ? 'active' : ''}" data-tab="users">
                        <i class="fas fa-users"></i> Utilisateurs
                    </button>
                    <button class="admin-tab ${AdminModule.currentTab === 'categories' ? 'active' : ''}" data-tab="categories">
                        <i class="fas fa-tags"></i> Catégories
                    </button>
                    <button class="admin-tab ${AdminModule.currentTab === 'exchange' ? 'active' : ''}" data-tab="exchange">
                        <i class="fas fa-exchange-alt"></i> Taux de change
                    </button>
                    <button class="admin-tab ${AdminModule.currentTab === 'settings' ? 'active' : ''}" data-tab="settings">
                        <i class="fas fa-cog"></i> Paramètres
                    </button>
                    <button class="admin-tab ${AdminModule.currentTab === 'printers' ? 'active' : ''}" data-tab="printers">
                        <i class="fas fa-print"></i> Imprimantes
                    </button>
                    <button class="admin-tab ${AdminModule.currentTab === 'migration' ? 'active' : ''}" data-tab="migration">
                        <i class="fas fa-cloud-upload-alt"></i> Migration Supabase
                    </button>
                    <button class="admin-tab ${AdminModule.currentTab === 'backup' ? 'active' : ''}" data-tab="backup">
                        <i class="fas fa-database"></i> Sauvegarde
                    </button>
                </div>
                
                <div id="adminContent">
                    ${await AdminModule.loadTab(AdminModule.currentTab)}
                </div>
            </div>
        `;
        
        container.innerHTML = html;
        
        if (!document.getElementById('admin-styles')) {
            const style = document.createElement('style');
            style.id = 'admin-styles';
            style.textContent = `
                .admin-tab {
                    padding: 12px 24px;
                    border: none;
                    background: transparent;
                    border-radius: 12px;
                    cursor: pointer;
                    font-weight: 500;
                    transition: all 0.3s;
                    color: var(--gray-600);
                }
                .admin-tab:hover {
                    background: var(--gray-200);
                }
                .admin-tab.active {
                    background: var(--primary-500);
                    color: #1a1a1a;
                }
            `;
            document.head.appendChild(style);
        }
        
        document.querySelectorAll('.admin-tab').forEach(tab => {
            tab.addEventListener('click', async (e) => {
                const tabName = tab.dataset.tab;
                AdminModule.currentTab = tabName;
                
                document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                
                const content = await AdminModule.loadTab(tabName);
                const adminContent = document.getElementById('adminContent');
                adminContent.innerHTML = content;
                if (tabName === 'printers' && window.PrintersModule) {
                    await PrintersModule.render(adminContent);
                }
                if (tabName === 'migration') {
                    await AdminModule.bindMigrationTab();
                }
            });
        });
        if (AdminModule.currentTab === 'printers' && window.PrintersModule) {
            await PrintersModule.render(document.getElementById('adminContent'));
        } else if (AdminModule.currentTab === 'migration') {
            await AdminModule.bindMigrationTab();
        }
    },
    
    loadTab: async (tab) => {
        switch (tab) {
            case 'users': return await AdminModule.usersTab();
            case 'categories': return await AdminModule.categoriesTab();
            case 'exchange': return await AdminModule.exchangeTab();
            case 'settings': return await AdminModule.settingsTab();
            case 'printers': return '<div id="printersTabHost">Chargement des imprimantes...</div>';
            case 'migration': return await AdminModule.migrationTab();
            case 'backup': return await AdminModule.backupTab();
            default: return await AdminModule.usersTab();
        }
    },

    migrationTab: async () => {
        const audit = window.MigrationService ? await MigrationService.auditLocalData() : { localStorage: {}, totalRecords: 0, indexedDB: [] };
        const rows = Object.entries(audit.localStorage || {}).map(([k, v]) => `<tr><td><code>${k}</code></td><td><strong>${v}</strong></td></tr>`).join('');
        return `
            <div style="background: var(--gray-50); border-radius: 20px; padding: 24px; border: 1px solid var(--gray-200);">
                <h2 style="margin-top:0;color:var(--gray-800);">Migration des données locales vers Supabase</h2>
                <p style="color:var(--gray-500);">Audit des anciennes données <code>localStorage</code> (${audit.totalRecords} enregistrements détectés) et bases IndexedDB (${(audit.indexedDB || []).length}). Les données locales ne sont jamais supprimées automatiquement.</p>
                <div style="display:flex;gap:12px;flex-wrap:wrap;margin:16px 0;">
                    <button id="exportPreMigrationBtn" class="btn-secondary"><i class="fas fa-download"></i> 1. Sauvegarder avant migration (JSON)</button>
                    <button id="runMigrationBtn" class="btn-primary"><i class="fas fa-cloud-upload-alt"></i> 2. Migrer vers Supabase</button>
                </div>
                <table class="data-table" style="margin-bottom:16px;"><thead><tr><th>Clé locale</th><th>Enregistrements</th></tr></thead><tbody>${rows}</tbody></table>
                <div id="migrationReportBox"></div>
            </div>
        `;
    },

    bindMigrationTab: async () => {
        document.getElementById('exportPreMigrationBtn')?.addEventListener('click', () => {
            if (!window.MigrationService) return;
            MigrationService.exportPreMigrationBackup();
            Utils.showToast('Sauvegarde pré-migration téléchargée.', 'success');
        });
        document.getElementById('runMigrationBtn')?.addEventListener('click', async () => {
            const box = document.getElementById('migrationReportBox');
            if (!window.MigrationService) return;
            if (box) box.innerHTML = '<p>Migration vers Supabase en cours...</p>';
            try {
                const rep = await MigrationService.migrateToSupabase();
                if (box) {
                    box.innerHTML = `<div style="padding:16px;border-radius:12px;background:var(--gray-100);border:1px solid var(--gray-200);">
                        <h4 style="margin-top:0;">Rapport de migration (${rep.integrityVerified ? 'Intégrité vérifiée' : 'Avec alertes'})</h4>
                        <pre style="white-space:pre-wrap;font-size:12px;">${JSON.stringify(rep, null, 2)}</pre>
                    </div>`;
                }
                Utils.showToast('Migration terminée.', rep.errors.length ? 'info' : 'success');
            } catch (e) {
                if (box) box.innerHTML = `<p style="color:#ef4444;">Erreur : ${e.message}</p>`;
                Utils.showToast('Erreur migration : ' + e.message, 'error');
            }
        });
    },

    getRoles: async () => {
        try {
            if (Database.roles && typeof Database.roles.toArray === 'function') {
                const roles = await Database.roles.toArray();
                return roles.length > 0 ? roles : AdminModule.defaultRoles;
            }
            return AdminModule.defaultRoles;
        } catch (e) {
            return AdminModule.defaultRoles;
        }
    },
    
    usersTab: async () => {
        const users = await Database.users.getAll();
        const roles = await AdminModule.getRoles();
        
        const html = `
            <div style="background: var(--gray-50); border-radius: 20px; padding: 24px; border: 1px solid var(--gray-200);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                    <h2 style="color: var(--gray-800);">Gestion des utilisateurs</h2>
                    <button id="newUserBtn" class="btn-primary">
                        <i class="fas fa-plus"></i> Nouvel utilisateur
                    </button>
                </div>
                
                <div class="table-container">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Nom d'utilisateur</th>
                                <th>Nom complet</th>
                                <th>Rôle</th>
                                <th>Statut</th>
                                <th>Date création</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${users.map(user => {
                                const role = roles.find(r => r.name === user.role);
                                return `
                                    <tr>
                                        <td><strong>${user.username}</strong></td>
                                        <td>${user.fullName || '-'}</td>
                                        <td>${role?.label || user.role}</td>
                                        <td>
                                            <span style="color: ${user.isActive ? '#10b981' : '#ef4444'}">
                                                ${user.isActive ? 'Actif' : 'Inactif'}
                                            </span>
                                        </td>
                                        <td>${user.createdAt ? Utils.formatDate(user.createdAt, 'date') : '-'}</td>
                                        <td>
                                            <button class="edit-user btn-secondary" data-id="${user.id}" style="padding: 4px 12px; margin-right: 8px;">
                                                <i class="fas fa-edit"></i>
                                            </button>
                                            ${user.role !== 'admin' ? `
                                                <button class="delete-user btn-danger" data-id="${user.id}" style="padding: 4px 12px;">
                                                    <i class="fas fa-trash"></i>
                                                </button>
                                            ` : ''}
                                        </td>
                                    </tr>
                                `;
                            }).join('')}
                            ${users.length === 0 ? '<tr><td colspan="6" style="text-align: center; color: var(--gray-500);">Aucun utilisateur</td></tr>' : ''}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        
        setTimeout(() => {
            document.getElementById('newUserBtn')?.addEventListener('click', () => AdminModule.showUserModal());
            document.querySelectorAll('.edit-user').forEach(btn => {
                btn.addEventListener('click', () => AdminModule.showUserModal(btn.dataset.id));
            });
            document.querySelectorAll('.delete-user').forEach(btn => {
                btn.addEventListener('click', async () => {
                    if (confirm('Voulez-vous vraiment supprimer cet utilisateur ?')) {
                        const id = Number(btn.dataset.id);
                        await Database.users.delete(id);
                        Utils.showToast('Utilisateur supprimé', 'success');
                        AdminModule.render(document.getElementById('pageContent'));
                    }
                });
            });
        }, 100);
        
        return html;
    },
    
    showUserModal: async (userId = null) => {
        let user = null;
        if (userId) {
            user = await Database.users.getById(userId);
        }
        
        const roles = await AdminModule.getRoles();
        
        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>${user ? 'Modifier' : 'Nouvel'} utilisateur</h3>
                        <button class="close-modal">&times;</button>
                    </div>
                    <div class="modal-body">
                        <form id="userForm">
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label style="color: var(--gray-800);">Nom d'utilisateur *</label>
                                <input type="text" id="userUsername" value="${user ? user.username : ''}" required style="width: 100%; padding: 10px; border: 1px solid var(--gray-200); border-radius: 8px; background: var(--gray-100); color: var(--gray-800);">
                            </div>
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label style="color: var(--gray-800);">Nom complet</label>
                                <input type="text" id="userFullName" value="${user ? user.fullName || '' : ''}" style="width: 100%; padding: 10px; border: 1px solid var(--gray-200); border-radius: 8px; background: var(--gray-100); color: var(--gray-800);">
                            </div>
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label style="color: var(--gray-800);">Mot de passe ${user ? '(laisser vide pour ne pas changer)' : '*'}</label>
                                <input type="password" id="userPassword" ${!user ? 'required' : ''} style="width: 100%; padding: 10px; border: 1px solid var(--gray-200); border-radius: 8px; background: var(--gray-100); color: var(--gray-800);">
                            </div>
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label style="color: var(--gray-800);">Rôle *</label>
                                <select id="userRoleSelect" required style="width: 100%; padding: 10px; border: 1px solid var(--gray-200); border-radius: 8px; background: var(--gray-100); color: var(--gray-800);">
                                    ${roles.map(role => `
                                        <option value="${role.name}" ${user && user.role === role.name ? 'selected' : ''}>
                                            ${role.label}
                                        </option>
                                    `).join('')}
                                </select>
                            </div>
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label style="color: var(--gray-800);">
                                    <input type="checkbox" id="userIsActive" ${user ? (user.isActive ? 'checked' : '') : 'checked'}>
                                    Utilisateur actif
                                </label>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button class="btn-secondary close-modal">Annuler</button>
                        <button class="btn-primary" id="saveUserBtn">${user ? 'Modifier' : 'Créer'}</button>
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
        
        document.getElementById('saveUserBtn').addEventListener('click', async () => {
            const username = document.getElementById('userUsername').value.trim();
            const password = document.getElementById('userPassword').value;
            const fullName = document.getElementById('userFullName').value.trim();
            const roleSelect = document.getElementById('userRoleSelect');
            const role = roleSelect ? roleSelect.value : '';
            const isActive = document.getElementById('userIsActive').checked;

            if (!username) {
                Utils.showToast('Veuillez entrer un nom d\'utilisateur', 'error');
                return;
            }

            if (!role) {
                Utils.showToast('Veuillez sélectionner un rôle', 'error');
                return;
            }

            if (!user && (!password || password.length < 8)) {
                Utils.showToast('Le mot de passe doit contenir au moins 8 caractères', 'error');
                return;
            }

            try {
                if (user) {
                    const userData = {
                        fullName: fullName || user.username,
                        role,
                        isActive
                    };
                    const result = await Database.users.update(user.id, userData);
                    if (!result) {
                        Utils.showToast('Erreur: utilisateur introuvable en base', 'error');
                        return;
                    }
                    const currentUser = Auth.getCurrentUser();
                    if (currentUser && String(currentUser.id) === String(user.id)) {
                        const updatedSession = { ...currentUser, ...userData };
                        localStorage.setItem(Auth.PROFILE_CACHE_KEY, JSON.stringify(updatedSession));
                    }
                    Utils.showToast('Utilisateur modifié avec succès', 'success');
                } else {
                    await Auth.createSecondaryUser({ username, password, fullName, role, isActive });
                    Utils.showToast('Utilisateur créé dans Supabase avec succès', 'success');
                }

                modalContainer.innerHTML = '';
                AdminModule.render(document.getElementById('pageContent'));
            } catch (error) {
                console.error('Erreur lors de la sauvegarde de l\'utilisateur:', error);
                Utils.showToast('Erreur lors de la sauvegarde: ' + error.message, 'error');
            }
        });
    },
    
    categoriesTab: async () => {
        const categories = await Database.categories.getAll();
        
        const html = `
            <div style="background: var(--gray-50); border-radius: 20px; padding: 24px; border: 1px solid var(--gray-200);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                    <h2 style="color: var(--gray-800);">Gestion des catégories</h2>
                    <button id="newCategoryBtn" class="btn-primary">
                        <i class="fas fa-plus"></i> Nouvelle catégorie
                    </button>
                </div>
                
                <div class="table-container">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Nom</th>
                                <th>Couleur</th>
                                <th>Nombre de produits</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="categoriesTableBody">
                            <tr><td colspan="4" style="text-align: center; color: var(--gray-500);">Chargement...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        
        setTimeout(async () => {
            const tbody = document.getElementById('categoriesTableBody');
            if (tbody) {
                let rows = '';
                for (const category of categories) {
                    let productsCount = 0;
                    try {
                        productsCount = await Database.products.where('categoryId').equals(category.id).count();
                    } catch (e) {
                        const allProducts = await Database.products.getAll();
                        productsCount = allProducts.filter(p => p.categoryId === category.id).length;
                    }
                    
                    rows += `
                        <tr>
                            <td><strong>${category.name}</strong></td>
                            <td><span style="display: inline-block; width: 30px; height: 30px; background: ${category.color || '#10b981'}; border-radius: 8px;"></span></td>
                            <td>${productsCount}</td>
                            <td>
                                <button class="edit-category btn-secondary" data-id="${category.id}" style="padding: 4px 12px; margin-right: 8px;">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button class="delete-category btn-danger" data-id="${category.id}" style="padding: 4px 12px;">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </td>
                        </tr>
                    `;
                }
                tbody.innerHTML = rows || '<tr><td colspan="4" style="text-align: center; color: var(--gray-500);">Aucune catégorie</td></tr>';
                
                document.getElementById('newCategoryBtn')?.addEventListener('click', () => AdminModule.showCategoryModal());
                document.querySelectorAll('.edit-category').forEach(btn => {
                    btn.addEventListener('click', () => AdminModule.showCategoryModal(btn.dataset.id));
                });
                document.querySelectorAll('.delete-category').forEach(btn => {
                    btn.addEventListener('click', async () => {
                        const id = Number(btn.dataset.id);
                        let productsCount = 0;
                        try {
                            productsCount = await Database.products.where('categoryId').equals(id).count();
                        } catch (e) {
                            const allProducts = await Database.products.getAll();
                            productsCount = allProducts.filter(p => p.categoryId === id).length;
                        }
                        
                        if (productsCount > 0) {
                            Utils.showToast('Impossible de supprimer: cette catégorie contient des produits', 'error');
                            return;
                        }
                        if (confirm('Voulez-vous vraiment supprimer cette catégorie ?')) {
                            await Database.categories.delete(id);
                            Utils.showToast('Catégorie supprimée', 'success');
                            AdminModule.render(document.getElementById('pageContent'));
                        }
                    });
                });
            }
        }, 100);
        
        return html;
    },
    
    showCategoryModal: async (categoryId = null) => {
        let category = null;
        if (categoryId) {
            category = await Database.categories.getById(Number(categoryId));
        }
        
        const modalHtml = `
            <div class="modal-overlay">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>${category ? 'Modifier' : 'Nouvelle'} catégorie</h3>
                        <button class="close-modal">&times;</button>
                    </div>
                    <div class="modal-body">
                        <form id="categoryForm">
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label style="color: var(--gray-800);">Nom de la catégorie *</label>
                                <input type="text" id="categoryName" value="${category ? category.name : ''}" required style="width: 100%; padding: 10px; border: 1px solid var(--gray-200); border-radius: 8px; background: var(--gray-100); color: var(--gray-800);">
                            </div>
                            <div class="form-group" style="margin-bottom: 16px;">
                                <label style="color: var(--gray-800);">Couleur</label>
                                <input type="color" id="categoryColor" value="${category ? category.color || '#10b981' : '#10b981'}" style="width: 100%; padding: 5px; border: 1px solid var(--gray-200); border-radius: 8px; background: var(--gray-100);">
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button class="btn-secondary close-modal">Annuler</button>
                        <button class="btn-primary" id="saveCategoryBtn">${category ? 'Modifier' : 'Créer'}</button>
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
        
        document.getElementById('saveCategoryBtn').addEventListener('click', async () => {
            const name = document.getElementById('categoryName').value;
            const color = document.getElementById('categoryColor').value;
            
            if (!name) {
                Utils.showToast('Veuillez entrer un nom de catégorie', 'error');
                return;
            }
            
            try {
                if (category) {
                    await Database.categories.update(category.id, { name, color });
                    Utils.showToast('Catégorie modifiée avec succès', 'success');
                } else {
                    await Database.categories.add({ name, color });
                    Utils.showToast('Catégorie créée avec succès', 'success');
                }
                
                modalContainer.innerHTML = '';
                AdminModule.render(document.getElementById('pageContent'));
            } catch (error) {
                console.error('Erreur lors de la sauvegarde de la catégorie:', error);
                Utils.showToast('Erreur lors de la sauvegarde', 'error');
            }
        });
    },
    
    exchangeTab: async () => {
        const settings = await Database.settings.getAll();
        const exchangeRate = settings.exchangeRate || 1;
        const lastUpdate = settings.exchangeRateUpdatedAt || settings.lastExchangeUpdate || new Date().toISOString();
        const mainCurrency = settings.mainCurrency === 'USD' ? 'USD' : 'CDF';
        
        const html = `
            <div style="background: var(--gray-50); border-radius: 20px; padding: 24px; border: 1px solid var(--gray-200);">
                <h2 style="color: var(--gray-800);">Taux de change</h2>
                <p style="color: var(--gray-500); margin-bottom: 24px;">Devise principale : ${mainCurrency} · 1 USD = ${exchangeRate} CDF</p>
                <div class="form-group" style="margin-bottom:16px">
                    <label style="color:var(--gray-800)">Devise principale</label>
                    <select id="mainCurrency" style="width:100%;padding:12px"><option value="CDF" ${mainCurrency==='CDF'?'selected':''}>CDF — Franc congolais</option><option value="USD" ${mainCurrency==='USD'?'selected':''}>USD — Dollar américain</option></select>
                </div>
                <p style="color: var(--gray-400); font-size: 12px; margin-bottom: 32px;">Dernière mise à jour: ${Utils.formatDate(lastUpdate)}</p>
                <p style="color:var(--gray-500);font-size:12px;margin-bottom:18px">Le taux est mémorisé sur chaque nouvelle vente. Les anciennes transactions ne sont pas recalculées. Les prix des produits et des lots existants ne sont pas convertis automatiquement lors d'un changement de devise.</p>
                
                <div style="background: var(--gray-100); border-radius: 16px; padding: 24px;">
                    <h3 style="margin-bottom: 16px; color: var(--gray-800);">Modifier le taux de change</h3>
                    <div class="form-group" style="margin-bottom: 16px;">
                        <label style="color: var(--gray-800);">Taux (USD → CDF)</label>
                        <input type="number" id="newExchangeRate" value="${exchangeRate}" step="1" style="width: 100%; padding: 12px; border: 1px solid var(--gray-200); border-radius: 8px; font-size: 16px; background: var(--gray-50); color: var(--gray-800);">
                        <small style="color: var(--gray-500);">Entrez le montant en CDF pour 1 USD</small>
                    </div>
                    <button id="updateExchangeBtn" class="btn-primary">
                        <i class="fas fa-save"></i> Mettre à jour
                    </button>
                </div>
            </div>
        `;
        
        setTimeout(() => {
            document.getElementById('updateExchangeBtn')?.addEventListener('click', async () => {
                const newRate = parseFloat(document.getElementById('newExchangeRate').value);
                if (isNaN(newRate) || newRate <= 0) {
                    Utils.showToast('Veuillez entrer un taux valide', 'error');
                    return;
                }
                
                const updatedAt = new Date().toISOString();
                await Database.settings.set('exchangeRate', newRate);
                await Database.settings.set('mainCurrency', document.getElementById('mainCurrency')?.value === 'USD' ? 'USD' : 'CDF');
                await Database.settings.set('exchangeRateUpdatedAt', updatedAt);
                await Database.settings.set('lastExchangeUpdate', updatedAt);
                window.appSettings = await Database.settings.getAll();
                Utils.showToast('Taux de change mis à jour', 'success');
                
                AdminModule.render(document.getElementById('pageContent'));
            });
        }, 100);
        
        return html;
    },
    
    settingsTab: async () => {
        const settings = await Database.settings.getAll();
        
        const html = `
            <div style="background: var(--gray-50); border-radius: 20px; padding: 24px; border: 1px solid var(--gray-200);">
                <h2 style="margin-bottom: 24px; color: var(--gray-800);">Paramètres du commerce</h2>
                <p style="color:var(--gray-500);margin-top:-12px;margin-bottom:20px;">Configurez WIDE selon votre activité commerciale.</p>
                <div class="form-group" style="margin-bottom:20px;">
                    <label style="color:var(--gray-800);">Type de commerce</label>
                    <select id="businessType" style="width:100%;padding:12px;border:1px solid var(--gray-200);border-radius:8px;background:var(--gray-100);color:var(--gray-800);">
                        <option value="general" ${(!settings.businessType || settings.businessType === 'general') ? 'selected' : ''}>Commerce général</option>
                        <option value="pharmacy" ${settings.businessType === 'pharmacy' ? 'selected' : ''}>Pharmacie</option>
                        <option value="computing" ${settings.businessType === 'computing' ? 'selected' : ''}>Boutique informatique</option>
                        <option value="clothing" ${settings.businessType === 'clothing' ? 'selected' : ''}>Magasin de vêtements</option>
                        <option value="food" ${settings.businessType === 'food' ? 'selected' : ''}>Commerce alimentaire</option>
                    </select>
                </div>
                
                <form id="settingsForm">
                    <div class="form-group" style="margin-bottom: 20px;">
                        <label style="color: var(--gray-800);">🏢 Nom du commerce</label>
                        <input type="text" id="pharmacyName" value="${settings.pharmacyName || ''}" style="width: 100%; padding: 12px; border: 1px solid var(--gray-200); border-radius: 8px; background: var(--gray-100); color: var(--gray-800);">
                    </div>
                    
                    <div class="form-group" style="margin-bottom: 20px;">
                        <label style="color: var(--gray-800);">📍 Adresse</label>
                        <textarea id="pharmacyAddress" rows="2" style="width: 100%; padding: 12px; border: 1px solid var(--gray-200); border-radius: 8px; background: var(--gray-100); color: var(--gray-800);">${settings.pharmacyAddress || ''}</textarea>
                    </div>
                    
                    <div class="form-group" style="margin-bottom: 20px;">
                        <label style="color: var(--gray-800);">📞 Téléphones</label>
                        <input type="text" id="pharmacyPhones" value="${settings.pharmacyPhones || ''}" placeholder="Ex: +243 81 000 00 00" style="width: 100%; padding: 12px; border: 1px solid var(--gray-200); border-radius: 8px; background: var(--gray-100); color: var(--gray-800);">
                    </div>

                    <div class="form-group" style="margin-bottom: 20px;">
                        <label style="color: var(--gray-800);">✉️ E-mail</label>
                        <input type="email" id="pharmacyEmail" value="${settings.pharmacyEmail || ''}" placeholder="contact@entreprise.cd" style="width: 100%; padding: 12px; border: 1px solid var(--gray-200); border-radius: 8px; background: var(--gray-100); color: var(--gray-800);">
                    </div>

                    <div class="form-group" style="margin-bottom: 20px;">
                        <label style="color: var(--gray-800);">RCCM</label>
                        <input type="text" id="pharmacyRCCM" value="${settings.pharmacyRCCM || ''}" placeholder="CD/KND/RCCM/24-B-00123" style="width: 100%; padding: 12px; border: 1px solid var(--gray-200); border-radius: 8px; background: var(--gray-100); color: var(--gray-800);">
                    </div>

                    <div class="form-group" style="margin-bottom: 20px;">
                        <label style="color: var(--gray-800);">Identification nationale (Id. Nat.)</label>
                        <input type="text" id="pharmacyIdNat" value="${settings.pharmacyIdNat || ''}" placeholder="01-F4300-N12345K" style="width: 100%; padding: 12px; border: 1px solid var(--gray-200); border-radius: 8px; background: var(--gray-100); color: var(--gray-800);">
                    </div>

                    <div class="form-group" style="margin-bottom: 20px;">
                        <label style="color: var(--gray-800);">N° Impôt</label>
                        <input type="text" id="pharmacyImpot" value="${settings.pharmacyImpot || ''}" placeholder="A2400123X" style="width: 100%; padding: 12px; border: 1px solid var(--gray-200); border-radius: 8px; background: var(--gray-100); color: var(--gray-800);">
                    </div>
                    
                    <div class="form-group" style="margin-bottom: 20px;">
                        <label style="color: var(--gray-800);">🖨️ Format d'impression</label>
                        <select id="printFormat" style="width: 100%; padding: 12px; border: 1px solid var(--gray-200); border-radius: 8px; background: var(--gray-100); color: var(--gray-800);">
                            <option value="80mm" ${settings.printFormat === '80mm' ? 'selected' : ''}>80mm (Ticket standard)</option>
                            <option value="58mm" ${settings.printFormat === '58mm' ? 'selected' : ''}>58mm (Petit ticket)</option>
                            <option value="A4" ${settings.printFormat === 'A4' ? 'selected' : ''}>A4 (Format papier)</option>
                        </select>
                    </div>
                    
                    <div class="form-group" style="margin-bottom: 20px;">
                        <label style="color: var(--gray-800);">⚠️ Alerte expiration (jours)</label>
                        <input type="number" id="alertExpiryDays" value="${settings.alertExpiryDays || 30}" style="width: 100%; padding: 12px; border: 1px solid var(--gray-200); border-radius: 8px; background: var(--gray-100); color: var(--gray-800);">
                    </div>
                    
                    <div class="form-group" style="margin-bottom: 20px;">
                        <label style="color: var(--gray-800);">📊 Seuil stock faible (quantité)</label>
                        <input type="number" id="alertLowStock" value="${settings.alertLowStock || 10}" style="width: 100%; padding: 12px; border: 1px solid var(--gray-200); border-radius: 8px; background: var(--gray-100); color: var(--gray-800);">
                    </div>
                    
                    <button type="submit" class="btn-primary">
                        <i class="fas fa-save"></i> Enregistrer les paramètres
                    </button>
                </form>
            </div>
        `;
        
        setTimeout(() => {
            document.getElementById('settingsForm')?.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                await Database.settings.set('pharmacyName', document.getElementById('pharmacyName').value);
                await Database.settings.set('businessType', document.getElementById('businessType').value);
                await Database.settings.set('pharmacyAddress', document.getElementById('pharmacyAddress').value);
                await Database.settings.set('pharmacyPhones', document.getElementById('pharmacyPhones').value);
                await Database.settings.set('pharmacyEmail', document.getElementById('pharmacyEmail').value.trim());
                await Database.settings.set('pharmacyRCCM', document.getElementById('pharmacyRCCM').value.trim());
                await Database.settings.set('pharmacyIdNat', document.getElementById('pharmacyIdNat').value.trim());
                await Database.settings.set('pharmacyImpot', document.getElementById('pharmacyImpot').value.trim());
                await Database.settings.set('printFormat', document.getElementById('printFormat').value);
                await Database.settings.set('alertExpiryDays', parseInt(document.getElementById('alertExpiryDays').value));
                await Database.settings.set('alertLowStock', parseInt(document.getElementById('alertLowStock').value));
                window.appSettings = await Database.settings.getAll();
                
                Utils.showToast('Paramètres enregistrés avec succès', 'success');
            });
        }, 100);
        
        return html;
    },
    
    backupTab: async () => {
        const html = `
            <div style="background: var(--gray-50); border-radius: 20px; padding: 24px; border: 1px solid var(--gray-200);">
                <h2 style="margin-bottom: 24px; color: var(--gray-800);">Sauvegarde et restauration</h2>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px;">
                    <div style="background: var(--gray-100); border-radius: 16px; padding: 24px;">
                        <i class="fas fa-download" style="font-size: 32px; color: var(--primary-500); margin-bottom: 16px;"></i>
                        <h3 style="color: var(--gray-800);">Exporter les données</h3>
                        <p style="color: var(--gray-500); margin: 12px 0;">Téléchargez toutes vos données au format JSON.</p>
                        <button id="exportBackupBtn" class="btn-primary">
                            <i class="fas fa-download"></i> Exporter
                        </button>
                    </div>
                    
                    <div style="background: var(--gray-100); border-radius: 16px; padding: 24px;">
                        <i class="fas fa-upload" style="font-size: 32px; color: var(--warning-500); margin-bottom: 16px;"></i>
                        <h3 style="color: var(--gray-800);">Importer des données</h3>
                        <p style="color: var(--gray-500); margin: 12px 0;">Restaurez vos données à partir d'un fichier JSON.</p>
                        <input type="file" id="importFile" accept=".json" style="margin: 12px 0; color: var(--gray-800);">
                        <button id="importBackupBtn" class="btn-secondary">
                            <i class="fas fa-upload"></i> Importer
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        setTimeout(() => {
            document.getElementById('exportBackupBtn')?.addEventListener('click', async () => {
                const stores = ['users', 'roles', 'products', 'categories', 'stock', 'clients', 'sales', 'saleItems', 'mouvements', 'mouvementFacture', 'settings'];
                const backup = {};
                for (const store of stores) {
                    if (Database[store] && typeof Database[store].toArray === 'function') {
                        backup[store] = await Database[store].toArray();
                    }
                }
                const dataStr = JSON.stringify(backup, null, 2);
                const blob = new Blob([dataStr], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `wide_backup_${new Date().toISOString().split('T')[0]}.json`;
                a.click();
                URL.revokeObjectURL(url);
                Utils.showToast('Sauvegarde exportée avec succès', 'success');
            });
            
            document.getElementById('importBackupBtn')?.addEventListener('click', async () => {
                const fileInput = document.getElementById('importFile');
                const file = fileInput.files[0];
                if (!file) {
                    Utils.showToast('Veuillez sélectionner un fichier', 'error');
                    return;
                }
                const reader = new FileReader();
                reader.onload = async (e) => {
                    try {
                        const backup = JSON.parse(e.target.result);
                        if (confirm('L\'importation remplacera toutes les données existantes. Continuer ?')) {
                            for (const [storeName, data] of Object.entries(backup)) {
                                const targetName = storeName === 'stockBatches' ? 'stock' : storeName;
                                const store = Database[targetName];
                                if (store && Array.isArray(data)) {
                                    await store.clear();
                                    if (data.length > 0 && typeof store.bulkAdd === 'function') {
                                        await store.bulkAdd(data);
                                    }
                                }
                            }
                            Utils.showToast('Données importées avec succès', 'success');
                            setTimeout(() => location.reload(), 1500);
                        }
                    } catch (error) {
                        Utils.showToast('Fichier invalide', 'error');
                    }
                };
                reader.readAsText(file);
            });
        }, 100);
        
        return html;
    }
};

window.AdminModule = AdminModule;
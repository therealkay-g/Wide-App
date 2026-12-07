// ==========================================
// APPLICATION PRINCIPALE
// ==========================================

let currentPage = 'dashboard';

// Initialisation
document.addEventListener('DOMContentLoaded', async () => {
    // Vérifier authentification
    if (!Auth.requireAuth()) return;
    
    // Initialiser la base de données
    await Database.init();
    
    // Charger les rôles (avec gestion d'erreur)
    try {
        await Auth.loadRoles();
    } catch (error) {
        console.warn('Impossible de charger les rôles:', error);
    }
    
    // Charger les paramètres
    const settings = await Database.settings.getAll();
    window.appSettings = settings;
    
    // Mettre à jour l'UI utilisateur
    const user = Auth.getCurrentUser();
    updateUserUI(user);
    
    // Initialiser la page actuelle
    loadPage(currentPage);
    
    // Gestionnaires d'événements
    setupEventListeners();
    
    // Mettre à jour le badge des notifications
    try {
        var notifCount = await NotificationsModule.getCount();
        NotificationsModule._updateSidebarBadge(notifCount);
    } catch(e) { console.warn('Notifications badge:', e); }
    
    // Vérifier le mode hors-ligne
    checkOnlineStatus();
});

// Mettre à jour l'interface utilisateur
function updateUserUI(user) {
    const avatar = document.getElementById('userAvatar');
    const userName = document.getElementById('userName');
    const userRole = document.getElementById('userRole');
    
    if (avatar) avatar.textContent = user && (user.fullName || user.username) ? (user.fullName || user.username)[0].toUpperCase() : 'U';
    if (userName) userName.textContent = user ? (user.fullName || user.username) : 'Utilisateur';
    if (userRole) userRole.textContent = user ? getRoleLabel(user.role) : '';
}

function getRoleLabel(role) {
    const roles = {
        'admin': 'Administrateur',
        'manager': 'Manager',
        'cashier': 'Caissier'
    };
    return roles[role] || role;
}

// Configurer les événements
function setupEventListeners() {
    // Navigation et filtrage des pages selon les permissions du rôle.
    document.querySelectorAll('.nav-item').forEach(item => {
        const page = item.dataset.page;
        if (page && !Auth.hasPermission(page)) item.style.display = 'none';
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const page = item.dataset.page;
            if (page) {
                loadPage(page);
            }
        });
    });
    
    // Mobile menu
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const sidebar = document.getElementById('sidebar');
    if (mobileMenuBtn && sidebar && !document.body.classList.contains('flexypos')) {
        mobileMenuBtn.addEventListener('click', () => {
            sidebar.classList.toggle('open');
        });
    }
    
    // Déconnexion
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            Auth.logout();
        });
    }
    
    // Fermer sidebar sur mobile quand on clique sur un lien
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => {
            if (sidebar && window.innerWidth <= 768 && !document.body.classList.contains('flexypos')) {
                sidebar.classList.remove('open');
            }
        });
    });
}

// Charger une page
async function loadPage(pageName) {
    if (!Auth.hasPermission(pageName)) {
        const content = document.getElementById('pageContent');
        if (content) content.innerHTML = '<div class="error-message">Accès non autorisé pour votre rôle.</div>';
        return false;
    }
    currentPage = pageName;
    
    // Mettre à jour l'élément actif dans la sidebar
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.page === pageName) {
            item.classList.add('active');
        }
    });
    
    // Mettre à jour le titre
    const pageTitles = {
        'dashboard': 'Tableau de bord',
        'sales': 'Ventes',
        'credits': 'Ventes à crédit',
        'products': 'Produits',
        'stock': 'Gestion du stock',
        'clients': 'Clients',
        'reports': 'Rapports',
        'notifications': 'Notifications',
        'printers': 'Imprimantes',
        'admin': 'Administration'
    };
    const titleElement = document.getElementById('pageTitle');
    if (titleElement) titleElement.textContent = pageTitles[pageName] || pageName;
    
    // Charger le contenu
    const content = document.getElementById('pageContent');
    content.innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner fa-pulse"></i> Chargement...</div>';
    
    try {
        switch (pageName) {
            case 'dashboard':
                await DashboardModule.render(content);
                break;
            case 'sales':
                await SalesModule.render(content);
                break;
            case 'credits':
                await CreditsModule.render(content);
                break;
            case 'products':
                await ProductsModule.render(content);
                break;
            case 'stock':
                await StockModule.render(content);
                break;

            case 'clients':
                await ClientsModule.render(content);
                break;
            case 'reports':
                await ReportsModule.render(content);
                break;
            case 'admin':
                await AdminModule.render(content);
                break;
            case 'notifications':
                await NotificationsModule.render(content);
                break;
            case 'printers':
                await PrintersModule.render(content);
                break;
            default:
                content.innerHTML = '<div class="error-message">Page non trouvée</div>';
        }
    } catch (error) {
        console.error('Error loading page:', error);
        content.innerHTML = '<div class="error-message">Erreur de chargement</div>';
    }
}

// Vérifier la connexion en ligne (mode en ligne exclusif Supabase)
function checkOnlineStatus() {
    const statusElement = document.getElementById('offlineStatus');
    if (!statusElement) return;
    
    const updateStatus = (online) => {
        const isOnline = typeof online === 'boolean' ? online : navigator.onLine;
        if (isOnline) {
            statusElement.innerHTML = '<i class="fas fa-cloud"></i><span>Connecté à Supabase</span>';
            statusElement.classList.remove('offline');
        } else {
            statusElement.innerHTML = '<i class="fas fa-exclamation-triangle"></i><span>Hors connexion — Opérations bloquées</span>';
            statusElement.classList.add('offline');
        }
    };
    
    window.addEventListener('online', () => updateStatus(true));
    window.addEventListener('offline', () => updateStatus(false));
    if (window.SupabaseClient) {
        SupabaseClient.onConnectionChange((ok) => updateStatus(ok));
    }
    updateStatus(navigator.onLine);
}

// Exposer globalement
window.loadPage = loadPage;
window.currentUser = Auth.getCurrentUser();
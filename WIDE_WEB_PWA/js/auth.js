// ============================================================================
// WIDE V3 — Authentification Supabase Auth + Profils & Permissions (Online-Only)
// ============================================================================
let currentUser = null;

const Auth = {
    PROFILE_CACHE_KEY: 'wide_v3_profile',

    _normalizeEmail(identifier) {
        const val = String(identifier || '').trim();
        if (!val) return '';
        if (val.includes('@')) return val;
        const clean = val.toLowerCase().replace(/[^a-z0-9._-]/g, '');
        if (clean.length < 2) {
            throw new Error("Le nom d'utilisateur doit contenir au moins 2 lettres ou chiffres.");
        }
        return `${clean}@widepos.app`;
    },

    async _fetchProfile() {
        const session = SupabaseClient.getSession();
        if (!session || !session.user || !session.user.id) return null;
        const rows = await SupabaseClient.select('profiles', `id=eq.${session.user.id}&select=*`);
        const prof = Array.isArray(rows) ? rows[0] : null;
        if (!prof || prof.is_active === false) return null;
        const userObj = {
            id: prof.id,
            company_id: prof.company_id,
            username: prof.username,
            email: session.user.email || '',
            fullName: prof.full_name || prof.username,
            role: prof.role,
            isActive: prof.is_active
        };
        currentUser = userObj;
        localStorage.setItem(Auth.PROFILE_CACHE_KEY, JSON.stringify(userObj));
        return userObj;
    },

    async hasAdminUser() {
        if (!SupabaseClient.isConfigured()) return true;
        try {
            const session = SupabaseClient.getSession();
            if (!session) return true;
            const prof = await Auth._fetchProfile();
            return Boolean(prof);
        } catch (_) {
            return true;
        }
    },

    async createFirstAdmin(emailOrUsername, password, fullName, companyName) {
        if (!SupabaseClient.isConfigured()) {
            throw new Error('Veuillez d’abord configurer l’URL et la clé publique Supabase.');
        }
        const email = Auth._normalizeEmail(emailOrUsername);
        const pass = String(password || '');
        if (pass.length < 8) throw new Error('Le mot de passe doit contenir au moins 8 caractères.');
        const username = String(emailOrUsername || '').split('@')[0].trim() || 'admin';

        const signUpRes = await SupabaseClient.auth.signUp(email, pass, { username, full_name: fullName || username });
        if (!signUpRes || !signUpRes.access_token) {
            throw new Error('Compte créé, mais Supabase demande une confirmation par e-mail. Dans votre Dashboard Supabase (Authentication → Providers → Email), désactivez « Confirm email » pour utiliser des identifiants sans @.');
        }

        await SupabaseClient.rpc('bootstrap_company_admin', {
            p_company_name: companyName || 'Mon Commerce WIDE',
            p_username: username,
            p_full_name: fullName || username
        });

        return await Auth._fetchProfile();
    },

    async createSecondaryUser({ username, password, fullName, role, isActive }) {
        const current = Auth.getCurrentUser();
        if (!current || current.role !== 'admin' || !current.company_id) {
            throw new Error('Seul un administrateur connecté peut créer un utilisateur.');
        }
        const env = window.WIDE_ENV;
        if (!env || !env.isConfigured()) throw new Error('Supabase non configuré.');
        const email = Auth._normalizeEmail(username);
        const res = await fetch(`${env.SUPABASE_URL}/auth/v1/signup`, {
            method: 'POST',
            headers: { 'apikey': env.SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password: String(password || ''), data: { username, full_name: fullName || username } })
        });
        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.msg || data.error_description || data.message || `Erreur création utilisateur (${res.status})`);
        }
        const newUserId = data.user?.id || data.id;
        if (!newUserId) {
            throw new Error('Identifiant utilisateur Supabase non retourné.');
        }
        const cleanUsername = String(username || '').split('@')[0].trim();
        await SupabaseClient.insert('profiles', {
            id: newUserId,
            company_id: current.company_id,
            username: cleanUsername,
            full_name: fullName || cleanUsername,
            role: role || 'cashier',
            is_active: isActive !== false
        });
        return { id: newUserId, username: cleanUsername, fullName: fullName || cleanUsername, role, isActive };
    },

    async login(emailOrUsername, password) {
        if (!SupabaseClient.isConfigured()) {
            throw new Error('Supabase non configuré. Cliquez sur « Configurer Supabase ».');
        }
        const email = Auth._normalizeEmail(emailOrUsername);
        await SupabaseClient.auth.signInWithPassword(email, String(password || ''));
        const prof = await Auth._fetchProfile();
        if (!prof) {
            await SupabaseClient.auth.signOut();
            throw new Error('Profil utilisateur introuvable ou désactivé dans Supabase.');
        }
        return prof;
    },

    async logout() {
        currentUser = null;
        localStorage.removeItem(Auth.PROFILE_CACHE_KEY);
        if (window.SupabaseClient) {
            await SupabaseClient.auth.signOut();
        }
        window.location.href = './index.html';
    },

    getCurrentUser() {
        if (!currentUser) {
            try {
                const session = window.SupabaseClient ? SupabaseClient.getSession() : null;
                if (!session || !session.access_token) {
                    localStorage.removeItem(Auth.PROFILE_CACHE_KEY);
                    return null;
                }
                const stored = JSON.parse(localStorage.getItem(Auth.PROFILE_CACHE_KEY) || 'null');
                if (stored && stored.id && stored.role) currentUser = stored;
            } catch (_) {
                localStorage.removeItem(Auth.PROFILE_CACHE_KEY);
            }
        }
        return currentUser;
    },

    async syncSession() {
        if (!window.SupabaseClient || !SupabaseClient.isConfigured()) return null;
        const session = SupabaseClient.getSession();
        if (!session?.access_token) return null;
        try {
            return await Auth._fetchProfile();
        } catch (_) {
            return null;
        }
    },

    hasPermission(permission) {
        const user = Auth.getCurrentUser();
        if (!user) return false;
        if (user.role === 'admin') return true;
        const roles = {
            manager: ['dashboard', 'sales', 'credits', 'products', 'stock', 'clients', 'reports', 'notifications', 'printers', 'expenses', 'purchases'],
            cashier: ['dashboard', 'sales', 'credits', 'clients', 'notifications', 'printers']
        };
        return (roles[user.role] || []).includes(permission);
    },

    requireAuth() {
        if (Auth.getCurrentUser() && window.SupabaseClient && SupabaseClient.getSession()?.access_token) {
            return true;
        }
        window.location.href = './index.html';
        return false;
    },

    async loadRoles() {
        try {
            return Database.roles?.getAll ? await Database.roles.getAll() : [];
        } catch (e) {
            console.warn('Chargement rôles:', e);
            return [];
        }
    }
};

document.addEventListener('DOMContentLoaded', async () => {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return; // Page app.html, pas index.html

    const setupCard = document.getElementById('setupCard');
    const showSetupBtn = document.getElementById('showSetupBtn');
    const backToLoginBtn = document.getElementById('backToLoginBtn');
    const setupForm = document.getElementById('setupForm');
    const configBtn = document.getElementById('openSupabaseConfigBtn');
    const configPanel = document.getElementById('supabaseConfigPanel');
    const saveConfigBtn = document.getElementById('saveSupabaseConfigBtn');
    const urlInput = document.getElementById('supabaseUrlInput');
    const keyInput = document.getElementById('supabaseKeyInput');

    if (urlInput && window.WIDE_ENV) urlInput.value = window.WIDE_ENV.SUPABASE_URL || '';
    if (keyInput && window.WIDE_ENV) keyInput.value = window.WIDE_ENV.SUPABASE_ANON_KEY || '';

    if (window.WIDE_ENV && !window.WIDE_ENV.isConfigured() && configPanel) {
        configPanel.style.display = 'block';
    }

    configBtn?.addEventListener('click', () => {
        if (configPanel) configPanel.style.display = configPanel.style.display === 'none' ? 'block' : 'none';
    });

    saveConfigBtn?.addEventListener('click', async () => {
        const u = urlInput?.value.trim();
        const k = keyInput?.value.trim();
        if (!u || !k) {
            Utils.showToast('URL et clé publique Supabase obligatoires.', 'error');
            return;
        }
        window.WIDE_ENV.saveConfig(u, k);
        const ok = await SupabaseClient.ping();
        if (ok) {
            Utils.showToast('Connexion Supabase vérifiée !', 'success');
            if (configPanel) configPanel.style.display = 'none';
        } else {
            Utils.showToast('Configuration enregistrée, mais serveur Supabase injoignable.', 'error');
        }
    });

    showSetupBtn?.addEventListener('click', () => {
        if (loginForm) loginForm.style.display = 'none';
        if (setupCard) setupCard.style.display = 'block';
    });

    backToLoginBtn?.addEventListener('click', () => {
        if (setupCard) setupCard.style.display = 'none';
        if (loginForm) loginForm.style.display = 'block';
    });

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            await Auth.login(document.getElementById('username').value, document.getElementById('password').value);
            window.location.href = './app.html';
        } catch (err) {
            Utils.showToast(err.message, 'error');
        }
    });

    setupForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const password = document.getElementById('setupPassword').value;
        if (password !== document.getElementById('setupPasswordConfirm').value) {
            return Utils.showToast('Les mots de passe ne correspondent pas', 'error');
        }
        try {
            const companyName = document.getElementById('setupCompanyName')?.value || 'Mon Commerce WIDE';
            await Auth.createFirstAdmin(
                document.getElementById('setupUsername').value,
                password,
                document.getElementById('setupFullName').value,
                companyName
            );
            Utils.showToast('Entreprise et compte administrateur créés !', 'success');
            window.location.href = './app.html';
        } catch (err) {
            Utils.showToast(err.message, 'error');
        }
    });

    document.querySelector('.toggle-password')?.addEventListener('click', () => {
        const el = document.getElementById('password');
        if (el) el.type = el.type === 'password' ? 'text' : 'password';
    });
    document.getElementById('toggleSetupPassword')?.addEventListener('click', () => {
        const el = document.getElementById('setupPassword');
        if (el) el.type = el.type === 'password' ? 'text' : 'password';
    });
});

window.Auth = Auth;

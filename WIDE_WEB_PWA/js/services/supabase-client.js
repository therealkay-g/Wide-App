// ============================================================================
// WIDE V3 — Client Supabase REST / Auth / RPC (Mode en ligne obligatoire)
// ============================================================================
(function () {
    const SESSION_KEY = 'wide_v3_supabase_session';
    let onlineStatusListeners = [];
    let isServerReachable = typeof navigator !== 'undefined' ? navigator.onLine : true;

    function getEnv() {
        return window.WIDE_ENV || { SUPABASE_URL: '', SUPABASE_ANON_KEY: '', isConfigured: () => false };
    }

    function getSession() {
        try {
            return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
        } catch (_) {
            return null;
        }
    }

    function setSession(session) {
        if (!session) {
            localStorage.removeItem(SESSION_KEY);
        } else {
            localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        }
    }

    function notifyStatus(online, message) {
        isServerReachable = online;
        onlineStatusListeners.forEach(fn => {
            try { fn(online, message); } catch (_) {}
        });
    }

    async function request(path, options = {}) {
        const env = getEnv();
        if (!env.isConfigured()) {
            throw new Error('Supabase non configuré. Renseignez SUPABASE_URL et SUPABASE_ANON_KEY.');
        }
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
            notifyStatus(false, 'Connexion Internet perdue. Opération bloquée.');
            throw new Error('Connexion Internet requise : WIDE V3 fonctionne exclusivement en ligne.');
        }

        const session = getSession();
        const headers = {
            'apikey': env.SUPABASE_ANON_KEY,
            'Content-Type': 'application/json',
            ...(options.headers || {})
        };
        if (session && session.access_token && !headers['Authorization']) {
            headers['Authorization'] = `Bearer ${session.access_token}`;
        }

        let res;
        try {
            res = await fetch(`${env.SUPABASE_URL}${path}`, {
                method: options.method || 'GET',
                headers,
                body: options.body !== undefined ? JSON.stringify(options.body) : undefined
            });
        } catch (networkErr) {
            notifyStatus(false, 'Serveur Supabase injoignable. Opération bloquée.');
            throw new Error('Connexion au serveur Supabase impossible : ' + (networkErr.message || 'Erreur réseau'));
        }

        notifyStatus(true, 'Connecté à Supabase');

        if (res.status === 401 && session && session.refresh_token && !options._retried) {
            const refreshed = await SupabaseClient.auth.refreshSession();
            if (refreshed) {
                return request(path, { ...options, _retried: true });
            }
        }

        const text = await res.text();
        let data = null;
        try { data = text ? JSON.parse(text) : null; } catch (_) { data = text; }

        if (!res.ok) {
            const msg = (data && (data.message || data.error_description || data.msg || data.hint || data.error)) || `Erreur HTTP ${res.status}`;
            throw new Error(msg);
        }
        return data;
    }

    const SupabaseClient = {
        isConfigured: () => getEnv().isConfigured(),
        isOnline: () => (typeof navigator === 'undefined' || navigator.onLine) && isServerReachable,
        getSession,
        setSession,

        onConnectionChange(fn) {
            onlineStatusListeners.push(fn);
            return () => { onlineStatusListeners = onlineStatusListeners.filter(x => x !== fn); };
        },

        async ping() {
            const env = getEnv();
            if (!env.isConfigured()) {
                notifyStatus(false, 'Supabase non configuré');
                return false;
            }
            if (typeof navigator !== 'undefined' && !navigator.onLine) {
                notifyStatus(false, 'Hors connexion');
                return false;
            }
            try {
                await request('/rest/v1/roles?select=name&limit=1');
                notifyStatus(true, 'Connecté à Supabase');
                return true;
            } catch (err) {
                notifyStatus(false, err.message);
                return false;
            }
        },

        auth: {
            async signUp(email, password, metadata = {}) {
                const data = await request('/auth/v1/signup', {
                    method: 'POST',
                    body: { email, password, data: metadata }
                });
                if (data && data.access_token) setSession(data);
                return data;
            },

            async signInWithPassword(email, password) {
                const data = await request('/auth/v1/token?grant_type=password', {
                    method: 'POST',
                    body: { email, password }
                });
                if (data && data.access_token) setSession(data);
                return data;
            },

            async refreshSession() {
                const session = getSession();
                if (!session || !session.refresh_token) return null;
                try {
                    const data = await request('/auth/v1/token?grant_type=refresh_token', {
                        method: 'POST',
                        body: { refresh_token: session.refresh_token },
                        _retried: true
                    });
                    if (data && data.access_token) {
                        setSession(data);
                        return data;
                    }
                } catch (_) {
                    setSession(null);
                }
                return null;
            },

            async signOut() {
                try {
                    if (getSession()?.access_token) {
                        await request('/auth/v1/logout', { method: 'POST' });
                    }
                } catch (_) { /* ignore */ }
                setSession(null);
            },

            async getUser() {
                const session = getSession();
                if (!session?.access_token) return null;
                return await request('/auth/v1/user');
            }
        },

        async select(table, queryString = 'select=*') {
            return await request(`/rest/v1/${table}?${queryString}`);
        },

        async insert(table, payload, returning = true) {
            return await request(`/rest/v1/${table}`, {
                method: 'POST',
                headers: returning ? { 'Prefer': 'return=representation' } : {},
                body: payload
            });
        },

        async upsert(table, payload, onConflict = '') {
            const q = onConflict ? `?on_conflict=${encodeURIComponent(onConflict)}` : '';
            return await request(`/rest/v1/${table}${q}`, {
                method: 'POST',
                headers: { 'Prefer': 'resolution=merge-duplicates,return=representation' },
                body: payload
            });
        },

        async update(table, filterQuery, payload) {
            return await request(`/rest/v1/${table}?${filterQuery}`, {
                method: 'PATCH',
                headers: { 'Prefer': 'return=representation' },
                body: payload
            });
        },

        async remove(table, filterQuery) {
            return await request(`/rest/v1/${table}?${filterQuery}`, {
                method: 'DELETE',
                headers: { 'Prefer': 'return=representation' }
            });
        },

        async rpc(fnName, params = {}) {
            return await request(`/rest/v1/rpc/${fnName}`, {
                method: 'POST',
                body: params
            });
        }
    };

    if (typeof window !== 'undefined') {
        if (typeof window.addEventListener === 'function') {
            window.addEventListener('online', () => SupabaseClient.ping());
            window.addEventListener('offline', () => notifyStatus(false, 'Connexion Internet perdue. Opérations bloquées.'));
        }
        window.SupabaseClient = SupabaseClient;
    }
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = SupabaseClient;
    }
})();

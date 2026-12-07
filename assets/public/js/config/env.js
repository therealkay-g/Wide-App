// ============================================================================
// WIDE V3 — Configuration publique Supabase (clé publishable uniquement)
// Ne jamais placer de clé secrète / service_role ici.
// ============================================================================
(function () {
    const STORAGE_CFG_KEY = 'wide_v3_supabase_config';
    const DEFAULT_URL = 'https://ejbzomxtsbmzdaybusrk.supabase.co';
    const DEFAULT_ANON_KEY = 'sb_publishable_g8G4Ktlijali1KR05uCm_w_Udju9U6D';

    let saved = {};
    try {
        saved = JSON.parse(localStorage.getItem(STORAGE_CFG_KEY) || '{}') || {};
    } catch (_) {
        saved = {};
    }

    window.WIDE_ENV = {
        SUPABASE_URL: (window.__WIDE_SUPABASE_URL__ || saved.url || DEFAULT_URL).replace(/\/+$/, ''),
        SUPABASE_ANON_KEY: window.__WIDE_SUPABASE_ANON_KEY__ || saved.anonKey || DEFAULT_ANON_KEY,
        saveConfig(url, anonKey) {
            const cleanUrl = String(url || '').trim().replace(/\/+$/, '');
            const cleanKey = String(anonKey || '').trim();
            localStorage.setItem(STORAGE_CFG_KEY, JSON.stringify({ url: cleanUrl, anonKey: cleanKey }));
            window.WIDE_ENV.SUPABASE_URL = cleanUrl;
            window.WIDE_ENV.SUPABASE_ANON_KEY = cleanKey;
        },
        isConfigured() {
            return Boolean(window.WIDE_ENV.SUPABASE_URL && window.WIDE_ENV.SUPABASE_ANON_KEY);
        }
    };
})();

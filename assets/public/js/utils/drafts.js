// ==========================================
// GESTION DES BROUILLONS (Drafts)
// Équivalent JS de drafts.py (pickle → localStorage)
// ==========================================

const Drafts = {
    STORAGE_KEY: 'wide_drafts',
    LEGACY_STORAGE_KEY: 'upharma_drafts',

    /**
     * Charger tous les brouillons (équivalent init_load_drafts)
     * @returns {Array} Liste des brouillons
     */
    load: () => {
        try {
            let raw = localStorage.getItem(Drafts.STORAGE_KEY);
            // Migration transparente des brouillons créés avec l'ancienne clé UPharma.
            if (!raw) {
                raw = localStorage.getItem(Drafts.LEGACY_STORAGE_KEY);
                if (raw) localStorage.setItem(Drafts.STORAGE_KEY, raw);
            }
            if (!raw || raw === 'null' || raw === 'undefined') return [];
            const drafts = JSON.parse(raw);
            if (!Array.isArray(drafts)) {
                console.warn('Drafts data corrupted, resetting.');
                return [];
            }
            return drafts;
        } catch (e) {
            console.error('Error loading drafts:', e);
            return [];
        }
    },

    /**
     * Sauvegarder tous les brouillons (équivalent save_drafts)
     * @param {Array} drafts - Liste des brouillons à sauvegarder
     */
    save: (drafts) => {
        try {
            if (!Array.isArray(drafts)) {
                console.warn('Attempted to save non-array drafts, converting.');
                drafts = [];
            }
            const serialized = JSON.stringify(drafts);
            // Vérification avant de remplacer la version existante.
            JSON.parse(serialized);
            localStorage.setItem(Drafts.STORAGE_KEY, serialized);
            return true;
        } catch (e) {
            console.error('Error saving drafts:', e);
            throw new Error('Impossible de sauvegarder le brouillon : espace local indisponible.');
        }
    },

    /**
     * Ajouter un brouillon
     * @param {Object} draft - Le brouillon à ajouter
     * @returns {Object} Le brouillon ajouté avec son id
     */
    add: (draft) => {
        const drafts = Drafts.load();
        const now = new Date().toISOString();
        const copy = JSON.parse(JSON.stringify(draft || {}));
        if (!copy.id) copy.id = `draft-${Date.now()}-${Math.random().toString(36).slice(2,8)}`;
        copy.createdAt = copy.createdAt || now;
        copy.updatedAt = now;
        copy.status = 'draft';
        delete copy.saleId;
        drafts.push(copy);
        Drafts.save(drafts);
        return copy;
    },

    /**
     * Mettre à jour un brouillon par ID
     * @param {number} id - ID du brouillon
     * @param {Object} data - Données à mettre à jour
     * @returns {Object|null} Le brouillon mis à jour ou null
     */
    update: (id, data) => {
        const drafts = Drafts.load();
        const index = drafts.findIndex(d => String(d.id) === String(id));
        if (index !== -1) {
            const safeData = JSON.parse(JSON.stringify(data || {}));
            delete safeData.saleId;
            safeData.status = 'draft';
            drafts[index] = { ...drafts[index], ...safeData, updatedAt: new Date().toISOString() };
            Drafts.save(drafts);
            return drafts[index];
        }
        return null;
    },

    /**
     * Supprimer un brouillon par ID
     * @param {number} id - ID du brouillon
     * @returns {boolean}
     */
    delete: (id) => {
        const drafts = Drafts.load();
        const filtered = drafts.filter(d => String(d.id) !== String(id));
        if (filtered.length === drafts.length) return false;
        Drafts.save(filtered);
        return true;
    },

    /**
     * Récupérer un brouillon par ID
     * @param {number} id - ID du brouillon
     * @returns {Object|null}
     */
    getById: (id) => {
        const drafts = Drafts.load();
        return drafts.find(d => String(d.id) === String(id)) || null;
    },

    /**
     * Supprimer tous les brouillons
     */
    clear: () => {
        Drafts.save([]);
    },

    /**
     * Nombre total de brouillons
     * @returns {number}
     */
    count: () => {
        return Drafts.load().length;
    }
};

window.Drafts = Drafts;

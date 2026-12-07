/* WIDE - configuration des secteurs d'activité */
(function () {
    const profiles = {
        general: { label: 'Commerce général', fields: [
            { key: 'marque', label: 'Marque' },
            { key: 'referenceInterne', label: 'Référence interne' },
            { key: 'unite', label: 'Unité (pièce, paquet, kg...)' }
        ] },
        pharmacy: { label: 'Pharmacie', fields: [
            { key: 'forme', label: 'Forme (comprimé, sirop...)' },
            { key: 'dosage', label: 'Dosage' },
            { key: 'lot', label: 'Numéro de lot' }
        ] },
        computing: { label: 'Boutique informatique', fields: [
            { key: 'marque', label: 'Marque' },
            { key: 'modele', label: 'Modèle' },
            { key: 'numeroSerie', label: 'Numéro de série' },
            { key: 'garantie', label: 'Garantie' }
        ] },
        clothing: { label: 'Magasin de vêtements', fields: [
            { key: 'marque', label: 'Marque' },
            { key: 'taille', label: 'Taille' },
            { key: 'couleur', label: 'Couleur' },
            { key: 'collection', label: 'Genre / collection' }
        ] },
        food: { label: 'Commerce alimentaire', fields: [
            { key: 'unite', label: 'Unité (kg, litre, paquet...)' },
            { key: 'lot', label: 'Numéro de lot' }
        ] }
    };
    const escapeHtml = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    window.WIDEConfig = {
        profiles,
        getProfile: async function () {
            try { const settings = await Database.settings.getAll(); return profiles[settings.businessType] ? settings.businessType : 'general'; }
            catch (_) { return 'general'; }
        },
        getFields: async function () { const key = await this.getProfile(); return profiles[key].fields; },
        renderProductFields: async function (values) {
            const fields = await this.getFields();
            const data = values || {};
            if (!fields.length) return '';
            return '<h4 style="margin:22px 0 12px;color:#2563eb;border-bottom:2px solid #e5e7eb;padding-bottom:8px;">Informations spécifiques au commerce</h4>' +
                '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;">' + fields.map(field =>
                    '<div class="form-group" style="margin-bottom:12px;"><label>' + escapeHtml(field.label) + '</label>' +
                    '<input type="text" data-wide-field="' + escapeHtml(field.key) + '" value="' + escapeHtml(data[field.key] || '') + '" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;"></div>'
                ).join('') + '</div>';
        },
        collectProductFields: function (container) {
            const result = {};
            if (!container) return result;
            container.querySelectorAll('[data-wide-field]').forEach(input => { result[input.dataset.wideField] = input.value.trim(); });
            return result;
        }
    };
})();

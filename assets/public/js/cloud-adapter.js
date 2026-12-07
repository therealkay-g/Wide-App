// ==========================================
// ADAPTATEUR CLOUD - DÉSACTIVÉ (MODE 100% OFFLINE)
// ==========================================
// Aucune connexion Internet n'est jamais tentée.
// Toutes les données restent en localStorage uniquement.

const CloudDB = {
    // Méthodes désactivées — retournent toujours vide/success
    // pour ne pas casser le code qui les appelle encore

    getAll: async (collectionName) => {
        console.log("☁️ CloudDB.getAll ignoré (mode offline) :", collectionName);
        return [];
    },

    save: async (collectionName, id, data) => {
        console.log("☁️ CloudDB.save ignoré (mode offline) :", collectionName, id);
        return true;
    },

    delete: async (collectionName, id) => {
        console.log("☁️ CloudDB.delete ignoré (mode offline) :", collectionName, id);
        return true;
    },

    subscribe: (collectionName, callback) => {
        console.log("☁️ CloudDB.subscribe ignoré (mode offline) :", collectionName);
        // Retourne une fonction de désinscription vide
        return () => {};
    }
};

// Exposer globalement pour le reste de l'app non-module
window.CloudDB = CloudDB;
console.log("☁️ WIDE Cloud Adapter — MODE OFFLINE ACTIVÉ (aucune connexion Internet)");

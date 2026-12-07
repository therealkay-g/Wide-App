// ==========================================
// CONFIGURATION FIREBASE - DÉSACTIVÉE (MODE 100% OFFLINE)
// ==========================================
// Aucune connexion Internet n'est jamais tentée.
// Toutes les données restent en localStorage uniquement.

// Stubs vides pour les exports que les autres fichiers importent
// Cela évite les erreurs "import not found" sans charger Firebase

const app = null;
const db = null;
const auth = null;

// Fonctions stub qui ne font rien et ne touchent jamais le réseau
const collection = () => ({ _offline: true });
const getDocs = async () => ({ docs: [], empty: true });
const addDoc = async () => ({ id: 'offline-' + Date.now() });
const updateDoc = async () => true;
const deleteDoc = async () => true;
const doc = () => ({ _offline: true });
const setDoc = async () => true;
const query = () => ({ _offline: true });
const where = () => ({ _offline: true });
const orderBy = () => ({ _offline: true });
const onSnapshot = () => () => {}; // retourne une fonction de désinscription vide

// Exportation (mêmes noms pour compatibilité avec le reste du code)
export { app, db, auth, collection, getDocs, addDoc, updateDoc, deleteDoc, doc, setDoc, query, where, orderBy, onSnapshot };

console.log("🔒 Firebase désactivé — Mode 100% OFFLINE (aucune connexion Internet)");

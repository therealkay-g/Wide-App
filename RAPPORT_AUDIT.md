# RAPPORT D'AUDIT ET DE REFONTE — WIDE V3

## 1. Périmètre audité
- Application web/PWA/POS existante dans `assets/public/` (HTML, CSS, JavaScript modulaire, Service Worker, manifeste PWA).
- Configuration Capacitor (`assets/capacitor.config.json` -> migrée vers `capacitor.config.json` à la racine).
- Couche de données locale (`localStorage` clés `upharma_*` et `wide_drafts`).

## 2. Défauts critiques et majeurs corrigés

### Sécurité & Architecture
- **Suppression du mode hors-ligne métier** : remplacement du stockage métier `localStorage` et des stubs cloud inactifs par `SupabaseClient` (`assets/public/js/services/supabase-client.js`), `Auth` Supabase (`assets/public/js/auth.js`) et `Database` Supabase (`assets/public/js/database.js`).
- **Blocage hors-connexion** : toute perte réseau bloque immédiatement les opérations de vente, paiement, annulation et stock sans jamais simuler une validation locale.
- **Clés et secrets** : aucune clé `service_role` dans le frontend ; utilisation exclusive de `SUPABASE_URL` et `SUPABASE_ANON_KEY` via `.env.example` et `assets/public/js/config/env.js`.
- **Transactions atomiques & idempotence** : `create_sale_atomic`, `record_credit_payment_atomic`, `cancel_sale_atomic` dans `SUPABASE_SCHEMA.sql` avec clé d'idempotence `idempotency_key` et verrous `FOR UPDATE`.
- **Service Worker (`sw.js`)** : limité au cache des ressources statiques (CSS, JS, polices, icônes) ; toutes les requêtes `*.supabase.co` sont explicitement exclues du cache.

### Bugs fonctionnels corrigés
- **Administration > Sauvegarde** (`admin.js`) : correction du crash sur `Database.stockBatches` (remplacé par `stock` + ajout de `roles`, `mouvements`, `mouvementFacture` et `bulkAdd` dans `database.js`).
- **Administration > Paramètres** (`admin.js`) : mise à jour à chaud de `window.appSettings` après sauvegarde.
- **Ventes > Observations** (`sales.js`) : suppression de l'écrasement `observations: ''` lors de la validation d'une vente à crédit.
- **Ventes > Impression depuis détails** (`sales.js`) : vidage de `modalContainer` avant `printTicket()` pour ne plus fermer le sélecteur de devise.
- **Ventes > Statistiques** (`sales.js`) : exclusion des ventes annulées et conversion multi-devises vers la devise principale.
- **Ventes > Tickets** (`sales.js`) : utilisation du taux de change historique `sale.exchangeRate`.
- **Ventes > Identifiants UUID** (`sales.js`, `clients.js`, `stock.js`, `products.js`, `admin.js`) : suppression des casts `parseInt()` / `Number()` sur les identifiants pour compatibilité UUID Supabase.
- **Ventes à crédit** (`credits.js`) : rafraîchissement automatique du tableau et des statistiques après remboursement ; branchement sur `record_credit_payment_atomic`.
- **Tableau de bord** (`dashboard.js`) : badge visuel distinct « Annulée » vs « Terminée ».
- **Notifications** (`notifications.js`) : utilisation des seuils configurables `alertLowStock` et `alertExpiryDays`.
- **Factures PDF** (`facture.js`) : remplacement des derniers libellés `UP` / `UPharma` par `WIDE` et prise en charge complète des coordonnées légales (Adresse, Téléphone, E-mail, RCCM, Id. Nat., N° Impôt).

## 3. Nouveaux modules ajoutés
- `assets/public/js/printers/escpos-encoder.js` : encodeur ESC/POS 58 mm / 80 mm, CP858 (accents français + €), QR code, coupe papier.
- `assets/public/js/printers/printer-manager.js` : service central `PrinterManager` et adaptateurs (`escpos_bluetooth`, `escpos_usb`, `escpos_tcp`, `fflexypos_vendor`, `android_print`, `windows_tauri`, `browser`).
- `assets/public/js/modules/printers.js` : interface **Paramètres → Imprimantes**.
- `assets/public/js/services/migration-service.js` : audit, sauvegarde JSON pré-migration et migration non destructive vers Supabase.
- `android/` : plugin natif Capacitor `WidePrinterPlugin.java` (Bluetooth SPP, USB Host, TCP 9100, PrintManager).
- `src-tauri/` : application native Windows Tauri (`Cargo.toml`, `tauri.conf.json`, `src/main.rs`).

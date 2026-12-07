# GUIDE DE MIGRATION DES DONNÉES — WIDE V2 → WIDE V3 (Supabase)

## 1. Principes de sécurité
- **Aucune donnée locale n'est supprimée automatiquement** avant confirmation de la migration.
- Une **sauvegarde JSON complète** est téléchargeable avant l'importation.
- La détection des doublons s'appuie sur `legacy_id`, le nom normalisé des produits et `sale_number` pour les ventes.

## 2. Préparation de la base Supabase
1. Créer un projet sur [Supabase](https://supabase.com).
2. Ouvrir le **SQL Editor** et exécuter intégralement `SUPABASE_SCHEMA.sql`.
3. Exécuter ensuite `SUPABASE_POLICIES.sql` pour activer le Row Level Security (RLS).
4. Récupérer `SUPABASE_URL` et `SUPABASE_ANON_KEY` (clé publique `anon`, **jamais** `service_role`).

## 3. Initialisation et migration depuis l'interface WIDE V3
1. Ouvrir WIDE V3 (`index.html`), cliquer sur **Configurer Supabase** et saisir `SUPABASE_URL` et `SUPABASE_ANON_KEY`.
2. Cliquer sur **Créer un compte entreprise** pour initialiser votre entreprise et votre compte administrateur (`bootstrap_company_admin`).
3. Une fois connecté, aller dans **Administration → Migration Supabase**.
4. Cliquer sur **1. Sauvegarder avant migration (JSON)** pour archiver vos données `localStorage` (`upharma_*`, `wide_drafts`).
5. Cliquer sur **2. Migrer vers Supabase** :
   - Les catégories, produits, lots de stock, clients, ventes et lignes de vente sont importés avec traçabilité `legacy_id`.
   - Un rapport détaillé s'affiche (éléments importés, doublons ignorés, vérification d'intégrité, erreurs éventuelles).
6. Vérifier vos produits, stocks, ventes et créances dans l'application avant d'effacer le cache du navigateur d'origine.

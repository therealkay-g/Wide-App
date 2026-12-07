# RAPPORT DE TESTS — WIDE V3

**Date :** 07/12/2026  
**Environnement d'exécution :** Windows (Node.js `v26.13.1`, Python).

## 1. Tests automatisés exécutés (`node tests/run_tests.js`)
Tous les tests ci-dessous sont des **tests logiques et statiques automatisés** (avec mocks `localStorage` et simulation `SupabaseClient` pour la migration).

| # | Test | Résultat | Portée |
|---|------|----------|--------|
| 1 | Syntaxe JavaScript (`node --check`) sur tous les fichiers JS + `sw.js` | **PASS** | Statique |
| 2 | Absence de clé `service_role` dans `assets/public` | **PASS** | Statique |
| 3 | Intégrité des références `app.html`, `index.html` et `sw.js` | **PASS** | Statique |
| 4 | `EscPosEncoder` : formats 58 mm (32 col) et 80 mm (48 col), retours à la ligne | **PASS** | Simulé |
| 5 | `EscPosEncoder` : encodage CP858 (`é`, `€`, `à`) et séquence QR code `GS ( k` | **PASS** | Simulé |
| 6 | `PrinterManager` : configuration, `autoPrint`, hook SDK FflexyPOS | **PASS** | Simulé |
| 7 | `SupabaseClient` : blocage des opérations RPC hors connexion (`onLine = false`) | **PASS** | Simulé |
| 8 | `MigrationService` : audit `localStorage`, détection doublons, non-suppression source | **PASS** | Simulé |

**Bilan automatisé : 8 réussi(s), 0 échoué(s).**

## 2. Éléments NON exécutés dans cet environnement (prérequis manquants)
Conformément aux règles de transparence :
- **Builds natifs Android (`.apk`, `.aab`)** : **NON EXÉCUTÉS** (`java`, `javac`, `gradle`, `ANDROID_HOME` absents sur cette machine).
- **Build natif Windows Tauri (`.exe`, `.msi`)** : **NON EXÉCUTÉ** (`rustc`, `cargo` absents sur cette machine).
- **Tests sur instance Supabase réelle** : **NON EXÉCUTÉS** (aucune URL ni clé `anon` Supabase fournie).
- **Tests matériels d'impression thermique (FflexyPOS, Bluetooth SPP, USB, TCP 9100)** : **NON EXÉCUTÉS** (aucune imprimante physique ni SDK propriétaire constructeur présent).

Ces validations devront être exécutées sur le poste de build cible et sur matériel réel avant mise en production.

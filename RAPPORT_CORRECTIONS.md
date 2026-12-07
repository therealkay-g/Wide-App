# RAPPORT DE CORRECTIONS — WIDE V2

**Projet :** WIDE — Spider Team  
**Source auditée :** `WIDE_source_avec_brouillons_modifie.zip`  
**Nature :** application locale HTML/CSS/JavaScript natif, PWA et Capacitor  
**Stockage :** `localStorage` uniquement — aucune base de données externe ajoutée

## 1. Périmètre audité

L'archive source a été extraite intégralement. L'inventaire initial comptait 45 entrées, dont les fichiers applicatifs, les bibliothèques locales, les icônes, les polices, le manifeste PWA et la configuration Capacitor. Les modules métier et les dépendances de stockage ont été parcourus, notamment :

- Authentification, base locale et adaptateur cloud désactivé
- Ventes, lignes de vente, stock et mouvements
- Produits, clients et brouillons
- Rapports, tableau de bord et notifications
- Administration, configuration commerciale, devises
- Factures, tickets, fichiers HTML, CSS, PWA et Capacitor

## 2. Problèmes confirmés et corrections

### Authentification et sessions

- Remplacement de l'encodage Base64 pour les nouveaux comptes par **PBKDF2-SHA-256**, sel aléatoire de 16 octets et 310 000 itérations.
- Migration rétrocompatible des comptes Base64 après vérification réussie du mot de passe.
- Sauvegarde préalable de la table utilisateurs dans `wide_auth_migration_backup_v1`.
- Conservation des identifiants de compte et suppression de l'ancien champ mot de passe après migration.
- Les sessions ne conservent ni mot de passe ni empreinte PBKDF2 ; les anciennes sessions sont nettoyées à leur lecture.
- Création et modification des comptes depuis l'administration alignées sur PBKDF2.
- Vérification des permissions branchée sur les routes et la navigation.
- La sécurité reste locale : une personne ayant accès au navigateur ou aux fichiers peut modifier les données.

### Ventes, lignes et stock

- Validation préalable des produits, quantités, prix et disponibilités.
- Refus d'une vente si le stock agrégé disponible est insuffisant.
- Répartition des sorties entre lots selon la date d'expiration (FEFO).
- Décrémentation synchronisée des champs historiques `produit_id/qte` et `productId/quantity`.
- Enregistrement de la vente, de ses lignes et des mouvements dans une transaction locale « best effort » avec snapshot et restauration des clés concernées en cas d'erreur.
- Les erreurs d'écriture `localStorage` ne sont plus silencieusement avalées par `Database._save`.
- Verrou anti-double validation pendant le traitement d'une vente.
- Numéros de vente contrôlés contre les doublons.
- Enregistrement de la devise et du taux de change sur chaque vente.
- Annulation tracée : restauration des quantités vendues, journal de mouvement entrant, statut annulé et historique du remboursement du montant encaissé.
- Une vente annulée ne peut pas restaurer le stock une seconde fois.
- Les ventes annulées sont exclues des indicateurs actifs de chiffre d'affaires, créances et bénéfice.

### Module Ventes à crédit

Nouveau fichier : `assets/public/js/modules/credits.js`.

- Nouvelle entrée de navigation « Ventes à crédit » sur la navigation latérale et mobile.
- Tableau de bord des créances, montants encaissés, soldes impayés, clients débiteurs, retards et crédits soldés.
- Recherche client/numéro, filtre de statut, période et tri date/montant.
- Détail d'une créance, échéance, observations et historique des paiements.
- Remboursements partiels ou totaux avec validation du montant, mode de paiement, utilisateur et numéro de reçu.
- Refus des montants nuls, négatifs ou supérieurs au solde.
- Reçu de remboursement imprimable avec les coordonnées commerciales configurées.
- Historique des remboursements sortants en cas d'annulation de vente.
- Les créances sont dérivées des ventes existantes : aucune vente parallèle ou double comptabilisation n'est créée.

### Produits, lots et clients

- Compatibilité des deux structures historiques de stock.
- Synchronisation des quantités produit/lots lors de l'ajout, modification ou suppression d'un lot.
- Contrôle empêchant une sortie manuelle supérieure au stock disponible.
- Mouvements entrants/sortants historisés.
- Fiche client enrichie d'agrégats d'achats, crédits, montants payés et dette.
- Historique financier client consultable.
- Suppression d'un client bloquée lorsqu'il possède un historique de ventes ou de crédits.

### Devises et documents

- Paramètres administrateur pour la devise principale (CDF/USD), le taux USD/CDF et la date de mise à jour.
- Le taux initial est centralisé dans l'initialisation de la base locale ; le helper monétaire ne contient plus le taux fixe.
- Les ventes conservent le taux et la devise appliqués à leur date.
- Les synthèses financières convertissent les montants au taux historique de chaque vente vers la devise principale.
- Tickets et factures affichent la devise historique, le montant payé et le solde restant.
- Les coordonnées des documents proviennent des paramètres commerciaux ; les anciennes coordonnées par défaut codées en dur ont été retirées.

### Brouillons

- Migration conservatrice de `upharma_drafts` vers `wide_drafts`, sans suppression de l'ancienne clé.
- Copie des données avant ajout, mise à jour et suppression.
- Identifiant de brouillon, dates de création/mise à jour et statut `draft`.
- Le brouillon ne porte pas de `saleId` et ne déclenche ni vente ni mouvement de stock.
- Les erreurs de sauvegarde sont propagées au lieu d'être masquées.

### Rapports et tableau de bord

- Distinction du chiffre d'affaires, des encaissements, des créances et des remboursements.
- Exclusion des ventes annulées des agrégats actifs.
- Bénéfice brut estimé calculé à partir des lignes de vente actives.
- Agrégats clients et dettes normalisés dans la devise principale à partir du taux historique.
- Tableau de bord séparant chiffre d'affaires journalier, encaissements nets du jour et créances restantes.

## 3. Fichiers modifiés et ajoutés

- `assets/public/js/auth.js`
- `assets/public/js/database.js`
- `assets/public/js/app.js`
- `assets/public/js/modules/admin.js`
- `assets/public/js/modules/sales.js`
- `assets/public/js/modules/stock.js`
- `assets/public/js/modules/products.js`
- `assets/public/js/modules/clients.js`
- `assets/public/js/modules/reports.js`
- `assets/public/js/modules/dashboard.js`
- `assets/public/js/modules/credits.js` **(nouveau)**
- `assets/public/js/utils/helpers.js`
- `assets/public/js/utils/drafts.js`
- `assets/public/js/utils/facture.js`
- `assets/public/app.html`
- `assets/public/index.html`
- `assets/public/css/style.css`
- `assets/public/sw.js`
- `LISEZ-MOI.txt`
- `RAPPORT_CORRECTIONS.md` **(nouveau)**

Les ressources graphiques, bibliothèques locales, polices, manifeste PWA et configuration Capacitor d'origine ont été conservés.

## 4. Tests réellement exécutés

### Vérifications statiques

- Vérification `node --check` de **26 fichiers JavaScript** : aucune erreur de syntaxe.
- Vérification des références `src`/`href` dans `app.html` et `index.html` : aucun chemin local manquant.
- Vérification de l'inclusion du module crédits et du module stock dans l'application.
- Vérification de la présence du nouveau module crédits dans la liste de précache du Service Worker (`wide-static-v22`).

### Scénarios logiques exécutés avec données simulées

- PBKDF2 à la création du compte, absence de hash dans la session, refus d'un mauvais mot de passe et migration d'un compte Base64 avec sauvegarde.
- Remboursement partiel d'une créance et refus d'un surpaiement.
- Blocage d'une vente en cas de stock insuffisant.
- Vente partiellement payée, enregistrement de la ligne et du mouvement, décrémentation unique et mémorisation du taux historique.
- Répartition FEFO sur plusieurs lots.
- Restauration complète des tables après échec d'écriture d'une ligne de vente.
- Annulation de vente, restauration du stock une seule fois et historisation du remboursement.
- Sortie manuelle de stock excessive bloquée et synchronisation des deux schémas de quantité.
- Migration, mise à jour et suppression de brouillons.
- Propagation d'une erreur d'écriture `localStorage`.
- Génération des rapports ventes, dettes et clients.
- Rendu logique du tableau de bord avec conversion monétaire.

**Résultat : les scénarios simulés ci-dessus ont réussi.** Ils ne constituent pas une recette complète de l'interface dans un navigateur réel.

## 5. Points non vérifiés sur appareil réel

- Parcours complet de l'interface avec une vraie base `localStorage` déjà remplie et toutes les anciennes versions de données.
- Installation et fonctionnement PWA hors ligne dans plusieurs navigateurs.
- Compilation, installation et exécution Capacitor sur Android.
- Impression physique et comportement exact des WebViews Android.
- Recette visuelle complète sur petits écrans et tablettes.
- Import/export de gros fichiers et tests de quota `localStorage` sur appareils réels.

## 6. Limites fonctionnelles restantes

1. **Pas de backend ni de synchronisation multi-appareils.** Les données restent sur l'appareil et dans le profil navigateur courant.
2. **Sécurité locale uniquement.** PBKDF2 protège le stockage du mot de passe, mais ne transforme pas `localStorage` en coffre inviolable ni en authentification serveur.
3. **Dépenses :** aucun module de dépenses complet n'était présent dans la source. Il n'a pas été simulé ou inventé ; le résultat net après dépenses n'est donc pas disponible.
4. **Bénéfice :** le bénéfice est une estimation brute issue des prix d'achat mémorisés sur les lignes de vente, pas un résultat comptable net.
5. **Devise des produits et lots :** les transactions nouvelles mémorisent leur devise et taux, mais les prix des produits/lots existants ne sont pas convertis automatiquement lors d'un changement de devise. Il est préférable de configurer la devise avant de saisir le catalogue.
6. **Anciennes ventes :** les transactions historiques sans devise ou taux mémorisé sont interprétées en CDF ; leur taux historique exact ne peut pas être reconstitué.
7. **Remboursement d'annulation :** l'annulation rembourse le montant encaissé en totalité. Un remboursement partiel indépendant de l'annulation n'est pas encore proposé.
8. **Restauration locale :** la stratégie snapshot/rollback couvre les clés utilisées par les opérations corrigées, mais `localStorage` n'offre pas les garanties ACID d'une base transactionnelle.

## 7. Lancement

Depuis le dossier `assets/public/` :

```bash
python -m http.server 8080
```

Puis ouvrir `http://localhost:8080`.

Au premier lancement, créer le compte administrateur. Le mot de passe doit contenir au moins 8 caractères. L'utilisation via localhost/HTTPS est recommandée pour l'API Web Crypto et le Service Worker.


## Correctif complémentaire — navigation Ventes à crédit (07/12/2026)

**Incident constaté :** le clic sur « Ventes à crédit » affichait « Page non trouvée ».

**Cause exacte :** le lien de navigation et le titre de page existaient, et `credits.js` était chargé, mais le routeur `loadPage()` dans `assets/public/js/app.js` ne contenait pas de branche `case 'credits'`. Le routeur tombait donc dans `default`.

**Correction :** ajout de `case 'credits': await CreditsModule.render(content); break;`. Incrémentation du cache statique du service worker de `wide-static-v22` à `wide-static-v23` afin de forcer le renouvellement du cache après mise à jour.

**Vérifications effectuées :** contrôle de présence de la branche routeur, présence du script `credits.js`, présence de `credits.js` dans les ressources du service worker et vérification de syntaxe JavaScript de `app.js` et `credits.js`. Ce correctif n'a pas été testé sur le navigateur/appareil de l'utilisateur.

## Correctifs complémentaires — navigation et facture PDF (07/12/2026)

### 1. Menu de navigation affiché en double
- Cause identifiée : la navigation `#flexyBottomNav`, prévue uniquement pour le mode portrait mobile FlexyPOS, n'était pas masquée par défaut sur ordinateur.
- Correction : masquage global de la navigation basse ; elle ne s'affiche qu'en mode FlexyPOS portrait. Le menu latéral desktop reste la navigation principale.

### 2. Coordonnées légales sur la facture PDF
- Ajout dans Administration > Paramètres du commerce des champs E-mail, RCCM, Id. Nat. et N° Impôt.
- Enregistrement de ces champs dans les paramètres locaux existants.
- Mise à jour de l'en-tête de facture PDF pour afficher les lignes Adresse, Téléphone / E-mail et RCCM / Id. Nat. / N° Impôt lorsque les informations sont renseignées.
- Les lignes sont automatiquement renvoyées pour limiter les débordements dans l'en-tête.

### 3. Cache navigateur
- Version du cache statique portée à `wide-static-v24` afin que les fichiers corrigés soient rechargés.

### Vérifications effectuées
- Vérification `node --check` réussie sur tous les fichiers JavaScript du projet (aucune erreur de syntaxe détectée).

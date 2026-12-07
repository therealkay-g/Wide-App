# GUIDE D'INSTALLATION ET DE COMPILATION — WIDE V3

## 1. Configuration préalable
1. Copier `.env.example` vers `.env` et renseigner `SUPABASE_URL` et `SUPABASE_ANON_KEY`.
2. Exécuter `SUPABASE_SCHEMA.sql` puis `SUPABASE_POLICIES.sql` dans votre projet Supabase.

## 2. Déploiement Web / Apple PWA (iPhone, iPad, Safari, Navigateurs)
1. Héberger le dossier `WIDE_WEB_PWA/` (ou `assets/public/`) en **HTTPS** (obligatoire pour Safari iOS PWA et Service Worker).
2. Pour tester localement :
   ```bash
   python -m http.server 8080 --directory WIDE_WEB_PWA
   ```
3. Sur iPhone / iPad (Safari) : ouvrir l'URL HTTPS → bouton **Partager** → **Sur l'écran d'accueil**.

## 3. Compilation Android (Capacitor — Terminaux FflexyPOS & Android)
**Prérequis :** Node.js 18+, Java JDK 17+, Android Studio + Android SDK, Gradle.
```bash
npm install
npx cap add android   # si le dossier android complet Gradle n'est pas encore généré
npx cap sync android
npx cap open android
```
Dans Android Studio :
- Vérifier que `WidePrinterPlugin.java` (`android/app/src/main/java/com/wide/pos/WidePrinterPlugin.java`) est enregistré dans `MainActivity`.
- Compiler l'APK (`Build > Build Bundle(s) / APK(s) > Build APK(s)`) ou l'AAB (`Build App Bundle(s)`).
- Pour un SDK propriétaire FflexyPOS spécifique (fourni au format `.aar`/`.jar` par le fabricant), placer la librairie dans `android/app/libs/` et enregistrer l'adaptateur via `PrinterManager.registerVendorSdk(...)`.

## 4. Compilation Windows (Tauri)
**Prérequis :** Node.js 18+, Rust (`rustup` / `cargo`), Microsoft Edge WebView2, Visual Studio Build Tools (C++).
```bash
npm install
npm run tauri:build
```
Les installateurs Windows (`.msi` et `.exe` NSIS) sont générés dans `src-tauri/target/release/bundle/`.

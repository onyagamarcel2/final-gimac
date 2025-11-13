# GIMAC Mini-App

Mini-application Taro/React exposant les parcours *Transfert d'argent* et *Paiement marchand* pour l'écosystème GIMAC. Elle est conçue pour être embarquée dans une super-app iOS/Android (ex. conteneur WeChat) et repose sur des API Orange/GIMAC pour l'initialisation des transactions.

## Sommaire

1. [Stack & prérequis](#stack--prérequis)
2. [Démarrage rapide](#démarrage-rapide)
3. [Architecture](#architecture)
4. [Fonctionnement critique](#fonctionnement-critique)
   - [Acquisition du MSISDN](#acquisition-du-msisdn)
   - [Services API](#services-api)
   - [Styles & comportements multi-plateformes](#styles--comportements-multi-plateformes)
   - [Suivi & instrumentation](#suivi--instrumentation)
5. [Bonnes pratiques & recommandations](#bonnes-pratiques--recommandations)

## Stack & prérequis

- **Framework** : [Taro 4.1.6](https://taro.zone/) + React 18.
- **UI** : composants Taro natifs et styles Sass.
- **Gestion des dépendances** : `pnpm` (le lockfile `pnpm-lock.yaml` est fourni), possibilité de `npm` si nécessaire.
- **Cible** : mini-programmes (WeChat/Alipay/etc.), H5 et builds natifs via Taro CLI.

## Démarrage rapide

```bash
pnpm install

# Lancer un watch sur la plateforme souhaitée
pnpm dev:weapp     # Mini-app WeChat
pnpm dev:h5        # Build H5

# Builds
pnpm build:weapp
pnpm build:h5
```

> ⚠️ Certains builds nécessitent les SDK/IDE officiels (ex. WeChat DevTools) pour l’aperçu et la publication. Les commandes Taro génèrent uniquement les artefacts.

## Architecture

| Dossier/Fichier                        | Rôle                                                                                   |
|---------------------------------------|----------------------------------------------------------------------------------------|
| `src/pages/index`                     | Page d’accueil : sélection des services.                                               |
| `src/pages/transfer` / `payment`      | Parcours métiers principaux (collecte des inputs, modales montant, validation).        |
| `src/services/api.ts`                 | Client REST (pays, opérateurs, init cashout/paiement) avec fallback locaux.            |
| `src/hooks/useWalletSource.ts`        | Hook central pour récupérer et persister le MSISDN utilisateur.                        |
| `src/utils/tracking.ts`               | Instrumentation (events `trackNavigation`, `trackTransferQuote`, etc.).                |
| `src/styles/transfer-flow.scss`       | Styles partagés entre transfert/paiement (safe-area, claviers montants, CTA).         |
| `project.config.json` & `project.tt.json` | Config IDE mini-programmes (WeChat, Toutiao).                                       |

## Fonctionnement critique

### Acquisition du MSISDN

Le hook `useWalletSource` orchestre plusieurs stratégies, dans l’ordre :

1. **Stockage local** : lecture de `gimac:walletSource` (préserve la dernière valeur validée).
2. **Profil super-app** : appel à la version surchargée de `Taro.getUserProfile` (ou `Taro.getUserInfo`) déployée par l’équipe de la super-app.  
   - On extrait les digits des champs `msisdn`, `phoneNumber`, `phone`, `mobile`, `username`, `userName`.  
   - Chaque tentative est tracée (`wallet_source_profile_attempt`) pour monitorer la dépendance à cette surcouche non standard.
3. **API officielle `button.open-type=getPhoneNumber`** : déclenchée côté UI si aucun MSISDN n’a été obtenu et que la plateforme supporte l’API.
4. **Fallback d’entreprise** : si aucune source ne répond et que l’API téléphone n’est pas disponible, on force `FALLBACK_WALLET_SOURCE = 696278344` pour garantir la continuité de service.

> Debug temporaire : à chaque fois qu’un MSISDN est sélectionné (stockage, profil, API téléphone, fallback), un toast Taro affiche la valeur et la source. Ce mécanisme facilite l’analyse sur device réel et pourra être désactivé une fois la phase d’observation terminée.

Les événements sont loggés via `reportEvent` (`wallet_source_fallback`, `wallet_source_profile_attempt`, etc.) afin de surveiller les cas dégradés. Toute modification de la super-app sur `getUserProfile` doit être communiquée car l’application se base explicitement sur cette surcharge.

### Services API

`src/services/api.ts` encapsule :

- `getCountries` et `getOperatorsByCountry` (avec normalisation, gestion des structures hétérogènes et fallback locaux définis en dur).
- `initiateCashout` / `initiateMerchantPayment` : appels POST aux endpoints GIMAC/Orange avec la clé API fournie. Les réponses sont typées et les erreurs sont transformées en exceptions Taro (pour affichage toast).

Critiques :

- **Clé API** : stockée en clair dans le dépôt (variable `API_KEY`). À protéger via vault ou injection runtime lors d’une mise en production.
- **Fallbacks** : en cas de payload vide/incomplet, on renvoie des listes locales pour maintenir l’UX, mais il faut alerter l’observabilité côté backend.

### Styles & comportements multi-plateformes

- Les écrans métier partagent `src/styles/transfer-flow.scss` (importé via `@use`), ce qui garantit l’uniformité et évite les divergences entre transfert/paiement.
- Mixins critiques :
  - `viewport-fill` : gère `100vh` + `100dvh` pour couvrir les variations d’UA modernes.
  - `safe-area-padding-top/bottom` : ajoute automatiquement les `env(safe-area-inset-*)` pour protéger CTA et navbars sur appareils avec encoche/nav gestuelle.
- L’input du montant (`amount-sheet__amount-field`) est volontairement `disabled` (pages `transfer` et `payment`) pour empêcher l’ouverture du clavier natif : la saisie se fait uniquement via `AmountKeyboard`, garantissant une expérience cohérente sur toutes les super-apps.
- L’overlay `amount-sheet` et le clavier numérique sont pensés pour fonctionner dans des webviews qui n’honorent pas toujours `position: fixed`; valider visuellement sur chaque super-app cible reste indispensable.

### Suivi & instrumentation

- `trackNavigation`, `trackTransferQuote`, `trackTransferConfirm`, `reportEvent` sont centralisés dans `src/utils/tracking.ts`.
- La récupération du MSISDN logge explicitement :
  - Source utilisée (`profile`, `phone_api`, `fallback`).
  - Motif de fallback (`phone_api_unavailable`, `profile_msisdn_missing`, etc.).
  - Environnement (`Taro.getEnv()`).

Ces signaux sont essentiels pour détecter :
- Une régression côté super-app (plus de MSISDN dans `getUserProfile`).
- Le déclenchement systématique du fallback (risque conformité).

## Bonnes pratiques & recommandations

1. **Toujours tester sur chaque conteneur cible** : l’API `getUserProfile` surchargée peut exister sur la super-app principale mais pas sur les déclinaisons (H5, autre partenaire). La logique s’adapte, mais seule une validation réelle garantit l’expérience.
2. **Surveiller le stockage local** : `clearWalletSource` peut être exposé via un bouton “changer de compte” si nécessaire, mais il faut informer l’utilisateur que le numéro sera redemandé.
3. **Sécuriser la clé API** : idéalement injectée via variables d’environnement + `defineConstants` dans la config Taro, plutôt que commitée.
4. **Maintenir les styles partagés** : toute modification de `transfer-flow.scss` impacte les deux parcours. Tester les deux pages simultanément et documenter les décisions (safe-area, pointer-events, etc.).
5. **Documenter les dépendances super-app** : ce README doit être mis à jour dès que la super-app change son contrat (ex. format du MSISDN, nouvelle API d’identification, règles de navigation).

---

Pour toute contribution : ouvrir une PR incluant les tests pertinents (build mini-app, capture UX si modification visuelle) et mettre à jour ce README en cas de changement structurel.

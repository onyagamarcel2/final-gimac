# Documentation du Tracking TCMPP

Ce document centralise l’ensemble des décisions et implémentations liées à l’instrumentation analytique de la mini application GIMAC via le SDK **TCMPP**. Il sera mis à jour au fur et à mesure de l’avancement du chantier.

---

## 1. Objectifs

- Permettre la collecte d’événements utilisateurs depuis le Mini Program.
- Acheminer ces événements vers **Firebase Analytics** via le pipeline TCMPP → SuperApp.
- Harmoniser la façon de déclarer les événements (nomenclature, métadonnées).
- Garantir la testabilité locale et en environnement d’intégration.

---

## 2. Architecture de Tracking

```
Mini Program --wx.reportEvent--> TCMPP SDK --Event Data-->
SuperApp --Transform & Forward--> Firebase Analytics
```

Implications :
- `wx.reportEvent` est le point d’entrée unique côté client.
- Le SDK capture automatiquement certains événements natifs (ouverture, fermeture, navigation, etc.).
- Les interactions personnalisées doivent appeler `wx.reportEvent` manuellement.

---

## 3. Plan de Mise en Œuvre

1. **Utilitaire de tracking**
   - Fichier : `src/utils/tracking.ts`.
   - Fonctions exportées :
     - `reportEvent(eventName: string, params?: Record<string, any>): boolean`
     - Helpers spécialisés : `trackNavigation`, `trackTransferQuote`, `trackTransferConfirm`, `trackMerchantQuote`, `trackMerchantConfirm`.
   - Gestion des erreurs + logs pour faciliter le debug (vérifie la disponibilité de `wx.reportEvent`).

2. **Instrumentation des pages existantes**
   - Page Accueil (`src/pages/index/index.tsx`)
     - Traçage des éléments de navigation (`transfer`, `merchant_payment`, `cardless_withdrawal`).
   - Page Transfert (`src/pages/transfer/index.tsx`)
     - Validation du formulaire (`form_valid`), calcul des frais (`transfer_quote`), modification, fermeture et confirmation finale.
   - Page Paiement Marchand (`src/pages/payment/index.tsx`)
     - Parcours équivalent avec des événements `merchant_quote` / `merchant_confirm`.

3. **Convention de nommage des événements**
   - Format recommandé : `module_action` (ex. `transfer_submit`, `merchant_init`).
   - Paramètres communs :
     - `page`: `this.route` ou identifiant explicite.
     - `timestamp`: `Date.now()` si pertinent.
     - Contexte métier : montant, opérateur, pays, etc. (en respectant les règles de confidentialité).

4. **Tests**
   - Utiliser le DevTools WeChat pour déclencher des `reportEvent` de test.
   - Vérifier les logs de la console pour s’assurer du bon envoi.
   - Préparer un script ou une page “debug” permettant de jouer des événements factices.

5. **Checklist de mise en production**
   - Vérifier que le SDK TCMPP est embarqué et initialisé.
   - S’assurer que `wx.reportEvent` est disponible sur les environnements ciblés.
   - Documenter les éventuelles mises à jour côté Firebase (table de mapping des événements).
   - Définir un plan de monitoring : dashboards, alertes, etc.

---

## 4. Tâches Ouvertes (à compléter)

- [x] Créer le module `tracking.ts`.
- [x] Instrumenter la navigation principale.
- [x] Instrumenter les formulaires Transfert / Paiement.
- [ ] Ajouter des tests manuels automatisables (script console).
- [ ] Mettre à jour ce document avec chaque nouvel événement.

---

## 6. Implémentation actuelle

### 6.1 Utilitaire `src/utils/tracking.ts`

- `reportEvent` centralise l’appel à `wx.reportEvent('0', params)`.
- Gestion des erreurs et logs `console.log` / `console.error`.
- Helpers :
  - `trackNavigation(destination, params)`
  - `trackTransferQuote(status, params)`
  - `trackTransferConfirm(params)`
  - `trackMerchantQuote(status, params)`
  - `trackMerchantConfirm(params)`

### 6.2 Accueil (`src/pages/index/index.tsx`)

- `trackNavigation('transfer' | 'merchant_payment')` lors du clic sur les cartes.
- `trackNavigation('cardless_withdrawal', { available: false })` sur l’action “Retrait sans carte” (toast “Bientôt disponible”).

### 6.3 Transfert (`src/pages/transfer/index.tsx`)

- `trackTransferConfirm({ stage: 'form_valid', ... })` après validations du formulaire.
- `trackTransferQuote('success' | 'error', { amount, operator, country, destination, ... })` autour de l’appel `initiateCashout`.
- `trackTransferConfirm` sur les cas suivants :
  - `stage: previousStage` lors de la fermeture de la sheet (bouton Annuler, overlay, etc.).
  - `stage: 'summary_modify'` lors du clic “Modifier”.
  - `stage: 'summary_confirm'` lors de la confirmation finale (avec référence et frais).

### 6.4 Paiement Marchand (`src/pages/payment/index.tsx`)

- Mirroring du parcours transfert avec les événements `trackMerchantConfirm` et `trackMerchantQuote`.
- Paramètres remontés : montant, opérateur, pays, destinataire, références de transaction et statut de réponse.

### 6.5 Étapes restantes

- Préparer une page / commande de test pour envoyer un `test_event`.
- Définir la nomenclature complète à partager avec l’équipe analytics (tableau des événements + paramètres obligatoires).

---

## 5. Ressources

- Guide TCMPP Mini Program Tracking (images fournies).
- Documentation Firebase Analytics.
- Spécifications internes GIMAC (à intégrer si disponibles).

---

*Dernière mise à jour :* _À compléter lors de la prochaine contribution._

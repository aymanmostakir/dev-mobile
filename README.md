# StockPilot

Application mobile Expo en JavaScript pour petits commerces. Ce dépôt contient les comptes, le catalogue et l’inventaire, ainsi que les ventes, l’historique, les factures, les dépenses et le bilan. Le guide utilisateur est dans [docs/guide-utilisateur.md](docs/guide-utilisateur.md).

## Démarrage

Avec Node 24 et npm, exécuter `npm ci`, puis `npm start`. Utiliser un client Expo compatible SDK 58 sur Android ou iOS. Ouvrir la démo locale pour manipuler trois articles sans compte. Les modifications de la démo persistent sur cet appareil dans AsyncStorage. Toute personne ayant accès au téléphone peut ouvrir la démo. Utiliser uniquement des données fictives.

## Activer les comptes Firebase

1. Dans la console Firebase, enregistrer une application Web et activer Email/Password dans Authentication.
2. Créer la base Cloud Firestore par défaut. Publier les règles de [firestore.rules](firestore.rules) dans la console du projet de test. Sur une base existante, intégrer le bloc inventories aux règles existantes et vérifier les autres autorisations.
3. Créer un fichier local `.env` à la racine avec les deux valeurs de la configuration Web Firebase.

```dotenv
EXPO_PUBLIC_FIREBASE_PROJECT_ID=remplacer_par_projectId
EXPO_PUBLIC_FIREBASE_API_KEY=remplacer_par_apiKey
```

4. Redémarrer avec `npx expo start --clear`. Créer un compte puis définir le nom du commerce dans Profil. Les variables EXPO_PUBLIC sont visibles dans l’application. Ne jamais y mettre de clé privée.

## Architecture et intégration

- App.js contrôle la session et expose le stock via Store. Le profil correspond au propriétaire du commerce. Chaque compte possède son inventaire indépendant.
- src/services/firebase.js utilise Firebase Auth et Firestore avec fetch. Seul le jeton de renouvellement est conservé dans SecureStore. Le mode connecté nécessite le réseau.
- Pour ce petit catalogue, un document inventories/{uid} contient le champ inventory au format JSON. Garder le document sous 1 Mio. Chaque écriture vérifie la version lue. En cas de conflit, revenir à Produits, actualiser et recommencer.
- Pour intégrer la vente, utiliser les identifiants des produits et appliquer les sorties avec move dans src/utils/stock.js avant une sauvegarde commune. Les prix sont en MAD.
- Les alertes visuelles apparaissent dès que la quantité atteint le seuil. Les notifications locales sont facultatives et déclenchées par les modifications sur cet appareil.

## Ventes, dépenses et bilan

- src/utils/sales.js contient les règles métier sous forme de fonctions pures : panier, validation de vente, dépenses, périodes et bilan. Elles sont testées dans tests/sales.test.mjs.
- La validation d’une vente applique move à chaque ligne sur une copie de l’inventaire. Si une ligne dépasse le stock, rien n’est modifié. Sinon, la vente et toutes les sorties sont enregistrées en une seule écriture Firestore.
- Une vente contient id, number, date, total et lines. Chaque ligne fige productId, name, quantity, price et cost : la facture ne change pas si le catalogue change.
- Une dépense contient id, label, amount, date et purchase. Les achats de marchandises (purchase) ne sont pas déduits du résultat, car leur coût est déjà compté dans le coût des articles vendus.
- Résultat estimé = ventes − coût des articles vendus − dépenses hors achats. Le coût d’achat unitaire (cost) est un champ facultatif de la fiche produit.
- src/services/pdf.js génère la facture et le rapport en HTML, puis les convertit en PDF avec expo-print et les partage avec expo-sharing.
- Les inventaires existants sans sales ni expenses restent compatibles : ces listes sont considérées comme vides.
- Limite connue : les ventes sont stockées dans le document de l’inventaire (1 Mio maximum, soit plusieurs milliers de ventes).

## Vérifications

Lancer `npm test` pour les règles métier et les appels Firebase simulés. Lancer `npx expo export --platform all` pour vérifier la compilation des deux plateformes mobiles.

Sur téléphone, vérifier manuellement le refus et l’autorisation de la caméra, le scan d’un produit nouveau puis connu, et le passage du seuil à la rupture après activation des notifications. Vérifier la persistance après redémarrage, la déconnexion, l’isolation de deux comptes Firebase et le comportement hors réseau.


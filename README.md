# StockPilot

Application mobile Expo en JavaScript pour petits commerces. Ce dépôt contient la partie comptes, catalogue et inventaire. Les ventes et la facturation restent à intégrer.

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

## Vérifications

Lancer `npm test` pour les règles métier et les appels Firebase simulés. Lancer `npx expo export --platform all` pour vérifier la compilation des deux plateformes mobiles.

Sur téléphone, vérifier manuellement le refus et l’autorisation de la caméra, le scan d’un produit nouveau puis connu, et le passage du seuil à la rupture après activation des notifications. Vérifier la persistance après redémarrage, la déconnexion, l’isolation de deux comptes Firebase et le comportement hors réseau.


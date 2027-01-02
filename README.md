# StockPilot

Application mobile Expo en JavaScript pour petits commerces. Ce dépôt contient les comptes, le catalogue et l’inventaire, ainsi que les ventes, l’historique, les factures, les dépenses et le bilan. Le guide utilisateur est dans [docs/guide-utilisateur.md](docs/guide-utilisateur.md).

## Démarrage

Avec Node 24 et npm, exécuter `npm ci`, puis `npm start`. Utiliser un client Expo compatible SDK 58 sur Android ou iOS. Ouvrir la démo locale pour manipuler trois articles sans compte. Les modifications de la démo persistent sur cet appareil dans AsyncStorage. Toute personne ayant accès au téléphone peut ouvrir la démo. Utiliser uniquement des données fictives.

## Backend Firebase et API REST

1. Dans la console Firebase, activer Authentication avec e-mail et mot de passe. Créer la base Firestore par défaut et enregistrer une application Web.
2. Copier `.env.example` dans `.env` et remplir les deux variables avec les valeurs Web `projectId` et `apiKey`. Elles sont visibles dans le client Expo. Ne jamais y placer de clé privée ou de compte de service.
3. Publier les règles de `firestore.rules` dans la console Firestore du projet dédié. Pour une base partagée, intégrer seulement le bloc inventories après vérification des règles existantes.
4. Relancer `npx expo start --go -c`. Si une session locale est ouverte, se déconnecter dans Profil. Choisir Firebase et créer un compte en ligne. Les anciens comptes restent accessibles avec « Sur cet appareil ». Aucun transfert automatique.
5. Vérifier sur deux appareils utilisant le même compte. Modifier un article sur le premier, puis toucher la flèche circulaire sur le deuxième. Une écriture sur une version obsolète doit être refusée. Actualiser avant de réessayer.

Les appels REST utilisent fetch avec Firebase Authentication et Secure Token. Le jeton de renouvellement reste dans SecureStore. Firestore reçoit le catalogue, les ventes, les dépenses et le profil dans le champ JSON inventory du document inventories/{uid}. Ce choix convient à un petit commerce et reste limité à 1 Mio par document. Chaque vente et sa déduction de stock sont enregistrées dans la même écriture conditionnelle. Le mode en ligne nécessite Internet et recharge les données à la connexion et à l’actualisation manuelle.

## Comptes locaux

Créer un compte sur le téléphone. Chaque compte possède son propre stock. Les données ne sont pas synchronisées entre appareils. La démo reste séparée. Les codes-barres sont saisis au clavier.

## Architecture et intégration

- App.js contrôle la session et expose le stock via Store. Le profil correspond au propriétaire du commerce. Chaque compte possède son inventaire indépendant.
- SecureStore conserve la session et les empreintes bcrypt. AsyncStorage conserve les données commerciales locales sans chiffrement.
- Pour intégrer la vente, utiliser les identifiants des produits et appliquer les sorties avec move dans src/utils/stock.js avant une sauvegarde commune. Les prix sont en MAD.
- Les alertes visuelles apparaissent dès que la quantité atteint le seuil. Les notifications locales sont facultatives et déclenchées par les modifications sur cet appareil.

## Ventes, dépenses et bilan

- src/utils/sales.js contient les règles métier sous forme de fonctions pures : panier, validation de vente, dépenses, périodes et bilan. Elles sont testées dans tests/sales.test.mjs.
- La validation d’une vente applique move à chaque ligne sur une copie de l’inventaire. Si une ligne dépasse le stock, rien n’est modifié. Sinon, la vente et toutes les sorties sont enregistrées en une seule écriture locale.
- Une vente contient id, number, date, total et lines. Chaque ligne fige productId, name, quantity, price et cost : la facture ne change pas si le catalogue change.
- Une dépense contient id, label, amount, date et purchase. Les achats de marchandises (purchase) ne sont pas déduits du résultat, car leur coût est déjà compté dans le coût des articles vendus.
- Résultat estimé = ventes − coût des articles vendus − dépenses hors achats. Le coût d’achat unitaire (cost) est un champ facultatif de la fiche produit.
- src/services/pdf.js génère la facture et le rapport en HTML, puis les convertit en PDF avec expo-print et les partage avec expo-sharing.
- Les inventaires existants sans sales ni expenses restent compatibles : ces listes sont considérées comme vides.
- Limite connue : les ventes sont stockées dans le document de l’inventaire (1 Mio maximum, soit plusieurs milliers de ventes).

## Vérifications

Lancer `npm test` pour les règles métier et les comptes locaux et les échanges Firebase simulés. Lancer `npx expo export --platform all` pour vérifier la compilation des deux plateformes mobiles.

Sur téléphone, vérifier manuellement le passage du seuil à la rupture après activation des notifications. Vérifier la persistance après redémarrage, la déconnexion, l’isolation de deux comptes locaux et le comportement hors réseau.

## Photos des produits et catégories

Dans Produits, choisir **+ Produit** et **Choisir une image**. Une nouvelle catégorie peut être créée dans le formulaire et sera enregistrée en même temps que le produit. Dans Catégories, utiliser Modifier pour remplacer ou retirer une image. Sans photo personnelle, le produit reprend celle de sa catégorie.

Les vignettes JPEG sont enregistrées séparément par compte dans AsyncStorage ou dans Firestore sous inventories/{uid}/photos/{id}. Publier les règles mises à jour avant de tester en ligne. Les photos ne sont pas intégrées aux factures.

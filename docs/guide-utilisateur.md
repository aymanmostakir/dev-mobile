# StockPilot · Guide utilisateur

Ce guide explique comment enregistrer une vente, retrouver une facture, saisir les dépenses et lire le bilan. Les montants sont en dirhams (MAD).

## Enregistrer une vente

1. Ouvrez l’onglet **Ventes**.
2. Recherchez un produit par son nom ou son code-barres, puis touchez-le pour l’ajouter au panier. Chaque toucher ajoute une unité.
3. Ajustez les quantités avec **−** et **+**. L’application refuse une quantité supérieure au stock. Les produits en rupture sont grisés.
4. Vérifiez le total, puis touchez **Valider la vente**. Le stock de tous les articles est déduit en même temps et la facture s’affiche.
5. **Annuler** vide le panier sans rien enregistrer ni modifier le stock.

Exemple : 8 bouteilles d’eau à 6 MAD, seuil 5. Une vente de 3 bouteilles totalise 18,00 MAD, laisse 5 bouteilles en stock et le produit apparaît dans « À réapprovisionner ».

Si le message « Le stock a changé » apparaît, une autre modification a été faite entre-temps : touchez **Actualiser** dans Produits, puis validez de nouveau. Le panier est conservé.

## Retrouver une vente et sa facture

1. Dans **Ventes**, touchez **Historique**.
2. Tapez une date (`26/12/2026`, `26/12` ou `12/2026`) ou un numéro de facture (`001`).
3. Touchez une vente pour voir ses lignes. Les prix sont ceux du jour de la vente, même si le catalogue a changé depuis.
4. Touchez **Exporter en PDF**, puis choisissez une application pour partager ou enregistrer la facture.

## Dépenses

1. Ouvrez l’onglet **Bilan**, puis touchez **+ Dépense**.
2. Saisissez le libellé, le montant (exemple `150,00`) et la date au format JJ/MM/AAAA.
3. Activez **Achat de marchandises** s’il s’agit d’un réapprovisionnement : ce montant n’est pas déduit du résultat, car le coût d’achat des articles vendus est déjà compté.
4. Touchez une dépense de la liste pour la corriger ou la supprimer (une confirmation est demandée).

## Lire le bilan

Choisissez la période : **Aujourd’hui**, **7 jours**, **Ce mois** ou **Tout**.

- **Ventes** : total encaissé sur la période.
- **Coût des articles vendus** : quantité vendue × coût d’achat unitaire renseigné dans la fiche produit.
- **Dépenses hors achats** : loyer, électricité, transport…
- **Résultat estimé** = ventes − coût des articles vendus − dépenses hors achats.

Si un avertissement indique qu’un article n’a pas de coût d’achat, renseignez le champ **Coût d’achat unitaire** dans la fiche du produit. Les ventes futures l’utiliseront ; les ventes passées gardent le coût enregistré au moment de la vente.

Le graphique montre les ventes des 7 derniers jours. **Exporter le rapport PDF** produit un rapport de la période choisie avec la liste des ventes et des dépenses.

# Naya Market — version statique GitHub Pages

Cette version est préparée pour GitHub Pages avec Next.js en export statique.

## Ce qui est inclus

- Logo original Naya Market fourni par la propriétaire du projet.
- Bannières ordinateur et mobile locales, dans une palette crème, beige et or.
- Cinq images de catégories locales.
- Navigation, recherche, favoris et panier côté navigateur.
- Préparation de commande par WhatsApp.
- Workflow GitHub Actions pour construire `out/` et publier le site.
- Chemins d'assets compatibles avec un dépôt de projet GitHub Pages (`/nom-du-depot/`).

## Avant d'accepter des commandes

1. **Vérifier le numéro WhatsApp** dans `src/lib/site-config.ts`. Le numéro actuellement configuré est `221776473938` (format international sans `+`). Ne le conserver que s'il appartient bien à la boutique.
2. **Ajouter les vrais produits** dans `src/data/catalog.json` : identifiant, nom, prix en FCFA, stock, image, catégorie et nom de catégorie. Le tableau `products` est volontairement vide : aucun produit ni prix n'a été inventé.
3. Ajouter les photos produits dans `public/naya/produits/` et utiliser des chemins relatifs à `public/naya/`, par exemple `produits/sac.jpg`.
4. Tester le panier, les favoris, le formulaire WhatsApp et les coordonnées de livraison sur ordinateur et mobile.

## Déploiement GitHub

1. Envoyer le contenu de ce dossier à la racine du dépôt `nayaboutique`, sur la branche `main`.
2. Dans GitHub : **Settings → Pages → Build and deployment → Source → GitHub Actions**.
3. Le workflow `.github/workflows/deploy.yml` se lance à chaque push sur `main`.
4. Quand les jobs `build` et `deploy` sont verts, ouvrir `https://<utilisateur>.github.io/nayaboutique/`.

Le workflow désactive le téléchargement Git LFS (`lfs: false`) parce que les assets nécessaires au site sont fournis comme vrais fichiers dans `public/naya/`. Il n'essaie donc pas de télécharger des objets LFS manquants.

## Développement local

Prérequis : Node.js 24 et pnpm 10.

```bash
pnpm install
pnpm dev
```

Pour vérifier la production :

```bash
pnpm build
```

Le site exporté est généré dans `out/`.

## Limites de GitHub Pages

GitHub Pages héberge des fichiers statiques. Cette version ne fournit pas de serveur Payload, d'espace client connecté, d'administration, de stock synchronisé, d'enregistrement serveur des commandes ou de paiement en ligne. Le panier et les favoris sont conservés dans le navigateur de l'utilisateur. Les commandes sont envoyées à la boutique via WhatsApp pour confirmation.

## À propos des visuels et du catalogue

Le logo est le fichier original transmis pour ce projet. Les bannières et images de catégories sont des visuels préparés pour cette version et ne sont pas des photos des articles réellement en vente. Le catalogue produit est laissé vide jusqu'à réception des vrais articles, prix et stocks.

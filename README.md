# Naya Market

Boutique statique Next.js préparée pour GitHub Pages. Le panier et les favoris sont conservés localement dans le navigateur. Les commandes sont transmises à la boutique via WhatsApp.

## Avant la première publication

1. Remplir `src/data/catalog.json` avec les vrais produits, prix, stocks et images. Les identifiants de catégorie doivent correspondre aux `id` de `categories`. Les images doivent être ajoutées dans `public/naya/` et référencées par leur chemin, par exemple `produits/sac.jpg`.
2. Les fichiers images fournis dans l’archive sont des pointeurs Git LFS, pas les images binaires. Récupérer les fichiers originaux ou remplacer ces pointeurs par les vrais fichiers image dans `public/naya/` avant publication.
3. Vérifier le numéro WhatsApp dans `src/app/(frontend)/ShopPanels.tsx` (format international sans `+` ni espaces).
4. Vérifier l'affichage sur mobile et les informations de livraison.
5. Créer un dépôt GitHub, pousser le contenu de ce dossier sur la branche `main`, puis activer **Settings → Pages → Build and deployment → GitHub Actions**. Le workflow `.github/workflows/deploy.yml` publiera automatiquement le dossier `out`.

## Développement local

```bash
pnpm install
pnpm dev
```

## Production / GitHub Pages

```bash
pnpm build
```

Le site exporté se trouve dans `out/`. Le workflow GitHub Actions calcule automatiquement le `basePath` à partir du nom du dépôt, pour prendre en charge les URL de type `https://utilisateur.github.io/nom-du-depot/`.

## Limites connues de l'hébergement statique

GitHub Pages ne fournit pas de serveur applicatif. L'authentification, l'administration Payload CMS, les mises à jour dynamiques de stock, le traitement sécurisé des paiements et l'enregistrement serveur des commandes ne sont donc pas disponibles dans cette version. Le panier reste local à l'appareil et WhatsApp sert de canal de prise de commande. Pour retrouver ces fonctions, il faudra connecter un backend hébergé séparément.

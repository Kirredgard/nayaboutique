# Naya Boutique — publication sur GitHub Pages

## Fichiers corrigés

- Le dossier `figma/` a été renommé en `.figma/` pour correspondre à l'import utilisé dans `vite.config.ts` (`./.figma/make/site.json`).
- `vite.config.ts` accepte maintenant la variable `GITHUB_PAGES_BASE` afin que les chemins des ressources fonctionnent sur GitHub Pages.
- Le workflow `.github/workflows/deploy.yml` installe les dépendances, construit le site et le publie automatiquement à chaque push.
- `public/.nojekyll` évite que GitHub Pages applique les règles de traitement Jekyll aux fichiers du site.

## Mise en ligne

1. Décompresse cette archive.
2. Envoie **tout le contenu du dossier `naya`** dans la racine de ton dépôt GitHub (pas le dossier parent `naya` lui-même).
3. Sur GitHub, ouvre **Settings → Pages**.
4. Dans **Build and deployment → Source**, choisis **GitHub Actions**.
5. Ouvre l'onglet **Actions** et attends que le workflow **Deploy to GitHub Pages** soit terminé avec succès.
6. L'adresse du site sera normalement `https://TON-PSEUDO.github.io/NOM-DU-DEPOT/`.

Le workflow détecte automatiquement le nom du dépôt pour régler le chemin de base. Pour un dépôt spécial `TON-PSEUDO.github.io`, il utilise `/`.

## Remarque

La construction n'a pas pu être exécutée dans l'environnement de préparation, car l'installation npm a dépassé le délai disponible. GitHub Actions effectuera l'installation et la construction lors du premier push ; consulte l'onglet **Actions** si une autre erreur apparaît.

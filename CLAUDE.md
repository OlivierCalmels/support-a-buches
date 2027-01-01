# Règles des projets bois

- Site en React (TypeScript, Vite), une page HTML par projet. Un envoi sur `main` le construit et le publie (`.github/workflows/publier.yml`). Ne jamais modifier ni valider `dist/`.
- L'accueil liste les projets de `src/projets.tsx`. Un projet = un dossier avec son `index.html`, une entrée dans `src/projets.tsx`, une page dans `input` (`vite.config.ts`) et son code dans `src/<projet>/`.
- Fichiers recopiés tels quels (paramètres, impression, icônes, `lib/`, `abri-bois/`) : dans `public/`. La liste hors ligne (`FICHIERS` de `sw.js`) se remplit toute seule à la construction.
- three.js est dans `public/lib/`, partagé par tous les projets : une page 3D garde l'`importmap` de `casques/index.html`. Le paquet npm `three` ne sert qu'aux types et à `npm run dev`. Garder la même version aux deux endroits.
- Ne plus utiliser `hors-ligne.js` : `parametres.js` et `sw.js` le remplacent.
- Ce site suit les règles du dépôt privé `agents-skills`, avec ces différences :
  - `outils/publier.sh` ne convient pas, car il vérifie la racine du dépôt. À la place : `git pull --rebase`, puis
    `npm ci && npm run build && git init -q dist && python3 CHEMIN/agents-skills/outils/verifier.py dist`, puis `git push`.
  - `outils/mettre-a-jour.py` se lance sur `public/`.
- `src/iris/` est une copie des paquets `site-*` d'Iris. Ne jamais la modifier ici : corriger dans Iris, puis lancer `node scripts/copy-site.mjs CHEMIN/support-a-buches/src/iris` depuis Iris.
  Le dépôt est public : n'y copier aucun autre composant d'Iris.

## `public/abri-bois/`
- La page est chiffrée, donc hors de React : `public/abri-bois/index.html` contient une enveloppe lisible et le plan chiffré (`META`, `DATA`). Ne jamais écrire le mot de passe, ni le plan en clair, dans ce dépôt public.
- **Pour publier une nouvelle version du plan, ne remplacer dans `public/abri-bois/index.html` que `META`, `DATA` et la ligne « Mise à jour du … ».** Garder tout le reste de l'enveloppe : `completer()` ajoute à la page déchiffrée le bouton Paramètres, la 3D locale et les chemins vers la racine. Repartir du fichier du dépôt, pas d'une ancienne copie.
- `livret.enc` est chargé par le plan : il reste dans le même dossier que lui.
- Le bouton « ≡ » du plan reste en haut à droite ; le bouton Paramètres est placé à sa gauche.

## `src/casques/`
- Page publique, sans mot de passe : rien de personnel.
- Tout est calculé dans `calcul.ts` à partir des réglages (en mm) : plans, 3D, découpe, montage et quincaillerie. Ne recopier aucune cote à la main.
- Garder la clé `localStorage` `support-a-buches:casques` : elle contient les mesures et l'avancement.

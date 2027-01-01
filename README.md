# Projets bois

Plans de bricolage personnels, en React : https://oliviercalmels.github.io/support-a-buches/

- `public/abri-bois/` : abri à bûches, page protégée par mot de passe, recopiée telle quelle.
- `src/casques/` : support mural pour deux casques de vélo.
- `src/projets.tsx` : la liste affichée à l'accueil.

Node 22 ou plus récent : `npm install`, puis `npm run dev`. `npm run build` vérifie les types et construit `dist/`.

Chaque envoi sur `main` construit le site et le met en ligne. Réglage à faire une fois : Settings → Pages → Source « GitHub Actions ».

Règles de mise à jour : `CLAUDE.md`. Bibliothèque 3D : three.js 0.160.0, licence MIT.

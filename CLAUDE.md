# Règles des projets bois

- L'accueil (`index.html`) liste les projets. Un projet = un dossier et une carte sur l'accueil.
- Tout nouveau fichier s'ajoute à `FICHIERS`, en haut de `sw.js`. Les fichiers communs (`parametres.js`, `impression.css`, `lib/`, icônes) restent à la racine.
- Ne plus utiliser `hors-ligne.js` : `parametres.js` et `sw.js` le remplacent.
- Ce site suit les règles du dépôt privé `agents-skills` : publier avec son outil `outils/publier.sh`, qui vérifie tout avant l'envoi.

## `abri-bois/`
- La page est chiffrée : `abri-bois/index.html` contient une enveloppe lisible et le plan chiffré (`META`, `DATA`). Ne jamais écrire le mot de passe, ni le plan en clair, dans ce dépôt public.
- **Pour publier une nouvelle version du plan, ne remplacer dans `abri-bois/index.html` que `META`, `DATA` et la ligne « Mise à jour du … ».** Garder tout le reste de l'enveloppe : `completer()` ajoute à la page déchiffrée le bouton Paramètres, la 3D locale et les chemins vers la racine. Repartir du fichier du dépôt, pas d'une ancienne copie.
- `livret.enc` est chargé par le plan : il reste dans le même dossier que lui.
- Le bouton « ≡ » du plan reste en haut à droite ; le bouton Paramètres est placé à sa gauche.

## `casques/`
- Page publique, sans mot de passe : rien de personnel.
- Tout est calculé dans `calcul()` à partir des réglages (en mm) : plans, 3D, découpe, montage et quincaillerie. Ne recopier aucune cote à la main.
- Garder la clé `localStorage` `support-a-buches:casques` : elle contient les mesures et l'avancement.

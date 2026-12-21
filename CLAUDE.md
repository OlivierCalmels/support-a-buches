# Règles du support à bûches

- La page est chiffrée : `index.html` contient une enveloppe lisible et le plan chiffré (`META`, `DATA`). Ne jamais écrire le mot de passe, ni le plan en clair, dans ce dépôt public.
- **Pour publier une nouvelle version du plan, ne remplacer dans `index.html` que `META`, `DATA` et la ligne « Mise à jour du … ».** Garder tout le reste de l'enveloppe : `completer()` ajoute à la page déchiffrée le bouton Paramètres et la 3D locale. Repartir du fichier du dépôt, pas d'une ancienne copie.
- Ne plus utiliser `hors-ligne.js` : `parametres.js` et `sw.js` le remplacent.
- Tout nouveau fichier s'ajoute à `FICHIERS`, en haut de `sw.js`.
- Le bouton « ≡ » du plan reste en haut à droite ; le bouton Paramètres est placé à sa gauche.
- Ce site suit les règles du dépôt privé `agents-skills` : publier avec son outil `outils/publier.sh`, qui vérifie tout avant l'envoi.

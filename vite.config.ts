import react from '@vitejs/plugin-react';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { relative, sep } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

/** Écrit dans sw.js la liste des fichiers construits, pour que tout soit disponible hors ligne. */
function listeHorsLigne(): Plugin {
  return {
    name: 'liste-hors-ligne',
    apply: 'build',
    closeBundle() {
      const fichiers = readdirSync('dist', { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile())
        .map((f) => relative('dist', `${f.parentPath}/${f.name}`).split(sep).join('/'))
        .filter((f) => !f.startsWith('.') && f !== 'sw.js' && f !== 'apercu.jpg')
        // Un dossier s'écrit « dossier/ », pas « dossier/index.html ».
        .map((f) => (f === 'index.html' ? './' : f.replace(/\/index\.html$/, '/')))
        .sort();
      const sw = readFileSync('dist/sw.js', 'utf8');
      const neuf = sw.replace(/FICHIERS = \[[^\]]*\]/, () => `FICHIERS = [\n${fichiers.map((f) => `  '${f}'`).join(',\n')}\n]`);
      if (neuf === sw) throw new Error('FICHIERS introuvable dans sw.js');
      writeFileSync('dist/sw.js', neuf);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), listeHorsLigne()],
  build: {
    rollupOptions: {
      // Une page HTML par projet. `abri-bois/`, chiffré, est recopié tel quel depuis public/.
      input: { accueil: 'index.html', casques: 'casques/index.html' },
      // three.js reste dans public/lib/, partagé avec le plan chiffré : voir l'importmap de casques/index.html.
      external: ['three', 'three/addons/controls/OrbitControls.js'],
      // Noms fixes : sw.js gère lui-même la fraîcheur des fichiers, et la copie hors ligne garde les mêmes adresses.
      output: { entryFileNames: 'assets/[name].js', chunkFileNames: 'assets/[name].js', assetFileNames: 'assets/[name][extname]' },
    },
  },
});

import { createRoot } from 'react-dom/client';
import { SiteCard } from './iris';
import { PROJETS } from './projets';
import './commun.css';
import './accueil.css';

createRoot(document.getElementById('root')!).render(
  <main>
    <header><h1>Projets bois</h1></header>
    <div className="projets">
      {PROJETS.map((p) => (
        <SiteCard
          key={p.dossier} layout="tile" href={p.dossier} icon={p.dessin} title={p.titre}
          subtitle={<><span className="texte">{p.texte}</span><span className="doux">{p.note}</span></>}
        />
      ))}
    </div>
  </main>,
);

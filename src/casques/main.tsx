import { useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import '../commun.css';
import { alertes, calcul, nf } from './calcul';
import { exemples, garder, lire, type Etat } from './reglages';
import { Decoupe, Materiel, Mesures, Montage, Plan3D, Plans, Solidite } from './Sections';
import './style.css';

const PARTIES = [['reglages', 'Mesures'], ['s3d', '3D'], ['plans', 'Plans'], ['decoupe', 'Découpe'], ['montage', 'Montage'], ['materiel', 'Matériel'], ['solide', 'Solidité']];

function App() {
  const [s, setS] = useState(lire), [images, setImages] = useState<string[]>([]);
  const changer = (suite: Partial<Etat>) => { const neuf = { ...s, ...suite }; garder(neuf); setS(neuf); };
  // Cocher une case ne change pas le plan : la 3D et ses images ne sont refaites que si une mesure change.
  const { coupe, etape, plan: _, ...mesures } = s, empreinte = JSON.stringify(mesures);
  const d = useMemo(() => calcul(JSON.parse(empreinte)), [empreinte]);

  // Le contenu arrive après la page : rejoindre ici la partie demandée par l'adresse (#montage).
  useEffect(() => { if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView(); }, []);

  return (
    <>
      <header className="in">
        <a href="../">Tous les projets</a>
        <h1>Supports de casque</h1>
        <p>Une tablette inclinée vers le mur, à accrocher sur des tasseaux à 45° (French cleats). Les casques se posent dessus et leur arrière se cale contre le dosseret rembourré. Rien n’appuie à l’intérieur.</p>
        <ul className="kpi">
          <li>Largeur<b>{nf(d.L / 10, 1)} cm</b></li>
          <li>Hauteur avec casques<b>≈ {nf(d.total / 10)} cm</b></li>
          <li>Avancée avec visière<b>≈ {nf(d.tot / 10)} cm</b></li>
        </ul>
      </header>
      <nav aria-label="Parties"><div>{PARTIES.map(([id, nom]) => <a key={id} href={`#${id}`}>{nom}</a>)}</div></nav>
      <main>
        <Mesures
          s={s} alertes={alertes(d)} changer={(cle, v) => changer({ [cle]: v })}
          remettre={() => { if (confirm('Remettre les mesures d’exemple ? Les cases cochées sont gardées.')) changer({ ...exemples(), coupe, etape }); }}
        />
        <Plan3D d={d} onImages={setImages} />
        <Plans d={d} />
        <Decoupe d={d} coupe={coupe} cocher={(k, v) => changer({ coupe: { ...coupe, [k]: v } })} />
        <Montage d={d} images={images} faites={etape} cocher={(k, v) => changer({ etape: { ...etape, [k]: v } })} />
        <Materiel d={d} />
        <Solidite d={d} mur={String(s.mur)} />
      </main>
    </>
  );
}

// Affichage immédiat : au rechargement, la position de lecture est retrouvée.
flushSync(() => createRoot(document.getElementById('root')!).render(<App />));

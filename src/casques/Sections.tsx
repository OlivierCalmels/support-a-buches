import { useEffect, useRef, useState, type ReactNode } from 'react';
import { SiteButton, SiteCopyButton } from '../iris';
import { MOU, nf, TRAIT, type Plan } from './calcul';
import { PlanAccroche, PlanCote, PlanDessus, PlanFace, PlanPanneau, PlanPiece } from './Dessins';
import { etapes } from './etapes';
import { IMAGE, Maquette, type Vue } from './maquette';
import { CHAMPS, texteMesures, valeur, type Champ, type Cle, type Etat } from './reglages';

const Code = ({ children }: { children: string }) => <span className="code">{children}</span>;
const Coche = ({ coche, changer, children }: { coche: boolean; changer: (v: boolean) => void; children: ReactNode }) => (
  <label className="coche"><input type="checkbox" checked={coche} onChange={(e) => changer(e.target.checked)} /><span>{children}</span></label>
);

// ---------- Mesures ----------
/** Nombre pris en compte à la sortie du champ ou sur Entrée : tous les plans se recalculent alors. */
function Nombre({ c, v, changer }: { c: Champ; v: number; changer: (v: string) => void }) {
  const [saisie, setSaisie] = useState(String(v));
  useEffect(() => setSaisie(String(v)), [v]);
  const valider = () => {
    if (saisie === String(v)) return;
    const n = valeur({ [c.cle]: saisie }, c.cle as Cle);
    setSaisie(String(n));
    changer(String(n));
  };
  return (
    <input
      type="number" inputMode="numeric" min={c.min} max={c.max} value={saisie}
      onChange={(e) => setSaisie(e.target.value)} onBlur={valider} onKeyDown={(e) => { if (e.key === 'Enter') valider(); }}
    />
  );
}

export function Mesures({ s, alertes, changer, remettre }: { s: Etat; alertes: string[]; changer: (cle: Champ['cle'], v: string) => void; remettre: () => void }) {
  return (
    <section id="reglages">
      <h2>Mesures</h2>
      <p className="doux">Les valeurs de départ sont des exemples. Remplace-les par les tiennes : tous les plans se recalculent. Tout est en millimètres.</p>
      <div role="status">{alertes.map((a) => <p key={a} className="alerte">{a}</p>)}</div>
      {CHAMPS.map((g) => (
        <div key={g.titre}>
          <h3>{g.titre}</h3>
          <div className="champs">
            {g.champs.map((c) => (
              <label key={c.cle}>
                <span>{c.nom}{c.aide && <small>{c.aide}</small>}</span>
                {c.choix
                  ? <select value={String(s[c.cle])} onChange={(e) => changer(c.cle, e.target.value)}>{c.choix.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
                  : <Nombre c={c} v={valeur(s, c.cle as Cle)} changer={(v) => changer(c.cle, v)} />}
              </label>
            ))}
          </div>
        </div>
      ))}
      <div className="boutons">
        <SiteCopyButton value={texteMesures(s)}>Copier mes mesures</SiteCopyButton>
        <SiteButton onClick={remettre}>Revenir aux exemples</SiteButton>
      </div>
    </section>
  );
}

// ---------- 3D ----------
const VUES: [Vue, string][] = [['q', 'Trois quarts'], ['f', 'Face'], ['c', 'Côté'], ['b', 'Dessous']];

export function Plan3D({ d, onImages }: { d: Plan; onImages: (images: string[]) => void }) {
  const canevas = useRef<HTMLCanvasElement>(null), maquette = useRef<Maquette>(null), appui = useRef<[number, number]>(null);
  const [ecart, setEcart] = useState(0), [casques, setCasques] = useState(true), [murs, setMurs] = useState(true);
  const [fiche, setFiche] = useState('Aucune pièce choisie.'), [absente, setAbsente] = useState(false);

  useEffect(() => {
    let m: Maquette;
    try { m = new Maquette(canevas.current!); } catch { setAbsente(true); return; }
    maquette.current = m;
    const taille = new ResizeObserver(m.ajuster);
    taille.observe(canevas.current!);
    return () => { taille.disconnect(); m.fermer(); maquette.current = null; };
  }, []);
  const placee = useRef(false);
  useEffect(() => {
    const m = maquette.current;
    if (!m) return;
    m.construire(d);
    onImages(m.images());
    if (!placee.current) { placee.current = true; m.vue('q'); }
  }, [d, onImages]);
  useEffect(() => maquette.current?.eclater(ecart, casques, murs), [d, ecart, casques, murs]);

  function toucher(e: React.PointerEvent) {
    const b = appui.current;
    if (!b || Math.hypot(e.clientX - b[0], e.clientY - b[1]) > 8) return;
    const code = maquette.current?.toucher(e.clientX, e.clientY), p = d.pieces.find((x) => x.c === code);
    setFiche(p ? `${p.c}, ${p.n.toLowerCase()} : ${nf(p.l)} × ${nf(p.w)} × ${d.ep} mm. ${p.t}.` : 'Aucune pièce choisie.');
  }

  return (
    <section id="s3d">
      <h2>Plan 3D</h2>
      <p>Glisse pour tourner, pince pour zoomer, touche une pièce pour l’identifier.</p>
      <div className="boutons">{VUES.map(([v, t]) => <SiteButton key={v} onClick={() => maquette.current?.vue(v)}>{t}</SiteButton>)}</div>
      <canvas
        ref={canevas} id="c3" hidden={absente} aria-label="Maquette 3D du support"
        onPointerDown={(e) => { appui.current = [e.clientX, e.clientY]; }} onPointerUp={toucher}
      />
      <p id="fiche" role="status">{absente ? 'La 3D ne peut pas s’afficher sur cet appareil.' : fiche}</p>
      <label htmlFor="ecl">Vue éclatée</label>
      <input type="range" id="ecl" min="0" max="1" step=".01" value={ecart} onChange={(e) => setEcart(+e.target.value)} />
      <Coche coche={casques} changer={setCasques}>Afficher les casques</Coche>
      <Coche coche={murs} changer={setMurs}>Afficher les tasseaux du mur</Coche>
    </section>
  );
}

// ---------- Plans cotés ----------
export const Plans = ({ d }: { d: Plan }) => (
  <section id="plans">
    <h2>Plans cotés</h2>
    <div className="plans">
      <div><h3>Face</h3><PlanFace d={d} /></div>
      <div><h3>Côté</h3><PlanCote d={d} /></div>
      <div><h3>Dessus</h3><PlanDessus d={d} /></div>
      <div>
        <h3>Détail de l’accrochage</h3>
        <PlanAccroche d={d} />
        <p className="doux">{`En gris, les tasseaux du mur. Le pas est de ${nf(d.pas)} mm et le vide de ${nf(d.vide)} mm. Il reste ${nf(d.leve)} mm au-dessus de F : il suffit de lever le support de ${nf(d.et)} mm pour le décrocher.`}</p>
      </div>
    </div>
  </section>
);

// ---------- Découpe ----------
export function Decoupe({ d, coupe, cocher }: { d: Plan; coupe: Record<string, boolean>; cocher: (cle: string, v: boolean) => void }) {
  const tasseaux: [string, string][] = [
    ['Hauteur, au plus haut du biseau', `${nf(d.th)} mm`],
    ['Hauteur là où l’épaisseur est entière', `${nf(d.tk)} mm`],
    ['Pas, d’un haut de biseau au suivant', `${nf(d.pas)} mm`],
    ['Cale d’écartement à glisser entre deux tasseaux', `${nf(d.vide)} mm`],
    ['Longueur minimale au mur pour ce support', `${nf(d.lm)} mm`],
    ['Nombre de tasseaux pour 2 m de haut', String(Math.floor(2000 / d.pas) + 1)],
  ];
  return (
    <section id="decoupe">
      <h2>Découpe</h2>
      <p>{`${d.pans.length} panneau${d.pans.length > 1 ? 'x' : ''} de ${nf(d.pl)} × ${nf(d.pw)} mm en ${d.ep} mm. Le plan laisse ${TRAIT} mm entre les pièces pour le trait de scie. Le fil du bois suit la longueur du panneau. Le tasseau F n’est pas dessus : il se coupe dans un de tes tasseaux.`}</p>
      {d.pans.map((n, i) => <PlanPanneau key={i} d={d} n={n} />)}
      <p>Écris le code au crayon sur chaque pièce dès qu’elle est coupée. Pour une coupe droite à la scie sauteuse, serre une règle ou un tasseau le long du trait et fais glisser la semelle contre lui.</p>

      <h3>Pièces</h3>
      <table>
        <tbody>
          <tr><th>Pièce</th><th>Longueur × largeur</th><th>Coupées</th></tr>
          {d.pieces.map((p) => (
            <tr key={p.c}>
              <td><Code>{p.c}</Code> {p.n}<div className="doux">{p.t}</div></td>
              <td><b>{nf(p.l)} × {nf(p.w)}</b></td>
              <td>
                {Array.from({ length: p.q }, (_, i) => `${p.c}-${i}`).map((k, i) => (
                  <input key={k} type="checkbox" className="cp" aria-label={`${p.c} numéro ${i + 1} coupée`} checked={!!coupe[k]} onChange={(e) => cocher(k, e.target.checked)} />
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Tasseaux</h3>
      <p>Mêmes cotes pour le garage et le sous-sol.</p>
      <table><tbody>{tasseaux.map(([a, b]) => <tr key={a}><td>{a}</td><td><b>{b}</b></td></tr>)}</tbody></table>
      <p>{`Pour en tirer deux d’un coup : une planche de ${nf(d.th + d.tk + 4)} mm de large, coupée à 45° sur toute la longueur. Une scie circulaire guidée ou une scie sur table sera plus précise que la scie sauteuse.`}</p>

      <h3>Perçages et tracés</h3>
      <p>Trous de 4 mm à travers la pièce, fraisés du côté où entre la vis.</p>
      <div className="pieces">
        {d.pieces.map((p) => (
          <div key={p.c}>
            <h3><Code>{p.c}</Code> {p.n}</h3>
            <PlanPiece d={d} p={p} />
            {p.trace
              ? <p className="doux">{`Bord du haut : sous la tablette. Côté gauche, en biais : contre le dosseret, ${nf(d.hg)} mm de long. Marque un point à ${nf(d.hg * d.si)} mm du coin haut gauche, puis relie-le au coin bas gauche. À droite, descends de ${nf(d.nez)} mm, puis relie au coin bas gauche. Sers-toi du premier gousset pour tracer le second : ils doivent être identiques.`}</p>
              : (
                <>
                  <p className="doux">{p.fr}</p>
                  <p className="doux">{`Trous, en mm depuis la gauche puis depuis le haut du dessin : ${p.trous.map(([x, y]) => `(${nf(x)} ; ${nf(y)})`).join(', ')}.`}</p>
                </>
              )}
          </div>
        ))}
      </div>
    </section>
  );
}

// ---------- Montage ----------
export function Montage({ d, images, faites, cocher }: { d: Plan; images: string[]; faites: Record<string, boolean>; cocher: (cle: string, v: boolean) => void }) {
  const liste = etapes(d);
  return (
    <section id="montage">
      <h2>Montage</h2>
      <p>{`${liste.filter((_, i) => faites[i]).length} étape(s) faite(s) sur ${liste.length}.`}</p>
      <p>En couleur, ce que tu ajoutes à cette étape.</p>
      {liste.map((e, i) => (
        <div key={e.t} className={`etape${faites[i] ? ' fait' : ''}`}>
          <div>
            <h3>{i + 1}. {e.t}</h3>
            {e.p.map((p) => <p key={p}>{p}</p>)}
            <Coche coche={!!faites[i]} changer={(v) => cocher(String(i), v)}>Étape faite</Coche>
          </div>
          {images[i] && <img src={images[i]} width={IMAGE.l} height={IMAGE.h} alt={`Étape ${i + 1} : ${e.t}`} />}
        </div>
      ))}
    </section>
  );
}

// ---------- Matériel ----------
export function Materiel({ d }: { d: Plan }) {
  const lignes: [string, string | number][] = [
    [`Panneau de pin massif de ${d.ep} mm, ${nf(d.pl)} × ${nf(d.pw)} mm`, d.pans.length],
    [`Vis à bois à tête fraisée 4 × ${d.ep === 15 ? 45 : 50} mm`, d.vis],
    [`Vis 5 × ${d.visMur} mm et chevilles de 8 mm adaptées au mur, par tasseau de ${nf(d.lm / 10)} cm`, 3],
    [`Tasseaux à 45° de ${nf(d.th)} × ${d.et} mm : au moins 2 au mur de ${nf(d.lm)} mm, et F de ${nf(d.L)} mm`, 3],
    [`Vis à bois à tête fraisée 4 × ${d.visF} mm, pour F`, 4],
    ['Colle à bois, de préférence D3 (résiste à l’humidité)', 1],
    ['Vernis à l’eau, papier de verre 80 et 120', 'un peu'],
    [`Mousse souple de ${MOU} mm, sans colle à solvant`, `${nf(d.L)} × ${nf(d.haut)} mm`],
    ['Feutrine, sans colle à solvant', `${nf(d.L)} × ${nf(d.PB)} mm`],
  ];
  return (
    <section id="materiel">
      <h2>Matériel</h2>
      <table>
        <tbody>
          <tr><th>À prévoir</th><th>Quantité</th></tr>
          {lignes.map(([a, b]) => <tr key={a}><td>{a}</td><td><b>{b}</b></td></tr>)}
        </tbody>
      </table>
      <h3>Outils</h3>
      <p>Scie sauteuse avec lame fine pour bois, règle ou tasseau comme guide, deux serre-joints, équerre, rapporteur, perceuse-visseuse, forets bois de 2,5 et 4 mm, fraise, niveau, foret de 8 mm pour le mur, lunettes et masque.</p>
    </section>
  );
}

// ---------- Solidité ----------
/** Charge conseillée par vis, en kg, selon le mur. */
const MURS: [cle: string, nom: string, charge: number][] = [
  ['beton', 'Béton', 110], ['brique', 'Brique pleine', 62], ['creux', 'Parpaing ou brique creuse', 25], ['placo', 'Placo, dans la plaque seule', 15],
];
const Verdict = ({ effort, charge }: { effort: number; charge: number }) =>
  effort > charge ? <b className="non">Non</b> : <b className="oui">{effort > charge * .75 ? 'Oui, de justesse' : 'Oui'}</b>;

export function Solidite({ d, mur }: { d: Plan; mur: string }) {
  const seuls = d.effort(0), appui = d.effort(20);
  return (
    <section id="solide">
      <h2>Est-ce que ça tient ?</h2>
      <p>{`Bois et casques pèsent environ ${nf(d.kgBois + 2 * d.kg / 1000, 1)} kg. Chaque vis du tasseau qui porte retient environ ${nf(seuls.vis, 1)} kg avec les casques seuls, et ${nf(appui.vis)} kg si quelqu’un appuie 20 kg au bord de la tablette. Le calcul compte 2 vis sur 3, par prudence.`}</p>
      <p>
        {seuls.bascule < 1
          ? 'Casques posés, le support reste plaqué contre les tasseaux par son propre poids.'
          : <><b className="non">Le support risque de basculer vers l’avant.</b> Ajoute la vis dans le tasseau du dessous.</>}
        {appui.bascule > 1 && ' Si quelqu’un appuie fort au bord, seul le frottement l’empêche de remonter : ajoute la vis de blocage de l’étape 8.'}
      </p>
      <table>
        <tbody>
          <tr><th>Mur, cheville de 8 × 40</th><th>Casques seuls</th><th>Appui de 20 kg</th></tr>
          {MURS.map(([cle, nom, charge]) => (
            <tr key={cle} className={mur === cle ? 'choisi' : undefined}>
              <td>{nom}<div className="doux">{charge} kg conseillés par vis</div></td>
              <td><Verdict effort={seuls.vis} charge={charge} /></td>
              <td><Verdict effort={appui.vis} charge={charge} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>Sur du placo, visse dans les montants. Sur du bois, visse directement, sans cheville.</p>
      <p className="doux">Calcul simplifié. Les charges sont des ordres de grandeur pour une cheville type fischer DuoPower 8 × 40 : la fiche de ta cheville et l’état du mur font foi.</p>
    </section>
  );
}

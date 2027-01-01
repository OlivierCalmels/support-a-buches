// Tout le support, calculé à partir des réglages.
// x vers la droite, y vers le haut, z depuis l'arrière du dosseret (le mur est à z = -et).
import { valeur, type Valeurs } from './reglages';

export const TRAIT = 3, MOU = 10; // trait de scie, épaisseur de la mousse du dosseret
export const nf = (v: number, d = 0) => v.toLocaleString('fr-FR', { maximumFractionDigits: d });
const a5 = (v: number) => Math.round(v / 5) * 5;

export type Code = 'A' | 'B' | 'C' | 'F';
export type Point = [x: number, y: number];
export interface Piece {
  c: Code; n: string; q: number; l: number; w: number;
  /** Précision sous le nom. */
  t: string;
  /** Face vue sur le dessin, et côté à fraiser. */
  fr?: string;
  /** Texte au-dessus du dessin. */
  bas?: string;
  trous: Point[];
  /** Rectangle à couper, puis à tailler selon un tracé. */
  trace?: boolean;
  /** Prise dans un tasseau, pas dans le panneau. */
  hors?: boolean;
}
interface Bloc { p: Piece; l: number; w: number; i: number }
export interface Panneau { y: number; b: (Bloc & { x: number; y: number })[]; bandes: { y: number; w: number; x: number; piles: { x: number; l: number; h: number }[] }[] }

/** Débit : bandes dans la largeur du panneau, piles dans chaque bande, sens du fil respecté. */
function debiter(pieces: Piece[], pl: number, pw: number) {
  const blocs: Bloc[] = pieces.filter((p) => !p.hors).flatMap((p) => Array.from({ length: p.q }, (_, i) => ({ p, l: p.l, w: p.w, i })));
  blocs.sort((a, b) => b.w - a.w || b.l - a.l);
  const trop = blocs.filter((b) => b.l > pl || b.w > pw).map((b) => b.p.c);
  const pans: Panneau[] = [];
  const placer = (b: Bloc) => {
    for (const n of pans) for (const q of n.bandes) {
      const c = q.piles.find((p) => b.l <= p.l && p.h + b.w <= q.w);
      if (c) { n.b.push({ ...b, x: c.x, y: q.y + c.h }); c.h += b.w + TRAIT; return; }
      if (q.x + b.l <= pl && b.w <= q.w) {
        n.b.push({ ...b, x: q.x, y: q.y });
        q.piles.push({ x: q.x, l: b.l, h: b.w + TRAIT });
        q.x += b.l + TRAIT;
        return;
      }
    }
    let n = pans.find((p) => p.y + b.w <= pw);
    if (!n) pans.push(n = { y: 0, b: [], bandes: [] });
    n.bandes.push({ y: n.y, w: b.w, x: b.l + TRAIT, piles: [{ x: 0, l: b.l, h: b.w + TRAIT }] });
    n.b.push({ ...b, x: 0, y: n.y });
    n.y += b.w + TRAIT;
  };
  blocs.filter((b) => b.l <= pl && b.w <= pw).forEach(placer);
  return { trop, pans };
}

export function calcul(s: Valeurs) {
  const v = (k: Parameters<typeof valeur>[1]) => valeur(s, k);
  const W = v('W'), Lc = v('Lc'), V = v('V'), Ht = v('Ht'), hr = v('hr'), kg = v('kg');
  const ang = v('ang'), ep = v('ep'), pl = v('pl'), pw = v('pw'), g = v('g'), pas = v('pas'), th = v('th'), et = v('et');
  const al = ang * Math.PI / 180, si = Math.sin(al), co = Math.cos(al), ta = si / co;

  // Casque : demi-ellipse de demi-axes ra et rb, penchée de al vers le mur. (cz, cy) = centre de son bord.
  const ra = Lc / 2, rb = Ht - hr, ext = Math.hypot(ra * co, rb * si);
  const cz = ep + MOU + ext;
  const c0 = (cz + hr * si - ep) * ta + hr * co;              // centre, au-dessus de l'arrière de la tablette
  const appui = c0 + (rb * rb - ra * ra) * si * co / ext;     // point où l'arrière touche la mousse
  const haut = a5(appui + 30);                                // dosseret au-dessus de la tablette
  const PB = a5((cz + ra - 20 - ep) / co);                    // profondeur de la tablette, le long de la pente
  const L = a5(2 * W + g + 40), xc = [20 + W / 2, L - 20 - W / 2], gx = [50, L - 50];
  const tk = th - et, vide = pas - th, leve = vide - tk;      // tasseau : côté court, vide entre deux, place pour lever
  const hg = 110, nez = 25, Lg = PB - 40;                     // gousset : côté mur, nez, longueur sous la tablette
  const hA = a5(Math.max(tk + pas + 23, haut + ep / co + hg + 5)); // le dosseret s'appuie aussi sur le tasseau du dessous
  const yr = hA - haut, yC = yr - ep / co, cy = yr + c0;
  const yf = yr + PB * si, zf = ep + PB * co;                 // bord avant de la tablette
  const total = cy + Math.hypot(ra * si, rb * co), avant = Math.max(zf + ep * si, cz + ext + V * co), tot = avant + et;
  const hauts = [-3, -2, -1, 0, 1, 2, 3].map((i) => hA - tk + i * pas).filter((y) => y > 0 && y <= total);
  const bas = Math.max(0, th - hauts[0]), lm = Math.max(600, L + 20);

  const mx = Math.min(110, L / 4), vF = [mx - 30, a5(L * .32), L - a5(L * .32), L - mx + 30];
  const yv = hA - (yr - ep / 2 * co - ep * ta), yc = hA - yC; // depuis le haut du dosseret
  const pieces: Piece[] = [
    {
      c: 'A', n: 'Dosseret', q: 1, l: L, w: hA, t: 'Contre les tasseaux du mur, l’arrière des casques s’y appuie',
      fr: `Vue de l’arrière. Fraise de ce côté. Les 3 trous du milieu se percent en montant de ${nf(ang)}°, dans le sens de la tablette.`,
      trous: [...[mx, L / 2, L - mx].map((x): Point => [x, yv]), ...gx.flatMap((x): Point[] => [[x, yc + 25], [x, yc + hg - 25]])],
    },
    {
      c: 'B', n: 'Tablette inclinée', q: 1, l: L, w: PB, t: `Bord arrière coupé à ${nf(ang)}° si possible`, bas: 'Bord côté mur',
      fr: 'Vue du dessus. Fraise de ce côté.', trous: gx.flatMap((x): Point[] => [[x, 45], [x, a5(Lg / 2)], [x, Lg - 40]]),
    },
    { c: 'C', n: 'Gousset', q: 2, l: Math.round(Lg + hg * si), w: Math.round(hg * co), t: 'Rectangle à couper, puis à tailler selon le tracé', trace: true, trous: [] },
    {
      c: 'F', n: 'Tasseau du support', q: 1, l: L, w: th, t: 'À couper dans un de tes tasseaux. Biseau à 45° en bas, pointe côté mur', hors: true,
      fr: 'Vue du côté mur, biseau en bas. Fraise de ce côté.', trous: vF.map((x): Point => [x, tk / 2]),
    },
  ];

  const vis = pieces.filter((p) => !p.hors).reduce((n, p) => n + p.q * p.trous.length, 0);
  const kgBois = (L * (hA + PB) + 2 * Lg * (hg + nez) / 2) * ep * 520e-9 + L * (th + tk) / 2 * et * 520e-9;
  const visMur = Math.ceil((et + 45) / 10) * 10, visF = Math.floor((ep + et - 6) / 5) * 5;

  // Le biseau porte le poids ; le bas du dosseret pousse sur le tasseau du dessous.
  // À 45°, le tasseau du mur est tiré vers l'avant au moins autant qu'il porte. On ne compte que 2 vis sur 3.
  const t1 = hA - tk - pas, bras = .9 * (hA - tk - et / 2 - (t1 + Math.max(0, t1 - th)) / 2);
  const effort = (charge: number) => {
    const e = et / 2, m = charge * (zf + e) + 2 * kg / 1000 * (cz + e) + kgBois * (zf * .45 + e), p = charge + 2 * kg / 1000 + kgBois;
    return { vis: Math.hypot(Math.max(p, m / bras) / 2, p / 2), bascule: m / bras / p };
  };

  // Points utiles de la tablette et du gousset dans la coupe (z, y).
  const coupeB: Point[] = [[ep, yr], [zf, yf], [zf + ep * si, yf - ep * co], [ep + ep * si, yr - ep * co]];
  const zc = ep + Lg * co, yg = yC + Lg * si;
  const coupeC: Point[] = [[ep, yC], [zc, yg], [zc + nez * si, yg - nez * co], [ep, yC - hg]];

  return {
    W, V, hr, kg, ang, ep, pl, pw, pas, th, et, al, si, co, ra, rb, cz, cy, haut, PB, L, xc, gx, tk, vide, leve, hg, nez, Lg, hA, yr, yC, yf, zf,
    total, avant, tot, hauts, bas, lm, pieces, vis, kgBois, visMur, visF, effort, coupeB, coupeC, ...debiter(pieces, pl, pw),
  };
}
export type Plan = ReturnType<typeof calcul>;

/** Erreurs de mesure à corriger avant de couper. */
export function alertes(d: Plan) {
  const al: string[] = [];
  if (d.trop.length) al.push(`Ton panneau est trop petit pour : ${[...new Set(d.trop)].join(', ')}. Il faut au moins ${nf(d.L)} mm de long et ${nf(Math.max(d.PB, d.hA))} mm de large.`);
  if (d.leve < d.et + 2) al.push(`Le pas est trop petit pour lever le support. Il faut au moins ${nf(2 * d.th + 2)} mm avec des tasseaux de ${nf(d.th)} mm.`);
  if (d.rb < 80) al.push('La hauteur sous l’arrière paraît trop grande par rapport à la hauteur du casque : vérifie les deux.');
  return al;
}

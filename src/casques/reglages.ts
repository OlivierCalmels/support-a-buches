// Réglages de la page, en millimètres, et leur enregistrement sur l'appareil.
export type Cle = 'W' | 'Lc' | 'V' | 'Ht' | 'hr' | 'kg' | 'ang' | 'ep' | 'pl' | 'pw' | 'g' | 'pas' | 'th' | 'et';
export interface Champ {
  cle: Cle | 'mur';
  nom: string;
  aide?: string;
  defaut: number | string;
  min?: number;
  max?: number;
  choix?: [valeur: string, texte: string][];
}
const nombre = (cle: Cle, nom: string, aide: string, defaut: number, min: number, max: number): Champ => ({ cle, nom, aide, defaut, min, max });
const EPAISSEURS: Champ['choix'] = [['15', '15 mm'], ['18', '18 mm']];

export const CHAMPS: { titre: string; champs: Champ[] }[] = [
  {
    titre: 'Le plus grand des deux casques',
    champs: [
      nombre('W', 'Largeur totale', 'Protège-oreilles compris, à l’endroit le plus large', 240, 180, 340),
      nombre('Lc', 'Longueur de la coque', 'D’avant en arrière, sans la visière', 280, 200, 360),
      nombre('V', 'Avancée de la visière', 'Ce qui dépasse devant la coque, visière baissée', 60, 0, 200),
      nombre('Ht', 'Hauteur du casque', 'Posé sur une table, du plateau au sommet', 200, 140, 380),
      nombre('hr', 'Hauteur sous l’arrière', 'Casque posé sur la table : vide entre la table et le bord arrière de la coque', 50, 0, 160),
      nombre('kg', 'Poids d’un casque (g)', '', 700, 200, 2500),
    ],
  },
  {
    titre: 'Le bois, les tasseaux et le mur',
    champs: [
      nombre('ang', 'Inclinaison (degrés)', 'Plus c’est incliné, mieux le casque se cale', 15, 8, 25),
      { cle: 'ep', nom: 'Épaisseur du bois', defaut: 18, choix: EPAISSEURS },
      nombre('pl', 'Longueur de ton panneau', 'Dans le sens du fil', 1200, 300, 3000),
      nombre('pw', 'Largeur de ton panneau', '', 400, 150, 1300),
      nombre('g', 'Espace entre les casques', '', 60, 20, 300),
      nombre('pas', 'Pas des tasseaux', 'D’un haut de biseau au suivant, le même partout', 150, 100, 400),
      nombre('th', 'Hauteur des tasseaux', 'Au plus haut du biseau', 65, 40, 120),
      { cle: 'et', nom: 'Épaisseur des tasseaux', defaut: 18, choix: EPAISSEURS },
      {
        cle: 'mur', nom: 'Nature du mur', defaut: '',
        choix: [['', 'Je ne sais pas encore'], ['creux', 'Parpaing ou brique creuse'], ['brique', 'Brique pleine'], ['beton', 'Béton'], ['placo', 'Placo'], ['bois', 'Bois']],
      },
    ],
  },
];
const TOUS = CHAMPS.flatMap((g) => g.champs);

export type Valeurs = Record<Champ['cle'], number | string>;
/** Mesures, pièces coupées (« A-0 ») et étapes faites (« 0 »). `plan` : version du modèle dessiné. */
export type Etat = Valeurs & { coupe: Record<string, boolean>; etape: Record<string, boolean>; plan: number };

const CLE = 'support-a-buches:casques'; // ne pas renommer : mesures et avancement seraient perdus
const PLAN = 2;
export const exemples = (): Etat => ({
  ...(Object.fromEntries(TOUS.map((c) => [c.cle, c.defaut])) as Valeurs), coupe: {}, etape: {}, plan: PLAN,
});
const objet = (v: unknown): Record<string, boolean> => (v && typeof v === 'object' ? { ...v } : {});

export function lire(): Etat {
  try {
    const v = JSON.parse(localStorage.getItem(CLE) ?? 'null');
    if (v && typeof v === 'object') {
      const s: Etat = { ...exemples(), ...v, coupe: objet(v.coupe), etape: objet(v.etape) };
      // Plan 2 : tablette inclinée, les pièces cochées de l'ancien modèle ne valent plus.
      return v.plan === PLAN ? s : { ...s, coupe: {}, etape: {}, plan: PLAN };
    }
  } catch { /* stockage refusé ou illisible */ }
  return exemples();
}
export function garder(s: Etat) {
  try { localStorage.setItem(CLE, JSON.stringify(s)); } catch { /* stockage refusé */ }
}

/** Valeur numérique d'un réglage, ramenée dans ses limites. */
export function valeur(s: Partial<Valeurs>, cle: Cle): number {
  const c = TOUS.find((x) => x.cle === cle)!, v = parseFloat(String(s[cle]));
  if (Number.isNaN(v)) return c.defaut as number;
  if (c.choix) return c.choix.some(([k]) => k === String(v)) ? v : (c.defaut as number);
  return Math.min(c.max!, Math.max(c.min!, v));
}

export const texteMesures = (s: Valeurs) => 'Mesures du support de casques (mm)\n' + TOUS.map((c) =>
  `${c.nom} : ${c.choix ? c.choix.find(([k]) => k === String(s[c.cle]))?.[1] : valeur(s, c.cle as Cle)}${String(s[c.cle]) === String(c.defaut) ? ' (exemple, non confirmé)' : ''}`).join('\n');

import { MOU, nf, type Plan } from './calcul';

/** Une étape, et ce que montre son image : groupes de pièces 1 (A et C), 2 (B), 3 (F). */
export interface Etape {
  t: string;
  p: string[];
  /** Groupes ajoutés à cette étape, en couleur. */
  v: number[];
  /** Groupes déjà en place, en gris. */
  avec?: number[];
  casques?: boolean;
  mur?: boolean;
  /** Vue de dos. */
  dos?: boolean;
  /** Écartement de toutes les pièces, ou des seules pièces ajoutées. */
  ecl?: number;
  ec?: number;
}

export const etapes = (d: Plan): Etape[] => [
  {
    t: 'Essayer la pente avant de couper', v: [], avec: [1, 2], casques: true,
    p: [
      `Pose une planche contre un mur et cale son bord avant ${nf(d.PB * d.si)} mm plus haut que son bord arrière, pour une planche de ${nf(d.PB)} mm.`,
      'Pose un casque dessus, l’arrière contre le mur. Il doit rester calé tout seul, sans basculer vers l’avant ni écraser les protège-oreilles. Essaie aussi visière baissée.',
      'S’il bascule ou glisse, change l’inclinaison dans « Mesures » et recommence.',
    ],
  },
  {
    t: 'Percer et poncer', v: [1, 2, 3], ecl: 1,
    p: [
      'Perce les trous de 4 mm indiqués dans « Perçages et tracés », puis fraise-les pour noyer les têtes de vis.',
      'Ponce les faces et casse toutes les arêtes, surtout celles du bord avant de la tablette.',
    ],
  },
  {
    t: 'Visser les goussets au dosseret', v: [1], ec: .6,
    p: [
      `Trace l’axe des goussets sur A, à ${nf(d.gx[0])} mm de chaque extrémité. Le haut de chaque gousset arrive à ${nf(d.hA - d.yC)} mm du haut du dosseret, côté avant.`,
      'Colle, avant-trous de 2,5 mm, puis 2 vis par gousset depuis l’arrière du dosseret. Pose la tablette dessus à blanc : elle doit toucher les deux goussets.',
    ],
  },
  {
    t: 'Fixer la tablette', v: [2], avec: [1], ec: .5,
    p: [
      `Encolle le dessus des goussets et le bord arrière de B. Si tu l’as coupé droit, un jeu d’environ ${nf(d.ep * d.si)} mm reste dessous : ce n’est pas grave.`,
      `Avant-trous, puis 3 vis par gousset par le dessus. Ajoute 3 vis depuis l’arrière du dosseret, en perçant en montant de ${nf(d.ang)}° pour rester au milieu de l’épaisseur de B.`,
    ],
  },
  {
    t: 'Fixer le tasseau derrière le dosseret', v: [3], avec: [1, 2], ec: .5, dos: true,
    p: [`Colle F à l’arrière de A, bords supérieurs alignés, biseau en bas et pointe côté mur. Ajoute 4 vis de 4 × ${d.visF} mm, pas plus longues : elles traverseraient le dosseret.`],
  },
  {
    t: 'Protéger le bois et les casques', v: [], avec: [1, 2, 3],
    p: [
      'Laisse sécher la colle 24 h. Passe 2 couches de vernis à l’eau : un garage est humide, et les casques peuvent être mouillés.',
      `Colle une bande de mousse souple de ${MOU} mm sur les ${nf(d.haut)} mm du dosseret qui dépassent de la tablette, et de la feutrine sur la tablette. Choisis des produits sans colle à solvant, car les solvants attaquent le polystyrène des casques.`,
    ],
  },
  {
    t: 'Poser les tasseaux au mur', v: [], mur: true,
    p: [
      'Vérifie au détecteur qu’aucun câble ou tuyau ne passe là. Porte des lunettes.',
      `Fixe le premier tasseau bien de niveau, biseau en haut, pointe vers toi. Monte les suivants avec une cale de ${nf(d.vide)} mm.`,
      `Sur ${nf(d.lm / 10)} cm, 3 vis de 5 × ${nf(d.visMur)} mm avec leurs chevilles, à ${nf(d.tk / 2)} mm du bas du tasseau. Sur un tasseau plus long, une vis tous les 25 cm. Noie les têtes.`,
    ],
  },
  {
    t: 'Accrocher, essayer, puis poser les casques', v: [], mur: true, casques: true, avec: [1, 2, 3],
    p: [
      `Pose F sur un tasseau et laisse descendre. Le bas du dosseret doit toucher le tasseau du dessous. L’ensemble avance d’environ ${nf(d.tot / 10)} cm : choisis un endroit où personne ne se cogne la tête.`,
      'Pour que personne ne le décroche par accident, ajoute une vis à travers le bas du dosseret, dans le tasseau du dessous.',
      'Laisse 5 kg sur la tablette pendant une nuit. Rien ne doit bouger ni s’écarter du mur.',
      'Pose les casques, visière vers l’avant, l’arrière contre la mousse.',
    ],
  },
];

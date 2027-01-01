// Plans cotés, en SVG, à l'échelle 1 (une unité = un millimètre).
import type { ReactNode, SVGProps } from 'react';
import { MOU, nf, type Panneau, type Piece, type Plan, type Point } from './calcul';

const PIN = '#e6bd72', BORD = '#6d4a1c', BLEU = '#1d4f91', GRIS = '#cbd5e0', ACIER = '#4a5a6c', MOUSSE = '#5d6b7c', MUR = '#8b97a6';
const FANTOME = { fill: BLEU, fillOpacity: .1, stroke: BLEU, strokeDasharray: '6 5' };

/** Figure. `mini` : la largeur divisée par ce nombre donne la taille du texte, passée à `children`. */
function Figure({ cadre: [x, y, w, h], mini = 30, children }: { cadre: [number, number, number, number]; mini?: number; children: (t: number) => ReactNode }) {
  const t = w / mini;
  return (
    <div className="fig">
      <svg viewBox={`${x} ${y} ${w} ${h}`} role="img" fontFamily="system-ui,sans-serif" fontSize={t} strokeWidth={w / 420}>{children(t)}</svg>
    </div>
  );
}
const Rect = ({ x, y, w, h, c = PIN, ...o }: { x: number; y: number; w: number; h: number; c?: string } & SVGProps<SVGRectElement>) =>
  <rect x={x} y={y} width={w} height={h} fill={c} stroke={BORD} {...o} />;
const Texte = (o: SVGProps<SVGTextElement>) => <text textAnchor="middle" dominantBaseline="central" fill="#1b2430" {...o} />;
const Poly = ({ pts }: { pts: Point[] }) => <path d={`M${pts.map((p) => p.join(' ')).join('L')}z`} fill={PIN} stroke={BORD} />;

/** Cote horizontale de a à b. */
const CoteH = ({ a, b, y, t, children = nf(b - a) }: { a: number; b: number; y: number; t: number; children?: string }) => (
  <>
    <path d={`M${a} ${y}H${b}M${a} ${y - t * .35}v${t * .7}M${b} ${y - t * .35}v${t * .7}`} stroke={BLEU} fill="none" />
    <Texte x={(a + b) / 2} y={y - t * .75} fill={BLEU} fontWeight="600">{children}</Texte>
  </>
);
/** Cote verticale de a à b. */
const CoteV = ({ a, b, x, t, children = nf(b - a) }: { a: number; b: number; x: number; t: number; children?: string }) => (
  <>
    <path d={`M${x} ${a}V${b}M${x - t * .35} ${a}h${t * .7}M${x - t * .35} ${b}h${t * .7}`} stroke={BLEU} fill="none" />
    <g transform={`translate(${x - t * .75} ${(a + b) / 2}) rotate(-90)`}><Texte x={0} y={0} fill={BLEU} fontWeight="600">{children}</Texte></g>
  </>
);

// Coupes de tasseaux, vues de côté (z vers la droite). y = haut de la face avant.
type Axe = (y: number) => number;
const TasseauMur = ({ d, y, Y }: { d: Plan; y: number; Y: Axe }) => <path d={`M${-d.et} ${Y(y - d.th)}H0V${Y(y)}L${-d.et} ${Y(y - d.et)}z`} fill={GRIS} stroke={ACIER} />;
const TasseauF = ({ d, Y }: { d: Plan; Y: Axe }) => <path d={`M${-d.et} ${Y(d.hA)}H0V${Y(d.hA - d.tk)}L${-d.et} ${Y(d.hA - d.th)}z`} fill={PIN} stroke={BORD} />;

const M = 95; // marge des cotes

export function PlanFace({ d }: { d: Plan }) {
  const { ep, et, total: H, bas: q } = d, Y: Axe = (y) => H - y, yb = d.yf - ep * d.co;
  return (
    <Figure cadre={[-M, -45, d.L + M + 25, H + q + 100]}>
      {(t) => (
        <>
          {d.hauts.map((y) => (
            <g key={y}>
              <Rect x={-10} y={Y(y)} w={d.L + 20} h={d.th} c={GRIS} stroke={ACIER} />
              <path d={`M-10 ${Y(y - et)}h${d.L + 20}`} stroke={ACIER} strokeDasharray="4 4" />
            </g>
          ))}
          <Rect x={0} y={Y(d.hA)} w={d.L} h={d.hA} />
          {d.xc.map((x) => (
            <g key={x}>
              <path d={`M${x - d.W / 2 + 8} ${Y(d.cy)}A${d.W / 2 - 8} ${H - d.cy} 0 0 1 ${x + d.W / 2 - 8} ${Y(d.cy)}z`} {...FANTOME} />
              {[x - d.W / 2, x + d.W / 2 - 42].map((u) => <rect key={u} x={u} y={Y(d.cy + 50)} width="42" height={50 + d.hr} rx="20" {...FANTOME} />)}
            </g>
          ))}
          {d.gx.map((x) => <Rect key={x} x={x - ep / 2} y={Y(yb)} w={ep} h={yb - d.yC + d.hg} />)}
          <Rect x={0} y={Y(d.yf)} w={d.L} h={ep * d.co} />
          <CoteH a={0} b={d.L} y={H + q + 40} t={t} />
          <CoteV a={Y(d.hA)} b={H} x={-20} t={t} />
          <CoteV a={0} b={H} x={-62} t={t}>{`≈ ${nf(H)}`}</CoteV>
        </>
      )}
    </Figure>
  );
}

export function PlanCote({ d }: { d: Plan }) {
  const { ep, et, total: H, bas: q, ra: a, rb: b } = d, Y: Axe = (y) => H - y;
  const vers = (l: Point[]) => l.map(([z, y]): Point => [z, Y(y)]);
  return (
    <Figure cadre={[-M - et, -50, d.tot + M + 45, H + q + 105]}>
      {(t) => (
        <>
          <path d={`M${-et - 4} -20V${H + q + 10}`} stroke={MUR} strokeWidth="7" />
          {d.hauts.map((y) => <TasseauMur key={y} d={d} y={y} Y={Y} />)}
          <TasseauF d={d} Y={Y} />
          <g transform={`translate(${d.cz} ${Y(d.cy)}) rotate(${-d.ang})`}>
            <path d={`M${-a} 0A${a} ${b} 0 0 1 ${a} 0z`} {...FANTOME} />
            <rect x="-45" y="-50" width="80" height={50 + d.hr} rx="32" {...FANTOME} />
            <path d={`M${a * .84} ${-b * .54}Q${a + d.V} ${-b * .5} ${a + d.V} ${Math.min(20, d.hr)}L${a} 0z`} {...FANTOME} />
          </g>
          <Rect x={0} y={Y(d.hA)} w={ep} h={d.hA} />
          <Poly pts={vers(d.coupeC)} />
          <Poly pts={vers(d.coupeB)} />
          <Rect x={ep} y={Y(d.hA)} w={MOU} h={d.haut} c={MOUSSE} />
          <CoteH a={0} b={d.zf + ep * d.si} y={H + q + 40} t={t} />
          <CoteH a={-et} b={d.avant} y={-22} t={t}>{`≈ ${nf(d.tot)}`}</CoteH>
          <CoteV a={Y(d.hA)} b={H} x={-et - 25} t={t} />
          <CoteV a={0} b={H} x={-et - 65} t={t}>{`≈ ${nf(H)}`}</CoteV>
          <CoteV a={Y(d.hA)} b={Y(d.yr)} x={d.zf + t * 2.6} t={t}>{nf(d.haut)}</CoteV>
          <Texte x={d.zf - 5} y={Y(d.yC - d.hg * .35)} fill={BLEU} fontWeight="600">{`pente ${nf(d.ang)}°`}</Texte>
        </>
      )}
    </Figure>
  );
}

export function PlanDessus({ d }: { d: Plan }) {
  const { ep, et } = d;
  return (
    <Figure cadre={[-M, -et - 15, d.L + M + 25, d.tot + 80]}>
      {(t) => (
        <>
          <path d={`M-20 ${-et - 4}H${d.L + 20}`} stroke={MUR} strokeWidth="7" />
          <Rect x={-10} y={-et} w={d.L + 20} h={et} c={GRIS} stroke={ACIER} />
          <Rect x={0} y={0} w={d.L} h={ep} />
          <Rect x={0} y={ep} w={d.L} h={d.zf - ep} />
          <Rect x={0} y={ep} w={d.L} h={MOU} c={MOUSSE} />
          {d.gx.map((x) => <Rect key={x} x={x - ep / 2} y={ep} w={ep} h={d.Lg * d.co} c="none" strokeDasharray="5 4" />)}
          {d.xc.map((x) => <ellipse key={x} cx={x} cy={d.cz} rx={d.W / 2 - 8} ry={d.cz - ep - MOU} {...FANTOME} />)}
          <CoteH a={0} b={d.L} y={d.avant + 45} t={t} />
          <CoteH a={d.xc[0]} b={d.xc[1]} y={d.cz} t={t} />
          <CoteV a={0} b={d.zf} x={-20} t={t} />
          <CoteV a={-et} b={d.avant} x={-62} t={t}>{`≈ ${nf(d.tot)}`}</CoteV>
        </>
      )}
    </Figure>
  );
}

/** Le tasseau qui porte, celui du dessus, et le haut du support. */
export function PlanAccroche({ d }: { d: Plan }) {
  const { ep, et } = d, y0 = d.hA - d.tk, y1 = y0 + d.pas, bas = y0 - d.th - 25, Y: Axe = (y) => y1 - y;
  return (
    <Figure cadre={[-et - 95, -22, et + 215, y1 - bas + 30]} mini={22}>
      {(t) => (
        <>
          <path d={`M${-et - 3} -14V${Y(bas)}`} stroke={MUR} strokeWidth="6" />
          <TasseauMur d={d} y={y0} Y={Y} />
          <TasseauMur d={d} y={y1} Y={Y} />
          <TasseauF d={d} Y={Y} />
          <Rect x={0} y={Y(d.hA)} w={ep} h={d.hA - bas} />
          <Texte x={-et / 2} y={Y(d.hA - d.tk / 2)} fontWeight="700">F</Texte>
          <Texte x={ep / 2} y={Y(y0 - d.th / 2)} fontWeight="700">A</Texte>
          <CoteV a={Y(y1)} b={Y(y0)} x={-et - 62} t={t} />
          <CoteV a={Y(y1 - et)} b={Y(y1 - d.th)} x={-et - 20} t={t} />
          <CoteV a={Y(y1 - d.th)} b={Y(y0)} x={-et - 20} t={t} />
          <CoteV a={Y(y1)} b={Y(y1 - d.th)} x={t * 1.9} t={t} />
          <CoteV a={Y(y1 - d.th)} b={Y(d.hA)} x={t * 1.9} t={t} />
        </>
      )}
    </Figure>
  );
}

function Contour({ d, p }: { d: Plan; p: Piece }) {
  if (p.trace) return <path d={`M${d.hg * d.si} 0H${p.l}V${d.nez}L0 ${p.w}z`} fill={PIN} stroke={BORD} />;
  return (
    <>
      <Rect x={0} y={0} w={p.l} h={p.w} />
      {p.c === 'F' && <path d={`M0 ${d.tk}H${p.l}`} stroke={BORD} strokeDasharray="8 6" />}
    </>
  );
}

/** Plan de découpe d'un panneau. */
export function PlanPanneau({ d, n }: { d: Plan; n: Panneau }) {
  return (
    <Figure cadre={[-70 - d.pl * .02, -20 - d.pl * .06, d.pl + 80 + d.pl * .02, d.pw + 30 + d.pl * .06]} mini={34}>
      {(t) => (
        <>
          <Rect x={0} y={0} w={d.pl} h={d.pw} c="#f4f6f8" stroke={MUR} />
          {n.b.map((b) => (
            <g key={`${b.p.c}-${b.i}`} transform={`translate(${b.x} ${b.y})`}>
              {b.p.trace && <Rect x={0} y={0} w={b.l} h={b.w} c="none" strokeDasharray="4 4" />}
              <Contour d={d} p={b.p} />
              <Texte x={b.l * (b.p.trace ? .4 : .5)} y={b.w * (b.p.trace ? .35 : .5) - (b.p.trace ? 0 : t * .45)} fontWeight="700">{b.p.c}</Texte>
              {!b.p.trace && <Texte x={b.l / 2} y={b.w / 2 + t * .55} fontSize={t * .72}>{`${nf(b.l)} × ${nf(b.w)}`}</Texte>}
            </g>
          ))}
          <CoteH a={0} b={d.pl} y={-14} t={t} />
          <CoteV a={0} b={d.pw} x={-20} t={t} />
        </>
      )}
    </Figure>
  );
}

/** Une pièce à plat, avec ses trous ou son tracé. */
export function PlanPiece({ d, p }: { d: Plan; p: Piece }) {
  const mg = p.l * .16 + 14;
  return (
    <Figure cadre={[-mg, -mg * .75, p.l + mg * (p.trace ? 1.6 : 1.15), p.w + mg * 1.6]} mini={26}>
      {(t) => (
        <>
          <Contour d={d} p={p} />
          {p.trous.map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r={Math.max(3, p.l / 110)} fill="#1b2430" />)}
          <CoteH a={0} b={p.l} y={p.w + mg * .65} t={t} />
          <CoteV a={0} b={p.w} x={-mg * .55} t={t} />
          {p.bas && <Texte x={p.l / 2} y={-t * .9}>{p.bas}</Texte>}
          {p.trace && <><CoteH a={0} b={d.hg * d.si} y={-t * .7} t={t} /><CoteV a={0} b={d.nez} x={p.l + t * 1.5} t={t} /></>}
        </>
      )}
    </Figure>
  );
}

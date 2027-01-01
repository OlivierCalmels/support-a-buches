// Maquette 3D : le même modèle sert à l'écran et aux images des étapes.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { Code, Plan, Point } from './calcul';
import { etapes } from './etapes';

export type Vue = 'q' | 'f' | 'c' | 'b';
const COUL: Record<Code, string> = { A: '#d9a956', B: '#ecc987', C: '#c9923f', F: '#b97f33' };
const BORD = '#6d4a1c';
type Trois = [number, number, number];
type Solide = THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
interface PieceBois { code: Code; m: Solide; pos: THREE.Vector3; ecl: THREE.Vector3; groupe: number }
interface Casque { g: THREE.Group; y: number }

export const IMAGE = { l: 720, h: 520 };

export class Maquette {
  private rendu: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private cam = new THREE.PerspectiveCamera(32, 1, 10, 8000);
  private orb: OrbitControls;
  private pieces: PieceBois[] = [];
  private casques: Casque[] = [];
  private murs: Solide[] = [];
  private prevu = 0;
  private plan!: Plan;
  private canevas: HTMLCanvasElement;

  /** Lève une erreur si l'appareil n'a pas de 3D. */
  constructor(canevas: HTMLCanvasElement) {
    this.canevas = canevas;
    this.rendu = new THREE.WebGLRenderer({ canvas: canevas, antialias: true, preserveDrawingBuffer: true });
    this.scene.background = new THREE.Color('#eef3f9');
    this.scene.add(new THREE.HemisphereLight('#fff', '#a89c88', 2.2));
    const soleil = new THREE.DirectionalLight('#fff', 1.9);
    soleil.position.set(400, 900, 800);
    this.scene.add(soleil);
    this.orb = new OrbitControls(this.cam, canevas);
    this.orb.addEventListener('change', this.dessiner);
  }

  fermer() {
    cancelAnimationFrame(this.prevu);
    this.vider();
    this.orb.dispose();
    this.rendu.dispose();
  }

  private dessiner = () => {
    if (!this.prevu) this.prevu = requestAnimationFrame(() => { this.prevu = 0; this.rendu.render(this.scene, this.cam); });
  };

  private vider() {
    for (const o of [...this.pieces.map((p) => p.m), ...this.casques.map((c) => c.g), ...this.murs]) {
      this.scene.remove(o);
      o.traverse((e) => {
        if (e instanceof THREE.Mesh || e instanceof THREE.LineSegments) { e.geometry.dispose(); (e.material as THREE.Material).dispose(); }
      });
    }
    this.pieces = []; this.casques = []; this.murs = [];
  }

  private solide(geo: THREE.BufferGeometry, color: string, bord: string, roughness: number): Solide {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness }));
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), new THREE.LineBasicMaterial({ color: bord })));
    this.scene.add(m);
    return m;
  }

  private piece(code: Code, geo: THREE.BufferGeometry, pos: Trois, ecl: Trois, groupe: number, rot?: Trois) {
    const m = this.solide(geo, COUL[code], BORD, .8);
    if (rot) m.rotation.set(...rot);
    m.position.set(...pos);
    this.pieces.push({ code, m, pos: new THREE.Vector3(...pos), ecl: new THREE.Vector3(...ecl), groupe });
  }

  construire(d: Plan) {
    this.plan = d;
    this.vider();
    const { ep, et } = d, x0 = d.L / 2, boite = (...a: Trois) => new THREE.BoxGeometry(...a);
    const profil = (pts: Point[], depth: number) => {
      const s = new THREE.Shape();
      pts.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b)));
      s.closePath();
      return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
    };
    this.piece('F', profil([[-et, -d.th], [0, -d.tk], [0, 0], [-et, 0]], d.L), [x0, d.hA, 0], [0, 0, -170], 3, [0, -Math.PI / 2, 0]);
    d.hauts.forEach((y) => {
      const m = this.solide(profil([[-et, -d.th], [0, -d.th], [0, 0], [-et, -et]], d.lm), '#aebccc', '#4a5a6c', .9);
      m.rotation.y = -Math.PI / 2;
      m.position.set(d.lm / 2, y, 0);
      this.murs.push(m);
    });
    this.piece('A', boite(d.L, d.hA, ep), [0, d.hA / 2, ep / 2], [0, 0, -90], 1);
    this.piece('B', boite(d.L, ep, d.PB), [0, d.yr + d.PB / 2 * d.si - ep / 2 * d.co, ep + d.PB / 2 * d.co + ep / 2 * d.si], [0, 110, 30], 2, [-d.al, 0, 0]);
    d.gx.forEach((x) => this.piece('C', profil(d.coupeC, ep), [x - x0 + ep / 2, 0, 0], [0, -50, 60], 1, [0, -Math.PI / 2, 0]));
    d.xc.forEach((x) => this.casque(x - x0));
  }

  private casque(x: number) {
    const d = this.plan, g = new THREE.Group(), w = d.W / 2 - 8, a = d.ra, b = d.rb;
    const mat = (color: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: .45, side: THREE.DoubleSide, ...o });
    const ajouter = (geo: THREE.BufferGeometry, m: THREE.Material, pos: Trois, taille: Trois) => {
      const o = new THREE.Mesh(geo, m);
      o.position.set(...pos);
      o.scale.set(...taille);
      g.add(o);
    };
    ajouter(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), mat('#2b62ad'), [0, 0, 0], [w, b, a]);
    ajouter(new THREE.TorusGeometry(1, .05, 10, 48).rotateX(Math.PI / 2), mat('#16345f'), [0, 0, 0], [w * .96, 90, a * .96]);
    // Visière : bande courbe devant la coque.
    ajouter(new THREE.CylinderGeometry(.93, 1, 1, 32, 1, true, -1.05, 2.1), mat('#9cc4ec', { transparent: true, opacity: .5 }), [0, 45 - Math.min(20, d.hr) / 2, 0], [w + 4, 90, a + d.V]);
    for (const c of [-1, 1]) ajouter(new THREE.SphereGeometry(1, 24, 16), mat('#16345f'), [c * (d.W / 2 - 15), (30 - d.hr) / 2, -5], [15, (30 + d.hr) / 2, 42]);
    g.rotation.x = -d.al;
    g.position.set(x, d.cy, d.cz);
    this.scene.add(g);
    this.casques.push({ g, y: d.cy });
  }

  /** Écarte les pièces (0 à 1), montre ou cache les casques et les tasseaux du mur. */
  eclater(v: number, casques: boolean, murs: boolean) {
    this.pieces.forEach((p) => p.m.position.copy(p.pos).addScaledVector(p.ecl, v));
    this.casques.forEach((c) => { c.g.visible = casques; c.g.position.y = c.y + v * 260; });
    this.murs.forEach((m) => { m.visible = murs; m.position.z = -v * 330; });
    this.dessiner();
  }

  ajuster = () => {
    const w = this.canevas.clientWidth, h = this.canevas.clientHeight;
    if (!w) return;
    this.rendu.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.rendu.setSize(w, h, false);
    this.cam.aspect = w / h;
    this.cam.updateProjectionMatrix();
    this.dessiner();
  };

  vue(v: Vue) {
    const d = this.plan, p: Trois = ({ q: [.75, .5, 1.05], f: [0, .05, 1], c: [1, .05, .01], b: [.5, -.75, .9] } satisfies Record<Vue, Trois>)[v];
    const c = new THREE.Vector3(0, d.total * .5, d.zf * .5), k = Math.max(d.total, d.L / this.cam.aspect) * 2.35;
    this.cam.position.set(...p).normalize().multiplyScalar(k).add(c);
    this.orb.target.copy(c);
    this.orb.update();
    this.dessiner();
  }

  /** Met en couleur la pièce touchée et donne son code. */
  toucher(clientX: number, clientY: number): Code | undefined {
    const r = this.canevas.getBoundingClientRect(), rayon = new THREE.Raycaster();
    rayon.setFromCamera(new THREE.Vector2((clientX - r.x) / r.width * 2 - 1, 1 - (clientY - r.y) / r.height * 2), this.cam);
    const objet = rayon.intersectObjects(this.pieces.map((p) => p.m), false)[0]?.object;
    this.pieces.forEach((p) => p.m.material.emissive.set(p.m === objet ? '#7a4a00' : '#000'));
    this.dessiner();
    return this.pieces.find((p) => p.m === objet)?.code;
  }

  /** Photographie chaque étape du montage. Appeler `eclater` ensuite pour rétablir la vue. */
  images(): string[] {
    const cam = new THREE.PerspectiveCamera(32, IMAGE.l / IMAGE.h, 10, 6000), gris = new THREE.MeshStandardMaterial({ color: '#dfe5ec', roughness: 1 });
    this.rendu.setPixelRatio(1);
    this.rendu.setSize(IMAGE.l, IMAGE.h, false);
    const images = etapes(this.plan).map((e) => {
      const origine = new Map<Solide, THREE.MeshStandardMaterial>(), cadre = new THREE.Box3();
      const cadrer = (o: THREE.Object3D) => { if (o.visible) { o.updateWorldMatrix(true, true); cadre.expandByObject(o); } };
      this.pieces.forEach((p) => {
        const ajoutee = e.v.includes(p.groupe);
        p.m.visible = ajoutee || !!e.avec?.includes(p.groupe);
        p.m.position.copy(p.pos).addScaledVector(p.ecl, e.ecl || (ajoutee && e.ec) || 0);
        if (!ajoutee && e.v.length) { origine.set(p.m, p.m.material); p.m.material = gris; }
        cadrer(p.m);
      });
      this.casques.forEach((c) => { c.g.visible = !!e.casques; c.g.position.y = c.y; cadrer(c.g); });
      this.murs.forEach((m) => { m.visible = !!e.mur; m.position.z = 0; cadrer(m); });
      const s = cadre.getBoundingSphere(new THREE.Sphere());
      const dir = (e.dos ? new THREE.Vector3(.9, .4, -1) : new THREE.Vector3(.6, .45, 1)).normalize();
      cam.position.copy(s.center).addScaledVector(dir, s.radius / Math.sin(.279) * .92);
      cam.lookAt(s.center);
      this.rendu.render(this.scene, cam);
      const image = this.canevas.toDataURL('image/webp', .85);
      origine.forEach((m, p) => { p.material = m; });
      return image;
    });
    gris.dispose();
    this.pieces.forEach((p) => { p.m.visible = true; });
    this.ajuster();
    return images;
  }
}

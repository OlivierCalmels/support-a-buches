import type { ReactNode } from 'react';

export interface Projet { dossier: string; titre: string; texte: string; note: string; dessin: ReactNode }

/** Les projets de l'accueil, dans l'ordre d'affichage. Un projet = un dossier et une entrée ici. */
export const PROJETS: Projet[] = [
  {
    dossier: 'abri-bois/',
    titre: 'Abri bois',
    texte: 'L’abri à bûches : plans, découpe, montage et suivi du chantier.',
    note: 'Protégé par mot de passe',
    dessin: <svg viewBox="0 0 400 200" aria-hidden><path d="M84 176h232" stroke="#8b97a6" strokeWidth="6"/><g fill="#e6bd72" stroke="#6d4a1c" strokeWidth="2.5"><path d="M104 72h14v104h-14zM282 50h14v126h-14z"/><path d="M84 66 316 34v12L84 78z"/></g><g fill="#f3dcae" stroke="#6d4a1c" strokeWidth="2.5"><circle cx="138" cy="159" r="15"/><circle cx="169" cy="159" r="15"/><circle cx="200" cy="159" r="15"/><circle cx="231" cy="159" r="15"/><circle cx="262" cy="159" r="15"/><circle cx="153" cy="132" r="15"/><circle cx="184" cy="132" r="15"/><circle cx="215" cy="132" r="15"/><circle cx="246" cy="132" r="15"/></g></svg>,
  },
  {
    dossier: 'casques/',
    titre: 'Supports de casque',
    texte: 'Une tablette inclinée à accrocher sur des tasseaux à 45°, pour deux casques à visière et protège-oreilles.',
    note: 'Première version, cotes à préciser',
    dessin: <svg viewBox="0 0 400 200" aria-hidden><g fill="#e6bd72" stroke="#6d4a1c" strokeWidth="2.5"><path d="M88 140h224v34H88z"/><path d="M80 130h240v10H80z"/><path d="M98 140h9v34h-9zM293 140h9v34h-9z"/></g><g fill="#1d4f91"><path d="M96 92a44 52 0 0 1 88 0v8q-8 18-18 12V96h-52v16q-10 6-18-12z"/><path d="M216 92a44 52 0 0 1 88 0v8q-8 18-18 12V96h-52v16q-10 6-18-12z"/></g><g fill="#a9c7ea" stroke="#1d4f91" strokeWidth="2.5"><path d="M102 78q38-14 76 0v18q-38-10-76 0zM222 78q38-14 76 0v18q-38-10-76 0z"/></g></svg>,
  },
];

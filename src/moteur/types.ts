// Formes des données du jeu (lues depuis src/donnees/*.json).

export interface Salle {
  id: string;
  numero: number;
  nom: string;
  titre: string;
  strate: 'egypte' | 'italie' | 'les-deux';
  lieu: string;
  aller: string;
  legende: string;
  image?: string;
  recit: string;
  sortie?: boolean;
  carte: { zone: number[]; etiquette: number[] };
}

export interface Passage {
  id: string;
  entre: string[];
  tours: number;
  condition: string;
}

export interface Fin {
  id: string;
  ambiance: string;
  surtitre: string;
  titre: string;
  avertissement?: string;
  paragraphes: string[];
  ecriture?: string;
}

export interface Reglages {
  esprit: { depart: number; maximum: number };
  torche: { departTours: number; huileTours: number; parTour: number };
  seuilAlertePourcent: number;
  motsAlerte: { esprit: string; torche: string };
  dureesReperes: { sortieIgnorant: number; sortieVerite: number };
  provisoire: { passagesFermesOuverts: boolean };
}

export interface Donnees {
  depart: string;
  salles: Salle[];
  passages: Passage[];
  fins: Fin[];
  reglages: Reglages;
}

export type IdFin = 'abandon' | 'sortir-ignorant';

export interface Etat {
  salle: string;
  tour: number; // tours écoulés depuis le début
  torche: number; // tours de lumière restants
  visitees: string[];
  dernierTrajet: number; // tours du dernier déplacement (0 au départ)
  fin: IdFin | null;
}

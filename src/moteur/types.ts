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
  actions: string[];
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
  de: { critiqueJusqua: number; echecGraveDes: number; echecGraveTorche: number };
  actions: { tours: number };
}

export interface Caracteristique {
  id: string;
  nom: string;
}

export interface Profil {
  id: string;
  nom: string;
  sousTitre: string;
  forts: string[];
  faibles: string[];
  fortsTexte?: string;
  atout: string; // jamais affiché
  valeurs: Record<string, number>;
  image: string;
  planche: string;
  note: string;
}

export type Resultat = 'critique' | 'reussite' | 'echec' | 'grave';

export interface Action {
  id: string;
  libelle: string;
  caracteristique: string;
  textes: Record<Resultat, string>;
}

export interface Jet {
  action: string;
  caracteristique: string;
  valeur: number; // la caractéristique, en %
  de: number; // le résultat du d100
  resultat: Resultat;
}

export interface Donnees {
  depart: string;
  salles: Salle[];
  passages: Passage[];
  fins: Fin[];
  caracteristiques: Caracteristique[];
  profils: Profil[];
  actions: Action[];
  reglages: Reglages;
}

export type IdFin = 'abandon' | 'sortir-ignorant';

export interface Etat {
  profil: string;
  salle: string;
  tour: number; // tours écoulés depuis le début
  torche: number; // tours de lumière restants
  visitees: string[];
  dernierTrajet: number; // tours du dernier déplacement (0 si la dernière action n'était pas une marche)
  dernierJet: Jet | null;
  faites: string[]; // actions déjà tentées, sous la forme « salle:action »
  fin: IdFin | null;
}

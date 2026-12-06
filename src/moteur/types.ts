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
  trouvailles: Trouvaille[];
  carte: { zone: number[]; etiquette: number[] };
}

/** Ce qu'on peut trouver dans une salle, en réussissant une action (ou en arrivant). */
export interface Trouvaille {
  id: string;
  action: string; // examiner, fouiller, dechiffrer… ou « arrivee »
  objets?: string[];
  indices?: string[];
  fauxIndice?: string; // noté à la place de l'indice quand l'Esprit est bas
  apaise?: boolean; // trace humaine : l'Isolement baisse
  profil?: string; // réservé à un profil (atout caché)
  texte: string;
}

export type CategorieObjet = 'huile' | 'reconfort' | 'cle' | 'rituel' | 'trace';

export interface Objet {
  id: string;
  nom: string;
  categorie: CategorieObjet;
  etiquette: string;
  image?: string;
  garde?: boolean; // ne peut pas être laissé
  description: string;
  note: string;
  utiliser?: string;
  texteUtilise?: string;
}

export interface Indice {
  id: string;
  titre: string;
  resume: string;
  image?: string;
  legende: string;
  description: string;
  note: string;
  faux?: boolean;
  marge?: string;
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
  ecritureHallucination?: boolean;
}

export interface Reglages {
  esprit: {
    depart: number;
    maximum: number;
    impossible: number;
    noirParTour: number;
    echecGrave: number;
    dechiffrer: Record<Resultat, number>;
  };
  isolement: { parTour: number; palier: number; ecrire: number; trace: number; seuilHallucinations: number };
  folie: { troubleSous: number; delirantSous: number };
  torche: { departTours: number; maximum: number; huileTours: number; parTour: number };
  inventaire: { places: number };
  objets: { toursUtiliser: number };
  reconfort: { esprit: number; bonusChirurgien: number };
  indices: { fauxSous: number };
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
  objets: Objet[];
  indices: Indice[];
  textes: TextesDuJeu;
  reglages: Reglages;
}

export interface TextesDuJeu {
  ecrire: { libelle: string; texte: string };
  regle: string;
  hallucinations: string[];
  etatsProfil: Record<EtatFolie, string>;
}

export type EtatFolie = 'lucide' | 'trouble' | 'delirant';

export type IdFin = 'folie' | 'abandon' | 'sortir-ignorant';

export interface Etat {
  profil: string;
  salle: string;
  tour: number; // tours écoulés depuis le début
  torche: number; // tours de lumière restants
  esprit: number;
  isolement: number; // caché, jamais affiché
  visitees: string[];
  dernierTrajet: number; // tours du dernier déplacement (0 si la dernière action n'était pas une marche)
  dernierJet: Jet | null;
  aEcrit: boolean; // la dernière action était « écrire dans le carnet »
  faites: string[]; // actions déjà tentées, sous la forme « salle:action »
  fin: IdFin | null;
  inventaire: string[]; // objets portés (l'huile peut y être plusieurs fois)
  sol: Record<string, string[]>; // objets laissés (ou pas pris faute de place), par salle
  indices: string[]; // indices notés dans le carnet, dans l'ordre
  trouvees: string[]; // trouvailles déjà faites
  utilises: string[]; // objets réconfortants déjà utilisés (ils restent comme souvenirs)
  nouvelles: string[]; // trouvailles de la dernière action (pour le récit)
  restesAuSol: string[]; // objets trouvés à la dernière action mais laissés faute de place
  objetUtilise: string | null; // objet utilisé à la dernière action
}

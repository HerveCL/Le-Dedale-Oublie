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
  deduction?: string; // phrase de la page « Ce que je sais »
  faux?: boolean;
  marge?: string;
}

export interface Passage {
  id: string;
  entre: string[];
  tours: number;
  condition: string;
  texteFerme?: string; // ce que le lieutenant voit d'un passage encore fermé
}

export interface VarianteFin {
  si: string; // indice ou objet qui ajoute la variante
  paragraphe?: string;
  ecriture?: string;
}

export interface Fin {
  id: string;
  variantes?: VarianteFin[];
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
  enigmes: { tours: number; deEchecEsprit: number; deGraveEsprit: number; tambourEssais: number; tambourAtteintEsprit: number };
  verite: { indices: string[]; traces: string[] };
  creatures: { pasTous: number; fuirTours: number; atteintEsprit: number; repousserEsprit: number; souffleTorche: number; repitTours: number };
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
  enigmes: Enigme[];
  fiches: Fiche[];
  creatures: Creature[];
  textes: TextesDuJeu;
  reglages: Reglages;
}

export interface TextesDuJeu {
  ecrire: { libelle: string; texte: string };
  regle: string;
  hallucinations: string[];
  etatsProfil: Record<EtatFolie, string>;
  recit: {
    objectifs: { apres: string | null; texte: string }[];
    ceQueJeSais: { titre: string; vide: string };
    sortieSansVerite: { texte: string; confirmer: string; rester: string; cout: string };
  };
  generique: { titre: string; sousTitre: string; lieu: string; lignes: string[]; ecriture: string; entrer: string; passer: string };
}

export type EtatFolie = 'lucide' | 'trouble' | 'delirant';

export type IdFin = 'folie' | 'abandon' | 'sortir-ignorant' | 'verite';

export type TypeEnigme = 'zodiaque' | 'frise' | 'registre' | 'tambour';

export interface Enigme {
  id: string;
  type: TypeEnigme;
  salle: string;
  choix: string;
  titre: string;
  legende: string;
  intro: string;
  solution: string[];
  signes?: { id: string; nom: string; figure: string }[];
  scenes?: { texte: string; detail: string }[];
  fragments?: { id: string; nom: string }[];
  noms?: { id: string; nom: string }[];
  ecartes?: Record<string, string[]>; // noms écartés d'office, par profil
  fixes?: Record<string, number[]>; // places déjà remplies d'office, par profil
  de: { caracteristique: string; profils?: Record<string, string> };
  vision: { esprit: number; profils?: Record<string, number>; texte: string };
  echec: { esprit: number; texte: string };
  atteint?: { texte: string };
  aides: Record<string, string>;
  revelation: { indice: string; objet?: string; texte: string; texteSiIndice?: { indice: string; texte: string } };
}

export type Voie = 'reflexion' | 'de' | 'vision';

export interface TentativeEnigme {
  enigme: string;
  voie: Voie;
  resultat: 'reussie' | 'ratee' | 'grave' | 'atteint';
  de?: number;
  valeur?: number;
  caracteristique?: string;
}

export interface Creature {
  id: string;
  nom: string;
  ronde: string[]; // salles parcourues en boucle, un pas tous les reglages.creatures.pasTous tours
  legende: string;
  image?: string; // planche gravée (absente : cadre vide avec sa légende)
  apparition: string;
  proche: string;
  cache: string;
  atteint: string;
  souffle: string;
  repousse: string;
  fuite: string;
}

export type IssueRencontre = 'cache' | 'atteint' | 'souffle' | 'repousse' | 'fuite';

export interface IssueDeRencontre {
  creature: string;
  issue: IssueRencontre;
  de?: number;
  valeur?: number;
}

export interface Fiche {
  id: string;
  titre: string;
  verdict: string;
  texte: string;
}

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
  enigmes: string[]; // énigmes résolues
  essais: Record<string, number>; // essais ratés en cours (le tambour en compte 3)
  derniereEnigme: TentativeEnigme | null; // dernière tentative, pour l'affichage
  precedente: string | null; // salle d'où il vient (pour fuir)
  rencontre: string | null; // créature face à lui : il faut fuir, se cacher ou la repousser
  ecartees: Record<string, number>; // créature écartée : elle ne revient pas avant ce tour
  derniereRencontre: IssueDeRencontre | null; // comment s'est finie la dernière rencontre
}

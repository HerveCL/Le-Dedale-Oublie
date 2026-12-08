import './styles/base.css';
import { lireParametres } from './moteur/parametres';
import { donneesDuJeu } from './moteur/donnees';
import { verifierDonnees } from './moteur/verifierDonnees';
import { lancerJeu } from './ecrans/jeu';
import { creerHasard } from './moteur/hasard';

const parametres = lireParametres(window.location.search);
if (parametres.rapide) document.documentElement.classList.add('rapide');

const donnees = parametres.sansCreatures ? { ...donneesDuJeu, creatures: [] } : donneesDuJeu;
const problemes = verifierDonnees(donnees);
if (problemes.length > 0) {
  // Données incohérentes : on le signale clairement (les tests échouent sur toute erreur console).
  console.error(`Données du jeu incohérentes :\n${problemes.join('\n')}`);
}

const racine = document.getElementById('jeu');
if (racine) lancerJeu(racine, donnees, creerHasard(parametres.graine), parametres.rapide);

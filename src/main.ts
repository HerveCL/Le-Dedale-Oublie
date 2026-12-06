import './styles/base.css';
import { lireParametres } from './moteur/parametres';
import { afficherEcranPrincipal } from './ecrans/ecranPrincipal';

const parametres = lireParametres(window.location.search);
if (parametres.rapide) document.documentElement.classList.add('rapide');

const racine = document.getElementById('jeu');
if (racine) afficherEcranPrincipal(racine);

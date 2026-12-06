import type { Donnees } from './types';

const IDENTIFIANT = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const CONDITIONS = ['libre', 'cle-bronze', 'enigme-1', 'enigme-2', 'enigme-3', 'enigme-4', 'cocarde'];

/**
 * Vérifie que les données se tiennent : identifiants bien formés et uniques,
 * chaque salle citée existe. Renvoie la liste des problèmes (vide si tout va bien).
 */
export function verifierDonnees(d: Donnees): string[] {
  const problemes: string[] = [];
  const salles = new Set<string>();
  for (const s of d.salles) {
    if (!IDENTIFIANT.test(s.id)) problemes.push(`Identifiant de salle mal formé : « ${s.id} »`);
    if (salles.has(s.id)) problemes.push(`Salle en double : « ${s.id} »`);
    salles.add(s.id);
  }
  if (!salles.has(d.depart)) problemes.push(`Salle de départ inconnue : « ${d.depart} »`);
  if (!d.salles.some((s) => s.sortie)) problemes.push('Aucune salle de sortie');

  const passages = new Set<string>();
  for (const p of d.passages) {
    if (!IDENTIFIANT.test(p.id)) problemes.push(`Identifiant de passage mal formé : « ${p.id} »`);
    if (passages.has(p.id)) problemes.push(`Passage en double : « ${p.id} »`);
    passages.add(p.id);
    if (p.entre.length !== 2) problemes.push(`Le passage « ${p.id} » doit relier deux salles`);
    for (const s of p.entre) {
      if (!salles.has(s)) problemes.push(`Le passage « ${p.id} » cite une salle inconnue : « ${s} »`);
    }
    if (!(p.tours >= 1)) problemes.push(`Le passage « ${p.id} » doit coûter au moins 1 tour`);
    if (!CONDITIONS.includes(p.condition)) {
      problemes.push(`Condition inconnue sur « ${p.id} » : « ${p.condition} »`);
    }
  }
  for (const id of ['abandon', 'sortir-ignorant']) {
    if (!d.fins.some((f) => f.id === id)) problemes.push(`Fin manquante : « ${id} »`);
  }
  return problemes;
}

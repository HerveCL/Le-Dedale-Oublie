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
  const caracs = new Set(d.caracteristiques.map((c) => c.id));
  const actions = new Set(d.actions.map((a) => a.id));
  for (const a of d.actions) {
    if (!IDENTIFIANT.test(a.id)) problemes.push(`Identifiant d'action mal formé : « ${a.id} »`);
    if (!caracs.has(a.caracteristique)) problemes.push(`L'action « ${a.id} » cite une caractéristique inconnue : « ${a.caracteristique} »`);
    for (const r of ['critique', 'reussite', 'echec', 'grave'] as const) {
      if (!a.textes[r]) problemes.push(`L'action « ${a.id} » n'a pas de texte « ${r} »`);
    }
  }
  for (const s of d.salles) {
    for (const a of s.actions) if (!actions.has(a)) problemes.push(`La salle « ${s.id} » cite une action inconnue : « ${a} »`);
  }
  for (const p of d.profils) {
    if (!IDENTIFIANT.test(p.id)) problemes.push(`Identifiant de profil mal formé : « ${p.id} »`);
    for (const c of caracs) {
      const v = p.valeurs[c];
      if (!(v >= 1 && v <= 99)) problemes.push(`Le profil « ${p.id} » n'a pas de valeur valable pour « ${c} »`);
    }
    for (const c of [...p.forts, ...p.faibles, ...Object.keys(p.valeurs)]) {
      if (!caracs.has(c)) problemes.push(`Le profil « ${p.id} » cite une caractéristique inconnue : « ${c} »`);
    }
  }
  const objets = new Set<string>();
  for (const o of d.objets) {
    if (!IDENTIFIANT.test(o.id)) problemes.push(`Identifiant d'objet mal formé : « ${o.id} »`);
    if (objets.has(o.id)) problemes.push(`Objet en double : « ${o.id} »`);
    objets.add(o.id);
    if ((o.categorie === 'huile' || o.categorie === 'reconfort') && !(o.utiliser && o.texteUtilise)) {
      problemes.push(`L'objet « ${o.id} » doit dire comment on l'utilise`);
    }
  }
  const indices = new Set<string>();
  for (const i of d.indices) {
    if (!IDENTIFIANT.test(i.id)) problemes.push(`Identifiant d'indice mal formé : « ${i.id} »`);
    if (indices.has(i.id)) problemes.push(`Indice en double : « ${i.id} »`);
    indices.add(i.id);
  }
  const profils = new Set(d.profils.map((p) => p.id));
  const trouvailles = new Set<string>();
  for (const s of d.salles) {
    for (const t of s.trouvailles) {
      if (!IDENTIFIANT.test(t.id)) problemes.push(`Identifiant de trouvaille mal formé : « ${t.id} »`);
      if (trouvailles.has(t.id)) problemes.push(`Trouvaille en double : « ${t.id} »`);
      trouvailles.add(t.id);
      if (t.action !== 'arrivee' && !s.actions.includes(t.action)) {
        problemes.push(`La trouvaille « ${t.id} » demande une action absente de la salle : « ${t.action} »`);
      }
      for (const o of t.objets ?? []) if (!objets.has(o)) problemes.push(`La trouvaille « ${t.id} » cite un objet inconnu : « ${o} »`);
      for (const i of [...(t.indices ?? []), ...(t.fauxIndice ? [t.fauxIndice] : [])]) {
        if (!indices.has(i)) problemes.push(`La trouvaille « ${t.id} » cite un indice inconnu : « ${i} »`);
      }
      if (t.profil && !profils.has(t.profil)) problemes.push(`La trouvaille « ${t.id} » cite un profil inconnu : « ${t.profil} »`);
    }
  }
  if (!objets.has('cocarde')) problemes.push('Objet manquant : « cocarde » (ouvre la faille)');
  for (const id of ['folie', 'abandon', 'sortir-ignorant']) {
    if (!d.fins.some((f) => f.id === id)) problemes.push(`Fin manquante : « ${id} »`);
  }
  return problemes;
}

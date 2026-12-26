// Lit donnees/programmes.json et répond aux questions de l'affichage : qu'est-ce qui passe, quand, où.
// Toutes les heures sont celles de Paris, quel que soit le fuseau du visiteur.

const FUSEAU = 'Europe/Paris';
export const MINUTE = 60_000;
const DEBUT_JOURNEE = 6 * 60; // une journée de télé va de 6 h à 6 h

/* ---------- Heure de Paris ---------- */

const horloge = new Intl.DateTimeFormat('fr-FR', {
  timeZone: FUSEAU, hourCycle: 'h23',
  year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric',
});
const lire = (instant) => Object.fromEntries(horloge.formatToParts(instant).map((p) => [p.type, Number(p.value)]));

// Instant qui correspond à une heure affichée à Paris. `minutes` compte depuis minuit et peut dépasser 24 h.
const memoire = new Map();
export function instantParis(annee, mois, jour, minutes) {
  const mur = Date.UTC(annee, mois - 1, jour, 0, minutes);
  if (!memoire.has(mur)) {
    const decalage = (t) => { const p = lire(t); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(t / 1000) * 1000; };
    memoire.set(mur, mur - decalage(mur - decalage(mur)));
  }
  return memoire.get(mur);
}

const formatHeure = new Intl.DateTimeFormat('fr-FR', { timeZone: FUSEAU, hourCycle: 'h23', hour: '2-digit', minute: '2-digit' });
const formatJour = new Intl.DateTimeFormat('fr-FR', { timeZone: FUSEAU, weekday: 'long', day: 'numeric', month: 'long' });
export const heure = (t) => formatHeure.format(t);
export const jour = (t) => formatJour.format(t);

export function duree(ms) {
  const total = Math.max(1, Math.ceil(ms / MINUTE));
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (!h) return `${m}\u00a0min`;
  return m ? `${h}\u00a0h\u00a0${String(m).padStart(2, '0')}` : `${h}\u00a0h`;
}

// « Ce soir à 21:10 », « Demain à 09:00 », « Terminé à 20:45 »
export function quand(p, t) {
  if (p.debut == null) return 'Horaire non communiqué';
  if (p.fin != null && p.fin <= t) return `Terminé à ${heure(p.fin)}`;
  const a = lire(t);
  const minuit = (n) => instantParis(a.year, a.month, a.day + n, 0);
  if (p.debut >= minuit(2)) return `${jour(p.debut)} à ${heure(p.debut)}`.replace(/^./, (c) => c.toUpperCase());
  if (p.debut >= minuit(1)) return `Demain à ${heure(p.debut)}`;
  if (p.debut < minuit(0)) return `Hier à ${heure(p.debut)}`;
  return `${lire(p.debut).hour >= 18 ? 'Ce soir' : 'Aujourd’hui'} à ${heure(p.debut)}`;
}

/* ---------- Textes ---------- */

export const simplifier = (texte) => String(texte).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replaceAll('œ', 'oe').replaceAll('æ', 'ae');
const identifiant = (texte) => simplifier(texte).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'programme';

export const CATEGORIES = {
  Cinéma: ['film'],
  Séries: ['série'],
  Documentaires: ['documentaire', 'reportage'],
  Sport: ['sport'],
  Jeunesse: ['jeunesse'],
  Info: ['journal', 'météo', 'débat'],
  Divertissement: ['divertissement', 'jeu', 'magazine', 'musique'],
};
const categorieDuGenre = (genre) => Object.keys(CATEGORIES).find((c) => CATEGORIES[c].includes(genre)) ?? null;

/* ---------- Liens ---------- */

export function site(lien) {
  try {
    const u = new URL(lien);
    return u.protocol === 'https:' ? u.hostname.replace(/^www\./, '') : null;
  } catch { return null; }
}
// Un programme ne peut mener que vers le site officiel de sa chaîne. Tout autre lien est remplacé.
const lienOfficiel = (lien, chaine) => (site(lien) === chaine.site ? lien : chaine.lien);

/* ---------- Guide ---------- */

// Deux écritures acceptées pour `debut` et `fin` :
//   "20:50"                       programme d'exemple, répété chaque jour
//   "2026-12-26T20:50"            vraie date, heure de Paris (un décalage comme +01:00 ou Z est aussi accepté)
function lireDate(valeur) {
  const m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)(?::\d\d)?$/.exec(valeur ?? '');
  if (m) return instantParis(+m[1], +m[2], +m[3], m[4] * 60 + +m[5]);
  const t = Date.parse(valeur ?? '');
  return Number.isNaN(t) ? null : t;
}
function lireHeure(valeur) {
  const m = /^(\d\d):(\d\d)$/.exec(valeur ?? '');
  if (!m) return null;
  const minutes = m[1] * 60 + +m[2];
  return minutes < DEBUT_JOURNEE ? minutes + 1440 : minutes;
}

const jourTele = (t) => {
  const p = lire(t - DEBUT_JOURNEE * MINUTE);
  return { annee: p.year, mois: p.month, jour: p.day };
};

class Guide {
  constructor(brut, t) {
    this.exemple = brut.exemple === true;
    this.images = brut.images ?? null; // service qui fournit les images et les résumés des vrais programmes
    this.maj = lireDate(brut.maj);
    this.reference = JSON.stringify(jourTele(t));
    this.chaines = brut.chaines.filter((c) => site(c.lien)).map((c) => ({ ...c, site: site(c.lien) }));
    this.programmes = [];
    this.grilles = new Map(this.chaines.map((c) => [c.id, []]));

    const { annee, mois, jour: j } = jourTele(t);
    for (const p of brut.programmes) {
      const chaine = this.chaine(p.chaine);
      if (!chaine || !p.titre) continue;
      const debut = lireHeure(p.debut);
      if (debut == null) { this.ajouter(p, chaine, lireDate(p.debut), lireDate(p.fin)); continue; }
      let fin = lireHeure(p.fin);
      if (fin != null && fin <= debut) fin += 1440;
      for (const n of [-1, 0, 1]) this.ajouter(p, chaine, instantParis(annee, mois, j + n, debut), fin && instantParis(annee, mois, j + n, fin));
    }
    for (const [id, liste] of this.grilles) {
      // Un programme s'arrête au plus tard quand le suivant commence : deux cases ne se chevauchent jamais.
      const propre = liste.filter((p) => p.fin == null || p.fin > p.debut).sort((a, b) => a.debut - b.debut);
      propre.forEach((p, i) => {
        const suivant = propre[i + 1]?.debut ?? null;
        if (p.fin == null || (suivant != null && p.fin > suivant)) p.fin = suivant;
      });
      this.grilles.set(id, propre);
    }
    this.fin = Math.max(0, ...[...this.grilles.values()].map((l) => l.at(-1)?.fin ?? 0));
    this.passages = new Map(); // tous les passages d'un même programme, du plus ancien au plus récent
    for (const p of this.programmes) this.passages.set(p.cle, [...(this.passages.get(p.cle) ?? []), p]);
    for (const liste of this.passages.values()) liste.sort((a, b) => a.debut - b.debut);
  }

  ajouter(p, chaine, debut, fin) {
    const cle = `${chaine.id}/${identifiant(p.titre)}`;
    const programme = {
      ...p, chaine, debut, fin, cle,
      id: debut == null ? cle : `${cle}/${Math.round(debut / MINUTE).toString(36)}`,
      categorie: categorieDuGenre(p.genre),
      lien: lienOfficiel(p.lien, chaine),
    };
    this.programmes.push(programme);
    if (debut != null) this.grilles.get(chaine.id).push(programme);
  }

  chaine(id) { return this.chaines.find((c) => c.id === id); }
  grille(id) { return this.grilles.get(id) ?? []; }
  actuel(id, t) { return this.grille(id).find((p) => enCours(p, t)); }

  // Passage en cours, sinon le prochain, sinon le dernier connu.
  passage(cle, t) {
    const tous = this.passages.get(cle) ?? [];
    return tous.find((p) => p.fin == null || p.fin > t) ?? tous.at(-1);
  }
  programme(id, t) { return this.programmes.find((p) => p.id === id) ?? this.passage(id.split('/').slice(0, 2).join('/'), t); }

  // Le programme principal de la soirée sur chaque chaîne : le premier, encore à voir, qui commence après 20 h 40 et dure au moins 40 minutes.
  soiree(t) {
    const a = lire(t);
    const debut = instantParis(a.year, a.month, a.day, 20 * 60 + 40);
    const fin = instantParis(a.year, a.month, a.day + 1, 0);
    return this.chaines
      .map((c) => this.grille(c.id).find((p) => p.debut >= debut && p.debut < fin && p.fin > t && p.fin - p.debut >= 40 * MINUTE))
      .filter(Boolean);
  }
}

export const enCours = (p, t) => p.debut != null && p.debut <= t && t < (p.fin ?? p.debut);

let brut;
export async function charger(t = Date.now()) {
  try {
    const reponse = await fetch(new URL('../donnees/programmes.json', import.meta.url), { cache: 'no-cache' });
    if (!reponse.ok) throw new Error(`programmes.json a répondu ${reponse.status}`);
    brut = await reponse.json();
  } catch (erreur) {
    if (!brut) throw erreur; // une page restée ouverte sans réseau garde les programmes déjà reçus
  }
  return new Guide(brut, t);
}
// Vrai quand la journée de télé a changé depuis la préparation du guide.
export const perime = (guide, t) => guide.reference !== JSON.stringify(jourTele(t));
export { lire as lireParis };

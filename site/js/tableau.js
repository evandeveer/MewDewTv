// La grille horaire : une ligne par chaîne, une colonne toutes les 5 minutes, 3 heures à l'écran.
import { MINUTE } from './donnees.js';
import { enCours, heure, html, reste } from './rendu.js';

const COLONNES = 36;
const PAS = 5 * MINUTE;
const LISIBLE = 3; // en colonnes : sous 15 minutes, une case est illisible
export const FENETRE = COLONNES * PAS;

// Un programme de moins de 15 minutes est rattaché au programme voisin.
function rattacher(programmes) {
  const groupes = [];
  for (const p of programmes) {
    if (p.fin == null) continue;
    const g = groupes.at(-1);
    const court = (x) => x.fin - x.debut < LISIBLE * PAS;
    if (g && g.fin === p.debut && (court(p) || court(g))) { g.programmes.push(p); g.fin = p.fin; }
    else groupes.push({ programmes: [p], debut: p.debut, fin: p.fin });
  }
  return groupes;
}

function cases(programmes, debut, t) {
  const colonne = (x) => Math.min(COLONNES, Math.max(0, Math.round((x - debut) / PAS)));
  const visibles = rattacher(programmes)
    .map((g) => ({ ...g, de: colonne(g.debut), a: colonne(g.fin), direct: enCours(g, t) }))
    .filter((g) => g.a > g.de);

  // Un bout de programme coupé par le bord de la grille suit la même règle, sauf s'il passe en ce moment : il reste alors visible.
  const etroit = (g) => g.a - g.de < LISIBLE;
  if (visibles.length > 1 && etroit(visibles[0]) && visibles[0].de === 0) {
    const [bout, voisin] = visibles;
    if (bout.direct) voisin.de = bout.a = LISIBLE;
    else { voisin.de = 0; visibles.shift(); }
  }
  if (visibles.length > 1 && etroit(visibles.at(-1)) && visibles.at(-1).a === COLONNES) {
    const [voisin, bout] = visibles.slice(-2);
    if (bout.direct) voisin.a = bout.de = COLONNES - LISIBLE;
    else { voisin.a = COLONNES; visibles.pop(); }
  }

  // Les trous dans les données sont dits, pas cachés.
  const complet = [];
  let ici = 0;
  for (const g of [...visibles, { de: COLONNES }]) {
    if (g.de - ici >= LISIBLE) complet.push({ de: ici, a: g.de });
    if (g.programmes) { complet.push(g); ici = g.a; }
  }
  return complet;
}

function dessinerCase(c, t, categorie) {
  const place = `--d:${c.de};--n:${c.a - c.de}`;
  if (!c.programmes) return html`<span class="grille__prog grille__prog--vide" style="${place}"><span class="info">Horaire non communiqué</span></span>`;
  const principal = c.programmes.reduce((a, b) => (b.fin - b.debut > a.fin - a.debut ? b : a));
  const titres = c.programmes.map((p) => p.titre).join(', puis ');
  const hors = categorie && !c.programmes.some((p) => p.categorie === categorie);
  return html`<a class="grille__prog${c.direct && ' is-encours'}${hors && ' is-hors'}" style="${place}" href="#/${principal.id}" title="${titres}, de ${heure(c.debut)} à ${heure(c.fin)}">
    <span class="titre-carte">${titres}</span><span class="info"><span class="heure">${heure(c.debut)}</span>${c.direct && html`, ${reste(c.fin, t)}`}</span></a>`;
}

// `categorie` ne garde que les chaînes qui ont au moins un programme de ce genre à l'écran.
export function lignes(guide, chaines, debut, t, categorie) {
  return chaines
    .map((chaine) => ({ chaine, cases: cases(guide.grille(chaine.id), debut, t) }))
    .filter((l) => !categorie || l.cases.some((c) => c.programmes?.some((p) => p.categorie === categorie)));
}

export function tableau(lignesVisibles, debut, t, categorie) {
  const reperes = Array.from({ length: COLONNES / 6 }, (_, i) => i * 6);
  const position = (t - debut) / FENETRE;
  return html`<div class="grille__table" data-fenetre="${debut} ${FENETRE}" style="--maintenant:${position.toFixed(4)}">
    <div class="grille__ligne grille__heures"><div class="grille__chaine"></div><div class="grille__piste">${reperes.map((d) => html`<span class="heure" style="--d:${d}">${heure(debut + d * PAS)}</span>`)}</div></div>
    ${lignesVisibles.map((l) => html`<div class="grille__ligne" role="group" aria-label="${l.chaine.nom}"><div class="grille__chaine">${l.chaine.nom}</div><div class="grille__piste">${l.cases.map((c) => dessinerCase(c, t, categorie))}</div></div>`)}
    <div class="grille__trait" aria-hidden="true"${(position < 0 || position > 1) && html` hidden`}></div>
  </div>`;
}

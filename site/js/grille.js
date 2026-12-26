import { demarrer } from './commun.js';
import { CATEGORIES, MINUTE, instantParis, jour, lireParis } from './donnees.js';
import { heure, html, icone, poser } from './rendu.js';
import { FENETRE, lignes, tableau } from './tableau.js';

const creneaux = document.querySelector('#creneaux');
const genres = document.querySelector('#genres');
const periode = document.querySelector('#periode');
const bloc = document.querySelector('#tableau');

const adresse = new URLSearchParams(location.search);
let creneau = adresse.get('creneau') === 'soir' ? 'soir' : 'maintenant'; // ou l'instant de début, après « avant » / « après »
let genre = adresse.get('genre') ?? '';
let guide;

// « En ce moment » laisse voir 30 à 60 minutes avant l'heure actuelle.
const debutMaintenant = (t) => Math.floor((t - 30 * MINUTE) / (30 * MINUTE)) * 30 * MINUTE;
function debutSoir(t) {
  const { year, month, day } = lireParis(t);
  return instantParis(year, month, day, 20 * 60);
}
const debutFenetre = (t) => (creneau === 'maintenant' ? debutMaintenant(t) : creneau === 'soir' ? debutSoir(t) : creneau);

function afficher(t = Date.now()) {
  const debut = debutFenetre(t);
  const fin = debut + FENETRE;
  const connues = guide.programmes.filter((p) => p.debut != null);
  const premiere = Math.min(...connues.map((p) => p.debut));
  const derniere = Math.max(...connues.map((p) => p.fin ?? p.debut));

  poser(creneaux, html`
    <button class="btn-icone" type="button" id="avant" aria-label="Trois heures avant" ${debut <= premiere && html`disabled`}>${icone('retour')}</button>
    <button class="puce" type="button" data-valeur="maintenant" aria-pressed="${creneau === 'maintenant'}">En ce moment</button>
    <button class="puce" type="button" data-valeur="soir" aria-pressed="${creneau === 'soir'}">Ce soir</button>
    <button class="btn-icone" type="button" id="apres" aria-label="Trois heures après" ${fin >= derniere && html`disabled`}>${icone('fleche')}</button>`);

  const presentes = Object.keys(CATEGORIES).filter((c) => guide.programmes.some((p) => p.categorie === c));
  if (!presentes.includes(genre)) genre = '';
  poser(genres, html`${['', ...presentes].map((c) => html`<button class="puce" type="button" data-valeur="${c}" aria-pressed="${c === genre}">${c || 'Tous'}</button> `)}`);

  const visibles = lignes(guide, guide.chaines, debut, t, genre);
  const quand = `${jour(debut)}, de ${heure(debut)} à ${heure(fin)}`.replace(/^./, (c) => c.toUpperCase());
  const compte = `${visibles.length} chaîne${visibles.length > 1 ? 's' : ''}`;
  const texte = `${quand}${genre ? ` · ${genre} : ${compte}` : ''}`;
  if (periode.textContent !== texte) periode.textContent = texte;
  poser(bloc, visibles.length
    ? tableau(visibles, debut, t, genre)
    : html`<p class="vide texte">Aucun programme de ce genre à cette heure. Essayez un autre moment ou un autre genre.</p>`);

  const p = new URLSearchParams();
  if (creneau === 'soir') p.set('creneau', 'soir');
  if (genre) p.set('genre', genre);
  const suite = p.size ? `?${p}` : '';
  if (location.search !== suite) history.replaceState(history.state, '', location.pathname + suite + location.hash);
}

// Sur un petit écran, amène l'heure actuelle dans la partie visible.
function centrer() {
  const trait = bloc.querySelector('.grille__trait:not([hidden])');
  const nom = bloc.querySelector('.grille__chaine');
  bloc.scrollLeft = trait && nom ? trait.offsetLeft - nom.offsetWidth - (bloc.clientWidth - nom.offsetWidth) * .4 : 0;
}

creneaux.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id) creneau = debutFenetre(Date.now()) + (b.id === 'avant' ? -FENETRE : FENETRE);
  else creneau = b.dataset.valeur;
  afficher();
  centrer();
});
genres.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  genre = b.dataset.valeur;
  afficher();
});

demarrer((g, t) => {
  const premiere = !guide;
  guide = g;
  afficher(t);
  if (premiere) centrer();
});

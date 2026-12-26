import { demarrer } from './commun.js';
import { conserves, listeFavoris } from './favoris.js';
import { carte, coeur, coeurProgramme, html, poser, quand, tuile } from './rendu.js';

const bloc = document.querySelector('#liste');
const alerte = document.querySelector('#alerte');
let guide;

// Un programme favori qui n'est plus dans les données reste dans la liste, sans horaire.
const absente = ({ cle, nom }) => html`<div class="carte">
  <div class="carte__media"><span class="carte__plaque" aria-hidden="true">${guide.chaine(cle.split('/')[0])?.nom}</span><span class="etiquette">Horaire non communiqué</span></div>
  <div class="carte__corps"><h3 class="titre-carte">${nom}</h3><p class="info">${guide.chaine(cle.split('/')[0])?.nom}</p></div></div>`;

function afficher(t = Date.now()) {
  alerte.hidden = conserves;
  const chaines = guide.chaines.filter((c) => listeFavoris('chaine').some((f) => f.cle === c.id));
  const programmes = listeFavoris('programme')
    .map((f) => ({ ...f, p: guide.passage(f.cle, t) }))
    .sort((a, b) => (a.p?.debut ?? Infinity) - (b.p?.debut ?? Infinity) || 0);

  if (!chaines.length && !programmes.length) {
    poser(bloc, html`<div class="etat"><p class="texte">Votre liste est vide. Touchez le cœur d’une chaîne, ou « Ma liste » dans la fiche d’un programme, pour le retrouver ici.</p>
      <div class="hero__ligne"><a class="btn btn--violet" href="chaines.html">Choisir des chaînes</a><a class="btn btn--verre" href="grille.html">Voir la grille</a></div></div>`);
    return;
  }
  poser(bloc, html`
    ${chaines.length > 0 && html`<section class="section"><div class="section__tete"><h2 class="titre-section">Mes chaînes</h2></div>
      <div class="mosaique">${chaines.map((c, i) => html`<div class="mosaique__case">${tuile(c, guide, t, i)}</div>`)}</div></section>`}
    ${programmes.length > 0 && html`<section class="section"><div class="section__tete"><h2 class="titre-section">Mes programmes</h2></div>
      <div class="mosaique mosaique--cartes">${programmes.map((f, i) => html`<div class="mosaique__case">${f.p
        ? html`${carte(f.p, t, { i, etiquette: quand(f.p, t) })}${coeurProgramme(f.p)}`
        : html`${absente(f)}${coeur({ type: 'programme', ...f })}`}</div>`)}</div></section>`}`);
}

document.addEventListener('favoris', () => {
  if (!guide) return;
  const avant = [...bloc.querySelectorAll('[data-favori]')].indexOf(document.activeElement);
  afficher();
  // Le cœur touché a disparu : le focus passe au suivant, pour continuer au clavier.
  if (avant >= 0) ([...bloc.querySelectorAll('[data-favori]')][avant] ?? bloc).focus({ preventScroll: true });
});

demarrer((g, t) => { guide = g; afficher(t); });

import { demarrer } from './commun.js';
import { boutonOfficiel, abonnement, carte, coeurProgramme, html, photo, poser, progression, reste, heure, tuile } from './rendu.js';
import { estFavori } from './favoris.js';
import { instantParis, lireParis } from './donnees.js';
import { lignes, tableau } from './tableau.js';

const une = document.querySelector('#une');
const chaines = document.querySelector('#chaines .rangee');
const titreChaines = document.querySelector('#chaines .titre-section');
const soir = document.querySelector('#soir');
const grille = document.querySelector('#grille .grille');

// À la une : le plus long programme en cours qui a une photo.
function choisirUne(guide, t) {
  const actuels = guide.chaines.map((c) => guide.actuel(c.id, t)).filter(Boolean);
  const avecPhoto = actuels.filter((p) => p.image);
  return (avecPhoto.length ? avecPhoto : actuels).sort((a, b) => (b.fin - b.debut) - (a.fin - a.debut))[0];
}

function dessinerUne(p, t) {
  une.hidden = !p;
  if (!p || une.dataset.programme === p.id) return;
  une.dataset.programme = p.id;
  poser(une, html`
    ${p.image && html`<img class="hero__image" src="${photo(p.image, 1800, 1100)}" alt="">`}
    <div class="hero__corps">
      <div class="hero__ligne"><span class="direct">En ce moment</span><strong>${p.chaine.nom}</strong><span class="info">${p.genre.replace(/^./, (c) => c.toUpperCase())}</span></div>
      <h1 class="titre-hero">${p.titre.split(' ').map((m, i) => html`${i > 0 && ' '}<span class="mot" style="--i:${i}">${m}</span>`)}</h1>
      <div class="hero__temps info"><span class="heure">${heure(p.debut)}</span>${progression(p, t)}${reste(p.fin, t)}</div>
      <p class="texte revele">${p.resume}</p>
      ${abonnement(p.chaine)}
      <div class="hero__ligne">${boutonOfficiel(p, 'btn--principal')}${coeurProgramme(p, 'Ma liste')}</div>
    </div>`);
}

demarrer((guide, t) => {
  dessinerUne(choisirUne(guide, t), t);

  // Les chaînes favorites d'abord, puis l'ordre du fichier.
  const favorites = guide.chaines.filter((c) => estFavori('chaine', c.id));
  titreChaines.textContent = favorites.length ? 'Vos chaînes en ce moment' : 'Les chaînes en ce moment';
  poser(chaines, html`${[...new Set([...favorites, ...guide.chaines])].map((c, i) => tuile(c, guide, t, i))}`);

  const soiree = guide.soiree(t);
  const choix = [...soiree.filter((p) => p.image), ...soiree.filter((p) => !p.image)].slice(0, 5);
  soir.hidden = !choix.length;
  poser(soir.querySelector('.vitrine'), html`${choix.map((p, i) => carte(p, t, { i, taille: i ? [640, 360] : [1100, 760] }))}`);

  const { year, month, day } = lireParis(t);
  const debut = instantParis(year, month, day, 20 * 60);
  poser(grille, tableau(lignes(guide, guide.chaines, debut, t), debut, t));
});

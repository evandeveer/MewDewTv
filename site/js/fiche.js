// La fiche d'un programme. Elle s'ouvre avec l'adresse « #/chaine/titre/passage » :
// le bouton Retour du téléphone la ferme, et son lien peut être partagé.
import { debutEtReste, abonnement, boutonOfficiel, coeurProgramme, enCours, html, icone, photo, progression, quand } from './rendu.js';
import { duree } from './donnees.js';

const fiche = document.createElement('dialog');
fiche.className = 'fiche';
fiche.setAttribute('aria-labelledby', 'fiche-titre');
document.body.append(fiche);

const adresse = () => (location.hash.startsWith('#/') ? decodeURIComponent(location.hash.slice(2)) : null);
let ouverteIci = false; // vrai si la fiche a été ouverte depuis cette page : on peut alors revenir en arrière

function dessiner(p, guide, t) {
  const direct = enCours(p, t);
  fiche.innerHTML = html`
    <div class="carte__media"><span class="carte__plaque" aria-hidden="true">${p.chaine.nom}</span>${p.image && html`<img src="${photo(p.image, 1280, 720)}" alt="">`}${direct && html`<span class="direct">En ce moment</span>`}</div>
    <button class="btn-icone fiche__fermer" type="button" aria-label="Fermer">${icone('croix')}</button>
    <div class="fiche__corps">
      <div><h2 class="titre-section" id="fiche-titre">${p.titre}</h2><p class="info">${p.chaine.nom}, ${p.genre}</p></div>
      ${direct
        ? html`<div class="fiche__temps info">${debutEtReste(p, t)}${progression(p, t)}</div>`
        : html`<p class="info"><span class="heure">${quand(p, t)}</span>${p.fin > t && html`, ${duree(p.fin - p.debut)}`}</p>`}
      ${p.resume && html`<p class="texte">${p.resume}</p>`}
      ${abonnement(p.chaine)}
      <div class="fiche__actions">${boutonOfficiel(p, 'btn--violet')}${coeurProgramme(p, 'Ma liste')}</div>
      ${guide.exemple && html`<p class="fiche__exemple">Programme d’exemple : ce titre et cet horaire sont inventés.</p>`}
      ${guide.images && (p.image || p.resume) && html`<p class="fiche__exemple">Photo et résumé : ${guide.images}.</p>`}
    </div>`;
}

let guideActuel;
function suivreAdresse() {
  let id;
  try { id = adresse(); } catch { id = null; }
  const p = id && guideActuel.programme(id, Date.now());
  if (!p) { if (fiche.open) fiche.close(); return; }
  dessiner(p, guideActuel, Date.now());
  if (!fiche.open) fiche.showModal();
  fiche.scrollTop = 0;
}

fiche.addEventListener('close', () => {
  if (!location.hash.startsWith('#/')) return;
  if (ouverteIci) history.back();
  else history.replaceState(null, '', location.pathname + location.search);
  ouverteIci = false;
});
fiche.addEventListener('click', (e) => { if (e.target === fiche || e.target.closest('.fiche__fermer')) fiche.close(); });
document.addEventListener('click', (e) => { if (e.target.closest('a[href^="#/"]')) ouverteIci = true; });
addEventListener('hashchange', () => { if (guideActuel) suivreAdresse(); });

// Appelé à chaque nouveau dessin de la page : la fiche ouverte suit l'heure elle aussi.
export function majFiche(guide) {
  const premiere = !guideActuel;
  guideActuel = guide;
  if (premiere || fiche.open) suivreAdresse();
}

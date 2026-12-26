// Petits composants partagés par toutes les pages.
import { duree, enCours, heure, quand } from './donnees.js';
import { estFavori } from './favoris.js';

/* ---------- HTML ---------- */

class Html { constructor(texte) { this.texte = texte; } toString() { return this.texte; } }
const echapper = (v) => {
  if (v instanceof Html) return v.texte;
  if (Array.isArray(v)) return v.map(echapper).join('');
  if (v == null || v === false) return '';
  return String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
};
// html`…` échappe toutes les valeurs : un titre venu du fichier JSON ne peut pas injecter de code.
export const html = (morceaux, ...valeurs) => new Html(String.raw({ raw: morceaux }, ...valeurs.map(echapper)));

const vu = new IntersectionObserver((entrees) => {
  for (const e of entrees) if (e.isIntersecting) { e.target.classList.add('is-vu'); vu.unobserve(e.target); }
}, { threshold: .15 });
export const observer = (racine) => racine.querySelectorAll('.flotte:not(.is-vu), .revele:not(.is-vu)').forEach((el) => vu.observe(el));

// Remplace le contenu d'un bloc. L'apparition ne joue que la première fois, et le focus clavier est conservé.
export function poser(bloc, contenu) {
  const actif = bloc.contains(document.activeElement) ? document.activeElement : null;
  const repere = actif && ['href', 'data-favori', 'data-valeur', 'id'].filter((a) => actif.hasAttribute(a)).map((a) => `[${a}="${CSS.escape(actif.getAttribute(a))}"]`)[0];
  bloc.innerHTML = contenu;
  if ('rendu' in bloc.dataset) bloc.querySelectorAll('.flotte, .revele').forEach((el) => el.classList.add('is-vu'));
  else observer(bloc);
  bloc.dataset.rendu = '';
  if (repere) bloc.querySelector(repere)?.focus({ preventScroll: true });
}

/* ---------- Morceaux ---------- */

export const icone = (nom) => html`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="images/icones.svg#i-${nom}"/></svg>`;

// Unsplash et TMDB savent livrer l'image à la bonne taille. Toute autre adresse est utilisée telle quelle.
export function photo(adresse, largeur, hauteur) {
  const u = new URL(adresse, document.baseURI);
  if (u.hostname === 'image.tmdb.org') u.pathname = u.pathname.replace(/^\/t\/p\/\w+/, largeur > 780 ? '/t/p/w1280' : '/t/p/w780');
  if (u.hostname === 'images.unsplash.com') u.search = new URLSearchParams({ w: largeur, h: hauteur, fit: 'crop', auto: 'format', q: 75 });
  return u.href;
}

const avance = (debut, fin, t) => Math.round(Math.min(1, Math.max(0, (t - debut) / (fin - debut))) * 100);
export const progression = (p, t) => html`<span class="progression" data-debut="${p.debut}" data-fin="${p.fin}" style="--p:${avance(p.debut, p.fin, t)}"><i></i></span>`;
export const reste = (fin, t) => html`<span data-reste="${fin}">encore ${duree(fin - t)}</span>`;
export const debutEtReste = (p, t) => html`<span><span class="heure">${heure(p.debut)}</span>, ${reste(p.fin, t)}</span>`;

// Cœur d'une chaîne ou d'un programme. `texte` ajoute un libellé visible.
export function coeur({ type, cle, nom }, texte) {
  const attributs = html`type="button" data-favori="${type}:${cle}" data-nom="${nom}" aria-pressed="${estFavori(type, cle)}"`;
  return texte
    ? html`<button class="btn btn--verre" ${attributs}>${icone('coeur')} ${texte}</button>`
    : html`<button class="btn-icone" ${attributs} aria-label="Favori : ${nom}">${icone('coeur')}</button>`;
}
export const coeurChaine = (c) => coeur({ type: 'chaine', cle: c.id, nom: c.nom });
export const coeurProgramme = (p, texte) => coeur({ type: 'programme', cle: p.cle, nom: p.titre }, texte);

export const boutonOfficiel = (p, style) => html`<a class="btn ${style}" data-aimant href="${p.lien}" target="_blank" rel="noopener">Regarder sur ${p.chaine.site} ${icone('sortie')}</a>`;
export const abonnement = (chaine) => chaine.abonnement && html`<p class="info">Abonnement nécessaire pour regarder ${chaine.nom}.</p>`;

/* ---------- Tuile de chaîne et carte de programme ---------- */

export function tuile(chaine, guide, t, i = 0) {
  const p = guide.actuel(chaine.id, t);
  const contenu = html`
    <span class="chaine__plaque">${chaine.nom}${chaine.abonnement && html`<span class="etiquette">Sur abonnement</span>`}</span>
    <span class="chaine__infos">${p
      ? html`<span class="info">${p.titre}</span>${progression(p, t)}<span class="info">${debutEtReste(p, t)}</span>`
      : html`<span class="info">Horaire non communiqué</span>`}</span>`;
  return html`<article class="chaine revele" style="--i:${Math.min(i, 6)}">${p
    ? html`<a class="chaine__lien" href="#/${p.id}">${contenu}</a>`
    : html`<div class="chaine__lien">${contenu}</div>`}${coeurChaine(chaine)}</article>`;
}

export function carte(p, t, { i = 0, taille = [640, 360], etiquette = p.debut == null ? 'Horaire non communiqué' : heure(p.debut) } = {}) {
  const direct = enCours(p, t);
  return html`<a class="carte revele" style="--i:${Math.min(i, 6)}" href="#/${p.id}">
    <div class="carte__media"><span class="carte__plaque" aria-hidden="true">${p.chaine.nom}</span>${p.image && html`<img loading="lazy" src="${photo(p.image, ...taille)}" alt="">`}
      ${direct ? html`<span class="direct">En ce moment</span>${progression(p, t)}` : html`<span class="etiquette">${etiquette}</span>`}</div>
    <div class="carte__corps"><h3 class="titre-carte">${p.titre}</h3><div class="carte__infos info"><span>${p.chaine.nom}, ${p.genre}</span>${direct && debutEtReste(p, t)}</div></div></a>`;
}

export { enCours, heure, quand };

/* ---------- Mise à jour chaque minute, sans tout redessiner ---------- */

export function rafraichir(t) {
  document.querySelectorAll('.progression[data-fin]').forEach((el) => el.style.setProperty('--p', avance(+el.dataset.debut, +el.dataset.fin, t)));
  document.querySelectorAll('[data-reste]').forEach((el) => { el.textContent = `encore ${duree(el.dataset.reste - t)}`; });
  document.querySelectorAll('[data-fenetre]').forEach((el) => {
    const [debut, longueur] = el.dataset.fenetre.split(' ').map(Number);
    const position = (t - debut) / longueur;
    el.style.setProperty('--maintenant', position.toFixed(4));
    el.querySelector('.grille__trait').hidden = position < 0 || position > 1;
  });
}

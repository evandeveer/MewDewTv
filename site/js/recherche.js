// La recherche s'ouvre par la loupe, sur toutes les pages. Le bouton Retour du téléphone la ferme.
import { simplifier } from './donnees.js';
import { debutEtReste, enCours, html, icone, poser, quand, tuile } from './rendu.js';

const MAXIMUM = 30;
const boite = document.createElement('dialog');
boite.className = 'recherche';
boite.setAttribute('aria-label', 'Recherche');
boite.innerHTML = html`
  <form class="recherche__barre" role="search">
    <label class="recherche__champ">${icone('loupe')}<span class="invisible">Titre, chaîne ou genre</span><input type="search" placeholder="Titre, chaîne ou genre" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"></label>
    <button class="btn-icone" type="button" aria-label="Fermer la recherche">${icone('croix')}</button>
  </form>
  <p class="info recherche__compte" role="status"></p>
  <p class="exemple" data-exemple>Programmes et horaires d’exemple.</p>
  <div class="recherche__resultats"></div>`;
document.body.append(boite);

const champ = boite.querySelector('input');
const compte = boite.querySelector('.recherche__compte');
const resultats = boite.querySelector('.recherche__resultats');

/* ---------- Trouver ---------- */

// « Séries » et « série », « Équipe » et « equipe » se valent. Un mot est trouvé par son début.
const mots = (texte) => simplifier(texte).split(/[^a-z0-9]+/).filter(Boolean).map((m) => (m.length > 3 ? m.replace(/[sx]$/, '') : m));
const contient = (texte, cherches) => cherches.every((m) => texte.some((x) => x.startsWith(m)));

let guide;
let index = [];
function indexer() {
  index = [...guide.passages.keys()].map((cle) => {
    const p = guide.programmes.find((x) => x.cle === cle);
    return { cle, titre: mots(p.titre), genre: mots(`${p.genre} ${p.categorie ?? ''}`), tout: mots(`${p.titre} ${p.chaine.nom} ${p.genre} ${p.categorie ?? ''} ${p.resume ?? ''}`) };
  });
}

function trouver(cherches, t) {
  const moment = (p) => (enCours(p, t) ? 0 : p.debut == null ? 3 : p.fin > t ? 1 : 2);
  const programmes = index
    .filter((x) => contient(x.tout, cherches))
    .map((x) => ({ p: guide.passage(x.cle, t), rang: contient(x.titre, cherches) ? 0 : contient(x.genre, cherches) ? 1 : 2 }))
    .sort((a, b) => a.rang - b.rang || moment(a.p) - moment(b.p) || a.p.debut - b.p.debut)
    .map((x) => x.p);
  const chaines = guide.chaines.filter((c) => contient(mots(`${c.nom} ${c.categorie}`), cherches));
  return { chaines, programmes };
}

/* ---------- Montrer ---------- */

const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
const ligne = (p, t) => html`<li><a class="resultat" href="#/${p.id}">
  <span class="titre-carte">${p.titre}</span>
  <span class="info">${p.chaine.nom}, ${p.genre}</span>
  <span class="info resultat__quand">${enCours(p, t) ? html`<span class="direct">En ce moment</span> ${debutEtReste(p, t)}` : html`<span class="heure">${quand(p, t)}</span>`}</span></a></li>`;

function afficher() {
  const cherches = mots(champ.value);
  const annoncer = (texte) => { if (compte.textContent !== texte) compte.textContent = texte; };
  if (!guide) { annoncer('Les programmes n’ont pas pu être chargés.'); return; }
  if (!cherches.length) {
    annoncer('Par exemple : « film », « Arte » ou « cuisine ».');
    poser(resultats, '');
    return;
  }
  const t = Date.now();
  const { chaines, programmes } = trouver(cherches, t);
  if (!chaines.length && !programmes.length) {
    annoncer(`Aucun résultat pour « ${champ.value.trim()} ».`);
    poser(resultats, html`<p class="texte">Vérifiez l’orthographe, ou essayez un mot plus court.</p>`);
    return;
  }
  const trop = programmes.length > MAXIMUM ? `, les ${MAXIMUM} premiers sont affichés` : '';
  annoncer([chaines.length && pluriel(chaines.length, 'chaîne'), programmes.length && pluriel(programmes.length, 'programme') + trop].filter(Boolean).join(' et '));
  poser(resultats, html`
    ${chaines.length > 0 && html`<h2 class="titre-section">Chaînes</h2><div class="rangee" tabindex="0" role="region" aria-label="Chaînes trouvées">${chaines.map((c, i) => tuile(c, guide, t, i))}</div>`}
    ${programmes.length > 0 && html`<h2 class="titre-section">Programmes</h2><ul class="resultats">${programmes.slice(0, MAXIMUM).map((p) => ligne(p, t))}</ul>`}`);
}

/* ---------- Ouvrir et fermer ---------- */

// Le texte cherché est gardé dans l'historique : recharger la page ne le perd pas.
const memorise = () => history.state?.recherche;
function ouvrir() {
  if (boite.open) return;
  afficher();
  boite.showModal();
  champ.focus();
  champ.select();
}

document.addEventListener('click', (e) => {
  if (!e.target.closest('[data-recherche]')) return;
  history.pushState({ recherche: champ.value }, '');
  ouvrir();
});
champ.addEventListener('input', () => {
  if (memorise() != null) history.replaceState({ recherche: champ.value }, '');
  boite.scrollTop = 0;
  afficher();
});
boite.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); champ.blur(); }); // range le clavier du téléphone
boite.addEventListener('click', (e) => { if (e.target === boite || e.target.closest('[aria-label="Fermer la recherche"]')) boite.close(); });
boite.addEventListener('close', () => { if (memorise() != null) history.back(); });
addEventListener('popstate', () => {
  if (memorise() != null) {
    if (!boite.open) { champ.value = memorise(); ouvrir(); }
  } else if (boite.open && !location.hash.startsWith('#/')) boite.close();
});

// Appelé par l'horloge de la page, à chaque nouveau dessin.
export function majRecherche(nouveau) {
  const premiere = !guide;
  if (guide !== nouveau) { guide = nouveau; indexer(); }
  if (premiere && memorise() != null && !boite.open) { champ.value = memorise(); ouvrir(); }
  else if (boite.open) afficher();
}

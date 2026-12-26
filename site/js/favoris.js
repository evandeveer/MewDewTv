// Favoris gardés dans le navigateur, sans compte. Rien n'est envoyé ailleurs.
const CLE = 'mewdew.favoris';

function lire() {
  try {
    const f = JSON.parse(localStorage.getItem(CLE));
    return {
      chaine: Array.isArray(f?.chaine) ? f.chaine.filter((x) => typeof x?.cle === 'string') : [],
      programme: Array.isArray(f?.programme) ? f.programme.filter((x) => typeof x?.cle === 'string') : [],
    };
  } catch { return { chaine: [], programme: [] }; }
}

let favoris = lire();
export let conserves = true; // faux si le navigateur refuse l'enregistrement (navigation privée, stockage bloqué)

export const listeFavoris = (type) => favoris[type];
export const estFavori = (type, cle) => favoris[type].some((x) => x.cle === cle);

function basculer(type, cle, nom) {
  if (conserves) favoris = lire(); // un autre onglet a pu changer la liste
  favoris[type] = estFavori(type, cle) ? favoris[type].filter((x) => x.cle !== cle) : [...favoris[type], { cle, nom }];
  try { localStorage.setItem(CLE, JSON.stringify(favoris)); conserves = true; } catch { conserves = false; }
  annoncer();
}

function annoncer() {
  document.querySelectorAll('[data-favori]').forEach((b) => {
    const [type, cle] = b.dataset.favori.split(/:(.*)/s);
    b.setAttribute('aria-pressed', estFavori(type, cle));
  });
  document.dispatchEvent(new CustomEvent('favoris'));
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-favori]');
  if (!b) return;
  const [type, cle] = b.dataset.favori.split(/:(.*)/s);
  basculer(type, cle, b.dataset.nom);
});
addEventListener('storage', (e) => { if (e.key === CLE || e.key === null) { favoris = lire(); annoncer(); } });

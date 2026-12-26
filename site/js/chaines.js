import { demarrer } from './commun.js';
import { html, icone, poser, tuile } from './rendu.js';

const filtres = document.querySelector('#categories');
const compte = document.querySelector('#compte');
const mosaique = document.querySelector('#mosaique');

let categorie = new URLSearchParams(location.search).get('categorie') ?? '';
let guide;

function afficher(t = Date.now()) {
  const categories = [...new Set(guide.chaines.map((c) => c.categorie))];
  if (!categories.includes(categorie)) categorie = '';
  poser(filtres, html`${['', ...categories].map((c) => html`<button class="puce" type="button" data-valeur="${c}" aria-pressed="${c === categorie}">${c || 'Toutes'}</button> `)}`);

  const visibles = guide.chaines.filter((c) => !categorie || c.categorie === categorie);
  const texte = `${visibles.length} chaîne${visibles.length > 1 ? 's' : ''}`;
  if (compte.textContent !== texte) compte.textContent = texte;
  poser(mosaique, html`${visibles.map((c, i) => html`<div class="mosaique__case">${tuile(c, guide, t, i)}<a class="lien" href="${c.lien}" target="_blank" rel="noopener" aria-label="Regarder ${c.nom} sur ${c.site}">${c.site} ${icone('sortie')}</a></div>`)}`);

  const suite = categorie ? `?${new URLSearchParams({ categorie })}` : '';
  if (location.search !== suite) history.replaceState(history.state, '', location.pathname + suite + location.hash);
}

filtres.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  categorie = b.dataset.valeur;
  afficher();
});

demarrer((g, t) => { guide = g; afficher(t); });

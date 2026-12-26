// Comportements de toutes les pages : barre du haut, apparitions, lumières, horloge.
import { MINUTE, charger, heure, jour, perime } from './donnees.js';
import { majRecherche } from './recherche.js';
import { majFiche } from './fiche.js';
import { html, observer, rafraichir } from './rendu.js';

const nav = document.querySelector('.nav');
const majNav = () => nav.classList.toggle('is-defile', scrollY > 40);
addEventListener('scroll', majNav, { passive: true });
majNav();
observer(document);

// Une photo qui ne charge pas laisse voir la plaque avec le nom de la chaîne.
document.addEventListener('error', (e) => { if (e.target.matches?.('.carte__media img, .hero__image')) e.target.remove(); }, true);

if (matchMedia('(hover: hover)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let image = 0;
  let aimant = null;
  const relacher = () => { if (aimant) aimant.style.translate = ''; aimant = null; };
  document.addEventListener('pointermove', (e) => {
    if (image) return;
    image = requestAnimationFrame(() => {
      image = 0;
      const media = e.target.closest?.('.carte__media');
      if (media) {
        const r = media.getBoundingClientRect();
        media.style.setProperty('--mx', `${e.clientX - r.left}px`);
        media.style.setProperty('--my', `${e.clientY - r.top}px`);
      }
      const bouton = e.target.closest?.('[data-aimant]');
      if (bouton !== aimant) relacher();
      if (bouton) {
        const r = bouton.getBoundingClientRect();
        aimant = bouton;
        bouton.style.translate = `${(e.clientX - r.left - r.width / 2) * .12}px ${(e.clientY - r.top - r.height / 2) * .2}px`;
      }
    });
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', relacher);
}

/* ---------- Sources ---------- */

// Chaque texte dit d'où viennent les données affichées : exemples, vrais programmes, images.
function annoncerSources(guide) {
  const montrer = (choix, oui) => document.querySelectorAll(choix).forEach((el) => { el.hidden = !oui; });
  montrer('[data-exemple]', guide.exemple);
  montrer('[data-reel]', !guide.exemple);
  montrer('[data-images]', !guide.exemple && guide.images);
  document.querySelectorAll('[data-maj]').forEach((el) => { el.textContent = guide.maj ? `${jour(guide.maj)} à ${heure(guide.maj)}` : 'date inconnue'; });
  montrer('[data-perime]', !guide.exemple && guide.fin < Date.now());
}

/* ---------- Horloge ---------- */

// `afficher(guide, t)` dessine la page. Il est rappelé quand un programme commence ou finit ;
// entre-temps, seuls les durées, les barres et le trait de l'heure avancent.
export async function demarrer(afficher = () => {}) {
  let guide;
  let minuteur;
  let etat;
  const signature = (t) => `${Math.floor(t / (30 * MINUTE))} ${guide.chaines.map((c) => guide.actuel(c.id, t)?.id).join()}`;

  async function avancer() {
    clearTimeout(minuteur);
    const t = Date.now();
    if (perime(guide, t)) { guide = await charger(t); annoncerSources(guide); }
    const nouveau = signature(t);
    if (nouveau !== etat) { etat = nouveau; afficher(guide, t); majRecherche(guide); majFiche(guide); }
    rafraichir(t);
    minuteur = setTimeout(avancer, MINUTE - (Date.now() % MINUTE) + 50);
  }

  try {
    guide = await charger();
  } catch (erreur) {
    console.warn(erreur);
    document.querySelector('main').insertAdjacentHTML('afterbegin', html`<div class="etat" role="alert"><p class="texte">Les programmes n’ont pas pu être chargés. Vérifiez votre connexion, puis réessayez.</p><button class="btn btn--violet" type="button">Réessayer</button></div>`);
    document.querySelector('.etat .btn').addEventListener('click', () => location.reload());
    return;
  }
  annoncerSources(guide);
  await avancer();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) avancer(); });
}

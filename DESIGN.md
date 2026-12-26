# DESIGN.md — Guide TV

> Toute la télé du soir dans une nuit violette : on repère, on choisit, et on part regarder sur le site officiel.

**Projet** : guide des programmes TV français. Le site affiche ce qui passe et ce qui va passer, garde les chaînes et programmes favoris, et renvoie vers la plateforme officielle de chaque chaîne.
**Limite du projet** : aucun flux vidéo, aucun lecteur, aucun lien vers une diffusion non officielle.
**Référence** : style relevé sur mewdew.tv le 26 décembre 2026 (couleurs, police, rayons, rythme des rangées).

## 1. Visual Theme & Atmosphere

**Style** : cinéma nocturne, violet néon
**Keywords** : nuit, néon, halo, pilule, affiche, rangées, direct
**Tone** : chaleureux et immersif — NOT clinique, NOT surchargé, NOT « gaming » criard
**Feel** : le hall d'un cinéma de quartier à 20 h 40, quand les affiches sont la seule lumière.

**Interaction Tier** : L2, fluide (même niveau que le site d'origine)
**Dependencies** : CSS et JavaScript natif, aucune bibliothèque

**Pages prévues**
| Page | Rôle |
|------|------|
| Accueil | À la une, en ce moment, ce soir |
| Grille | Programmes par chaîne et par heure |
| Chaînes | Toutes les chaînes, filtrables par catégorie |
| Ma liste | Chaînes et programmes favoris, gardés dans le navigateur |
| À propos | Sources des données, crédits, mentions légales |

**Panneaux** : ils s'ouvrent au-dessus de toutes les pages et ne changent pas de page.
| Panneau | Rôle |
|---------|------|
| Fiche | Un programme : résumé, horaire, lien officiel, ajout à la liste |
| Recherche | Trouver un programme ou une chaîne |

## 2. Color Palette & Roles

```css
:root {
  /* Fonds */
  --bg: #0b0613;             /* page */
  --surface: #140a22;        /* cartes, blocs */
  --surface-alt: #1a0b2e;    /* blocs alternés, vignettes */
  --surface-hover: #241040;  /* surface survolée */
  --halo: #2a0e45;           /* lueurs de fond */

  /* Bordures */
  --border: #2e1648;
  --border-hover: #8d5aa3;

  /* Textes */
  --text: #ffffff;           /* titres */
  --text-secondary: #b9a8cc; /* descriptions */
  --text-tertiary: #9a88b3;  /* infos secondaires */

  /* Accents */
  --accent: #b145e8;         /* néon : états actifs, progression */
  --accent-hover: #ea94ff;   /* lilas : survol, focus */
  --accent-deep: #7a22c8;    /* boutons violets */
  --accent-mid: #8b2fc9;     /* départ du dégradé */
  --degrade: linear-gradient(90deg, #8b2fc9 0%, #b145e8 55%, #ea94ff 100%);

  /* Variantes RGB, pour rgb(var(--x) / alpha) */
  --bg-rgb: 11 6 19;
  --surface-rgb: 20 10 34;
  --accent-rgb: 177 69 232;
  --accent-hover-rgb: 234 148 255;
  --blanc-rgb: 255 255 255;
  --noir-rgb: 0 0 0;

  /* Sens */
  --direct: #e11d48;         /* en ce moment, et rien d'autre */
  --success: #34d399;
  --error: #fb7185;
  --warning: #fbbf24;

  /* Rayons */
  --r-s: 8px;
  --r-m: 14px;
  --r-l: 18px;
  --r-pilule: 999px;

  /* Rythme */
  --gouttiere: clamp(16px, 4vw, 60px);
  --nav-h: 80px;
  --carte-l: clamp(230px, 22.5vw, 360px);
  --chaine-l: clamp(150px, 14.2vw, 220px);

  /* Relief */
  --ombre-carte: 0 18px 40px rgb(var(--noir-rgb) / .55);
  --lueur: 0 0 40px rgb(var(--accent-rgb) / .5), 0 0 12px rgb(var(--accent-rgb) / .25);
  --lueur-douce: 0 0 60px rgb(var(--accent-rgb) / .16);

  /* Mouvement */
  --ease: cubic-bezier(.22, .61, .36, 1);
  --ease-out: cubic-bezier(.16, 1, .3, 1);
  --t-court: .16s;
  --t-moyen: .28s;
  --t-long: .7s;
}
```

**Color Rules**
- Toutes les couleurs passent par ces variables. Aucun code hexadécimal ailleurs.
- Le rouge `--direct` signale uniquement un programme en cours.
- Le dégradé est réservé à la progression et au filet du pied de page.
- Un seul bouton blanc par écran : l'action principale.

**Écarts voulus avec le site d'origine**
- Rouge « direct » assombri (`#f43f5e` → `#e11d48`) pour que le petit texte blanc reste lisible.
- Texte secondaire discret éclairci (`#8e7ba6` → `#9a88b3`), pour la même raison.

## 3. Typography Rules

```css
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800&display=swap');

body {
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font-family: 'Montserrat', system-ui, -apple-system, 'Segoe UI', sans-serif;
  font-size: 15px;
  font-weight: 500;
  line-height: 1.55;
  -webkit-font-smoothing: antialiased;
}
h1, h2, h3, p { margin: 0; }
.titre-hero {
  font-size: clamp(38px, 5.4vw, 84px);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -.03em;
  text-wrap: balance;
  text-shadow: 0 6px 40px rgb(var(--noir-rgb) / .6);
}
.titre-section { font-size: clamp(20px, 1.9vw, 30px); font-weight: 700; line-height: 1.2; letter-spacing: -.01em; }
.titre-carte { font-size: 15px; font-weight: 700; line-height: 1.3; }
.texte { max-width: 56ch; color: var(--text-secondary); font-size: clamp(15px, 1.1vw, 17px); line-height: 1.6; }
.info { color: var(--text-secondary); font-size: 13px; font-weight: 500; }
.heure { font-variant-numeric: tabular-nums; font-weight: 700; }
```

| Role | Font | Size | Weight | Line Height | Letter Spacing |
|------|------|------|--------|-------------|----------------|
| Hero H1 | Montserrat | 38–84px | 800 | 1.0 | -0.03em |
| Section H2 | Montserrat | 20–30px | 700 | 1.2 | -0.01em |
| H3 (carte) | Montserrat | 15px | 700 | 1.3 | — |
| Body | Montserrat | 15–17px | 500 | 1.6 | — |
| Label | Montserrat | 11–13px | 600–800 | 1.4 | 0.06em si capitales |
| Heures | Montserrat, chiffres tabulaires | 13px | 700 | 1.4 | — |

**Typography Rules**
- Une seule famille. La hiérarchie vient de la taille et de la graisse.
- Les heures utilisent toujours des chiffres tabulaires, au format `20:50`.
- En production, héberger Montserrat sur le site plutôt que chez Google, pour ne pas transmettre l'adresse IP des visiteurs.
- **NEVER use** : Inter, Roboto, Arial, une police à empattements, une police « néon » fantaisie.

**Text Decoration**
- Hero H1 : blanc, ombre portée diffuse, pas de dégradé. Le titre se pose sur une photo et doit rester lisible, comme sur le site d'origine.
- H2, H3 et texte courant : aucun effet.

## 4. Component Stylings

### Buttons
```css
.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 10px;
  min-height: 46px; padding: 0 24px; border: 1px solid transparent; border-radius: var(--r-pilule);
  font: inherit; font-size: 15px; font-weight: 700; white-space: nowrap; text-decoration: none; cursor: pointer;
  transition: transform var(--t-court) var(--ease), background var(--t-court), border-color var(--t-court), box-shadow var(--t-moyen);
}
.btn svg { width: 18px; height: 18px; flex: none; }
.btn[aria-pressed='true'] svg { fill: currentColor; }
.btn:active { transform: scale(.96); }
.btn:disabled, .btn[aria-disabled='true'] { opacity: .45; cursor: not-allowed; box-shadow: none; transform: none; }

.btn--principal { background: var(--text); color: var(--bg); }
.btn--principal:hover { box-shadow: 0 0 0 2px rgb(var(--accent-hover-rgb) / .55), var(--lueur); }

.btn--violet { background: var(--accent-deep); color: var(--text); box-shadow: inset 0 1px 0 rgb(var(--blanc-rgb) / .18); }
.btn--violet:hover { background: var(--accent-mid); box-shadow: inset 0 1px 0 rgb(var(--blanc-rgb) / .25), var(--lueur); }

.btn--verre { background: rgb(var(--blanc-rgb) / .1); border-color: rgb(var(--blanc-rgb) / .14); color: var(--text); }
.btn--verre:hover { background: rgb(var(--blanc-rgb) / .18); border-color: rgb(var(--accent-hover-rgb) / .5); }

.btn-icone {
  display: inline-grid; place-items: center; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 50%;
  background: transparent; color: var(--text); cursor: pointer;
  transition: background var(--t-court), color var(--t-court), transform var(--t-court) var(--ease);
}
.btn-icone svg { width: 20px; height: 20px; }
.btn-icone:hover { background: rgb(var(--blanc-rgb) / .1); }
.btn-icone:active { transform: scale(.9); }
.btn-icone:disabled { opacity: .45; cursor: not-allowed; }
.btn-icone[aria-pressed='true'] { color: var(--accent-hover); }
.btn-icone[aria-pressed='true'] svg { fill: currentColor; }

:focus-visible { outline: 2px solid var(--accent-hover); outline-offset: 3px; }
```

Le bouton principal nomme toujours la destination : « Regarder sur arte.tv », jamais « Lecture » ni « Regarder » seul.

### Cards
```css
.carte { position: relative; display: block; flex: 0 0 auto; width: var(--carte-l); scroll-snap-align: start; color: inherit; text-decoration: none; }
.carte__media {
  position: relative; aspect-ratio: 16 / 9; overflow: hidden; border-radius: var(--r-m);
  background: var(--surface-alt); box-shadow: 0 0 0 1px var(--border);
  transition: box-shadow var(--t-moyen), transform var(--t-moyen) var(--ease);
}
.carte__media img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform var(--t-long) var(--ease-out); }
.carte__media::before {
  content: ''; position: absolute; inset: 0; z-index: 1; opacity: 0; transition: opacity var(--t-moyen);
  background: radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), rgb(var(--accent-hover-rgb) / .3), transparent 70%);
}
.carte__media .direct, .carte__media .etiquette { position: absolute; top: 10px; left: 10px; z-index: 2; }
.carte__media .progression { position: absolute; right: 10px; bottom: 10px; left: 10px; z-index: 2; }
.carte__corps { display: grid; gap: 2px; padding: 12px 2px 0; }
.carte:hover .carte__media { box-shadow: 0 0 0 1px var(--border-hover), var(--lueur-douce), var(--ombre-carte); }
.carte:hover .carte__media img { transform: scale(1.05); }
.carte:hover .carte__media::before { opacity: 1; }
.carte:active .carte__media { transform: scale(.985); }
.carte:focus-visible { outline-offset: 6px; border-radius: var(--r-m); }
.carte[aria-disabled='true'] { opacity: .45; pointer-events: none; }
```

### Channel tiles
Le nom de la chaîne est écrit en Montserrat. Pas de logo officiel sans accord de la chaîne.
```css
.chaine { position: relative; flex: 0 0 auto; width: var(--chaine-l); scroll-snap-align: start; }
.chaine__lien { display: grid; gap: 10px; color: inherit; text-decoration: none; border-radius: var(--r-m); }
.chaine__plaque {
  position: relative; display: grid; place-items: center; aspect-ratio: 16 / 9; padding: 12px; overflow: hidden;
  border-radius: var(--r-m); box-shadow: 0 0 0 1px var(--border);
  background: radial-gradient(110% 90% at 50% 0%, rgb(var(--accent-rgb) / .34), transparent 70%), linear-gradient(160deg, var(--surface-alt), var(--surface));
  font-size: clamp(17px, 1.6vw, 24px); font-weight: 800; letter-spacing: -.02em; text-align: center;
  transition: box-shadow var(--t-moyen), transform var(--t-moyen) var(--ease);
}
.chaine__plaque::after {
  content: ''; position: absolute; inset: 0; transform: translateX(-120%);
  background: linear-gradient(105deg, transparent 35%, rgb(var(--blanc-rgb) / .22) 50%, transparent 65%);
}
.chaine__lien:hover .chaine__plaque { box-shadow: 0 0 0 1px var(--border-hover), var(--lueur-douce); transform: translateY(-3px); }
.chaine__lien:hover .chaine__plaque::after { transform: translateX(120%); transition: transform .8s var(--ease-out); }
.chaine__lien:active .chaine__plaque { transform: scale(.98); }
.chaine .btn-icone { position: absolute; top: 4px; right: 4px; z-index: 2; }
```

### Navigation
```css
.nav {
  position: fixed; inset: 0 0 auto; z-index: 100; border-bottom: 1px solid transparent;
  background: linear-gradient(180deg, rgb(var(--bg-rgb) / .85), rgb(var(--bg-rgb) / .4) 60%, transparent);
  transition: background var(--t-moyen) var(--ease), border-color var(--t-moyen);
}
.nav.is-defile { background: rgb(var(--bg-rgb) / .82); border-color: var(--border); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); }
.nav__barre { display: flex; align-items: center; gap: clamp(14px, 2.6vw, 40px); height: var(--nav-h); padding-inline: var(--gouttiere); }
.nav__liens { display: flex; gap: 4px; margin: 0; padding: 0; list-style: none; }
.nav__lien {
  display: inline-flex; align-items: center; min-height: 44px; padding: 0 15px; border-radius: var(--r-pilule);
  color: var(--text-secondary); font-size: 15px; font-weight: 600; text-decoration: none;
  transition: color var(--t-court), background var(--t-court);
}
.nav__lien:hover { background: rgb(var(--blanc-rgb) / .06); color: var(--text); }
.nav__lien:active { background: rgb(var(--blanc-rgb) / .12); }
.nav__lien[aria-current='page'] { background: rgb(var(--accent-rgb) / .3); box-shadow: inset 0 0 0 1px rgb(var(--accent-hover-rgb) / .28); color: var(--text); }
.nav__actions { display: flex; gap: 4px; margin-left: auto; }
.marque { display: inline-flex; align-items: center; gap: 7px; min-height: 44px; color: var(--text); font-size: 21px; font-weight: 800; letter-spacing: -.04em; text-decoration: none; }
.marque span { padding: 3px 7px; border-radius: 7px; background: var(--text); color: var(--accent-deep); font-size: 13px; letter-spacing: 0; }
.onglets { display: none; }
```

### Links
```css
.lien {
  display: inline-flex; flex: none; align-items: center; gap: 4px; min-height: 44px; color: var(--text-tertiary); font-size: 14px; font-weight: 600; white-space: nowrap; text-decoration: none;
  background: linear-gradient(currentColor, currentColor) 0 calc(50% + 11px) / 0 1px no-repeat;
  transition: color var(--t-court), background-size var(--t-moyen) var(--ease);
}
.lien:hover { color: var(--accent-hover); background-size: 100% 1px; }
.lien:active { color: var(--accent); }
```

### Tags / Badges
```css
.direct, .etiquette { display: inline-flex; align-items: center; gap: 6px; height: 24px; padding: 0 9px; border-radius: 6px; font-size: 11px; font-weight: 800; white-space: nowrap; }
.direct { background: var(--direct); color: var(--text); letter-spacing: .05em; text-transform: uppercase; }
.direct::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: var(--text); animation: pouls 1.8s ease-in-out infinite; }
.etiquette { background: rgb(var(--bg-rgb) / .85); color: var(--text); font-size: 13px; font-variant-numeric: tabular-nums; }
.puce {
  display: inline-flex; align-items: center; min-height: 44px; padding: 0 18px; border: 1px solid var(--border); border-radius: var(--r-pilule);
  background: transparent; color: var(--text-secondary); font: inherit; font-size: 14px; font-weight: 600; cursor: pointer;
  transition: background var(--t-court), border-color var(--t-court), color var(--t-court);
}
.puce:hover { border-color: var(--border-hover); color: var(--text); }
.puce:active { background: rgb(var(--blanc-rgb) / .1); }
.puce[aria-pressed='true'] { border-color: transparent; background: rgb(var(--accent-rgb) / .3); color: var(--text); }
.puce:disabled { opacity: .45; cursor: not-allowed; }
```

### Progress
```css
.progression { height: 3px; overflow: hidden; border-radius: 3px; background: rgb(var(--blanc-rgb) / .25); }
.progression i { display: block; width: calc(var(--p, 0) * 1%); height: 100%; border-radius: inherit; background: var(--degrade); transform-origin: left; }
```

### Hero
```css
.hero {
  position: relative; isolation: isolate; display: flex; align-items: flex-end; overflow: hidden;
  height: clamp(500px, calc(100dvh - var(--nav-h) - 100px), 860px); margin: calc(var(--nav-h) + 4px) var(--gouttiere) 0;
  border-radius: var(--r-l); box-shadow: 0 0 0 1px var(--border), 0 30px 80px rgb(var(--noir-rgb) / .5);
}
.hero__image { position: absolute; inset: -6% 0; z-index: -2; width: 100%; height: 112%; object-fit: cover; }
.hero::before {
  content: ''; position: absolute; inset: 0; z-index: -1;
  background: linear-gradient(0deg, rgb(var(--bg-rgb) / .9), rgb(var(--bg-rgb) / .35) 40%, transparent 65%), linear-gradient(90deg, rgb(var(--bg-rgb) / .86), rgb(var(--bg-rgb) / .5) 32%, transparent 72%);
}
.hero__corps { display: grid; gap: 16px; max-width: 760px; padding: clamp(20px, 3vw, 44px); }
.hero__ligne { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.hero__temps { display: grid; grid-template-columns: auto minmax(80px, 230px) auto; align-items: center; justify-content: start; gap: 12px; }
```

### Schedule grid
Chaque colonne vaut 5 minutes. `--d` est le début, `--n` la durée, en colonnes.
Un programme de moins de 15 minutes est rattaché au programme voisin : sa case serait illisible.
```css
.grille { overflow-x: auto; margin-inline: var(--gouttiere); border-radius: var(--r-l); box-shadow: 0 0 0 1px var(--border); background: rgb(var(--surface-rgb) / .6); }
.grille__table { --col: 132px; position: relative; min-width: 1100px; padding-bottom: 8px; }
.grille__ligne { display: grid; grid-template-columns: var(--col) 1fr; }
.grille__chaine { position: sticky; left: 0; z-index: 3; display: flex; align-items: center; padding: 0 16px; background: var(--surface); font-weight: 800; }
.grille__piste { display: grid; grid-template-columns: repeat(36, minmax(0, 1fr)); gap: 4px; padding: 4px 4px 4px 0; }
.grille__heures .grille__piste { padding-block: 12px; color: var(--text-tertiary); font-size: 13px; }
.grille__heures span { grid-column: calc(var(--d) + 1) / span 6; }
.grille__prog {
  grid-column: calc(var(--d) + 1) / span var(--n); display: grid; align-content: center; gap: 2px; min-width: 0; min-height: 64px; padding: 8px 12px;
  border: 1px solid transparent; border-radius: var(--r-s); background: var(--surface-alt); color: var(--text); text-decoration: none;
  transition: background var(--t-court), border-color var(--t-court);
}
.grille__prog > * { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.grille__prog:hover { border-color: var(--border-hover); background: var(--surface-hover); }
.grille__prog:active { background: var(--halo); }
.grille__prog:focus-visible { outline-offset: -2px; }
.grille__prog.is-encours { border-color: rgb(var(--accent-rgb) / .6); background: linear-gradient(100deg, rgb(var(--accent-rgb) / .34), var(--surface-alt)); }
.grille__trait { position: absolute; top: 40px; bottom: 8px; left: calc(var(--col) + (100% - var(--col)) * var(--maintenant)); z-index: 2; width: 2px; background: var(--direct); pointer-events: none; }
```

### Programme sheet
La fiche d'un programme. Elle s'ouvre depuis une carte, une chaîne, une case de la grille ou un résultat de recherche.
```css
html:has(dialog[open]) { overflow: hidden; scrollbar-gutter: stable; }
.fiche {
  width: min(640px, calc(100% - 24px)); max-height: calc(100dvh - 24px); padding: 0; overflow-y: auto; overscroll-behavior: contain;
  border: 0; border-radius: var(--r-l); background: var(--surface); color: var(--text); box-shadow: 0 0 0 1px var(--border), var(--ombre-carte);
}
.fiche[open] { animation: monte var(--t-moyen) var(--ease-out); }
.fiche::backdrop { background: rgb(var(--noir-rgb) / .72); }
.fiche .carte__media { border-radius: 0; box-shadow: none; }
.fiche__fermer { position: absolute; top: 8px; right: 8px; z-index: 3; background: rgb(var(--bg-rgb) / .7); }
.fiche__fermer:hover { background: var(--surface-hover); }
.fiche__corps { display: grid; gap: 16px; padding: 20px; }
.fiche__temps { display: grid; gap: 8px; }
.fiche__actions { display: flex; flex-wrap: wrap; gap: 12px; }
.fiche .btn { flex: 1 1 auto; white-space: normal; }
.fiche__exemple { color: var(--text-tertiary); font-size: 13px; }
```
- **Ordre** : photo, titre, chaîne et genre, horaire, résumé, abonnement s'il y en a un, boutons, mention d'exemple.
- **Photo** : au format 16/9. Sans photo, une plaque violette porte le nom de la chaîne.
- **Horaire** : en cours, l'heure de début, le temps restant et la progression. À venir, « Ce soir à 21:10 » et la durée. Passé, « Terminé à 22:45 ».
- **Boutons** : « Regarder sur arte.tv » en violet, « Ma liste » en verre. Jamais de bouton blanc : la page derrière peut déjà en montrer un.
- **Fermer** : la croix, un appui à côté, Échap ou le bouton Retour du téléphone. Chaque fiche a son adresse, donc son lien se partage.

### Search
La recherche s'ouvre avec la loupe, en haut de chaque page. C'est une balise `<dialog>`, comme la fiche.
```css
.invisible { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.recherche {
  --gouttiere: 20px;
  width: min(760px, calc(100% - 24px)); height: calc(100dvh - 24px); max-height: 900px; margin: 12px auto auto; padding: 0; overflow-y: auto; overscroll-behavior: contain;
  border: 0; border-radius: var(--r-l); background: var(--surface); color: var(--text); box-shadow: 0 0 0 1px var(--border), var(--ombre-carte);
}
.recherche[open] { animation: monte var(--t-moyen) var(--ease-out); }
.recherche::backdrop { background: rgb(var(--noir-rgb) / .72); }
.recherche__barre { position: sticky; top: 0; z-index: 3; display: flex; align-items: center; gap: 8px; padding: 12px 8px 12px var(--gouttiere); background: var(--surface); }
.recherche__champ { display: flex; flex: 1; align-items: center; gap: 10px; min-width: 0; min-height: 48px; padding: 0 16px; border: 1px solid var(--border); border-radius: var(--r-pilule); background: var(--bg); color: var(--text-secondary); transition: border-color var(--t-court); }
.recherche__champ:hover { border-color: var(--border-hover); }
.recherche__champ:focus-within { outline: 2px solid var(--accent-hover); outline-offset: 3px; }
.recherche__champ svg { flex: none; }
.recherche__champ input { flex: 1; min-width: 0; min-height: 46px; padding: 0; border: 0; outline: none; background: none; color: var(--text); font: inherit; font-size: 16px; -webkit-appearance: none; appearance: none; }
.recherche__champ input::placeholder { color: var(--text-tertiary); opacity: 1; }
.recherche__champ input::-webkit-search-cancel-button { display: none; }
.recherche__compte { padding: 4px var(--gouttiere) 8px; }
.recherche .exemple { margin: 0 var(--gouttiere) 8px; }
.recherche__resultats { padding-bottom: 20px; }
.recherche__resultats > .titre-section { padding: 12px var(--gouttiere) 0; font-size: 20px; }
.recherche__resultats > .texte { padding-inline: var(--gouttiere); }
.resultats { margin: 8px 0 0; padding: 0 calc(var(--gouttiere) - 8px); list-style: none; }
.resultat {
  display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 2px 16px; min-height: 64px; padding: 10px 8px; border-radius: var(--r-s); color: inherit; text-decoration: none;
  transition: background var(--t-court);
}
.resultat:hover { background: var(--surface-hover); }
.resultat:active { background: var(--halo); }
.resultat:focus-visible { outline-offset: -2px; }
.resultat__quand { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 4px 10px; grid-column: 2; grid-row: 1 / span 2; }
```
- **Ordre** : champ, nombre de résultats, mention d'exemple, chaînes, puis programmes. Le champ reste visible quand la liste défile.
- **Résultats** : les chaînes reprennent la tuile de chaîne. Chaque programme est une ligne de la liste, qui ouvre sa fiche par-dessus la recherche. 30 programmes au maximum.
- **Correspondance** : sans tenir compte des accents ni des pluriels, dès le début d'un mot. Les titres passent avant les genres, puis le reste.
- **Texte du champ** : 16px au minimum, sinon l'iPhone agrandit la page.
- **Champ vide ou sans résultat** : une phrase qui aide, jamais un panneau vide.
- **Fermer** : comme la fiche. Fermer une fiche ouverte depuis la recherche ramène aux résultats.

### Footer
```css
.pied { position: relative; margin-top: clamp(50px, 8vw, 100px); padding: clamp(32px, 4vw, 56px) var(--gouttiere); border-top: 1px solid var(--border); background: linear-gradient(180deg, transparent, rgb(var(--surface-rgb) / .55)); }
.pied::before { content: ''; position: absolute; top: -1px; left: 50%; width: min(720px, 80%); height: 1px; transform: translateX(-50%); background: var(--degrade); box-shadow: 0 0 60px 12px rgb(var(--accent-rgb) / .35); }
.pied p { max-width: 70ch; }
```

## 5. Layout Principles

**Container**
- Largeur : tout l'écran, avec une gouttière de 16 à 60px. Contenu plafonné à 1760px.
- Texte long (À propos) : 70 caractères par ligne au maximum.

**Spacing Scale**
- Entre sections : 40 à 64px
- Entre cartes : 8 à 14px
- Intérieur des blocs : 12, 16, 20 ou 44px

**Grid**
```css
*, *::before, *::after { box-sizing: border-box; }
.contenu { max-width: 1760px; margin-inline: auto; }
.section { margin-top: clamp(40px, 4.4vw, 64px); }
.section__tete { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 8px; padding-inline: var(--gouttiere); }
.rangee {
  display: flex; gap: clamp(8px, .9vw, 14px); overflow-x: auto; padding: 8px var(--gouttiere) 12px;
  scroll-padding-inline: var(--gouttiere); scroll-snap-type: x proximity; overscroll-behavior-x: contain; scrollbar-width: none;
}
.rangee::-webkit-scrollbar { display: none; }
.vitrine { display: grid; grid-template-columns: 1.7fr 1fr 1fr; gap: 20px clamp(10px, 1vw, 18px); padding: 8px var(--gouttiere) 0; }
.vitrine .carte { width: auto; }
.vitrine .carte:first-child { grid-row: span 2; }
.vitrine .carte:first-child .carte__media { height: calc(100% - 56px); min-height: 300px; aspect-ratio: auto; }
.vitrine .carte:first-child .titre-carte { font-size: 20px; }
.filtres { display: flex; flex-wrap: wrap; gap: 8px; padding: 4px var(--gouttiere) 16px; }
```

« Ce soir » n'est jamais une grille de cartes égales : un programme choisi en grand, les autres autour.

## 6. Depth & Elevation

| Level | Treatment | Use |
|-------|-----------|-----|
| Plat | Fond seul | Texte, têtes de section |
| Filet | `0 0 0 1px var(--border)` | Cartes, chaînes, grille au repos |
| Halo | `var(--lueur-douce)` + filet clair | Survol des cartes et des chaînes |
| Levé | `var(--ombre-carte)` | Carte survolée, fiche et recherche ouvertes |
| Néon | `var(--lueur)` | Survol du bouton principal, et rien d'autre |

La profondeur vient de la lumière : plus un élément compte, plus il éclaire autour de lui.

## 7. Animation & Interaction

**Motion Philosophy** : la lumière s'allume, les blocs montent de quelques pixels, puis tout se pose.
**Tier** : L2

### Dependencies
Aucune. Effets écrits en CSS et JavaScript natif, inspirés du catalogue vue-bits.

| Famille | Effet | Où |
|---------|-------|-----|
| Titre principal | SplitText, mot par mot | Hero |
| Titres de section | ScrollFloat | Chaque H2 |
| Texte | ScrollReveal | Résumés, notes |
| Élément | Magnet et reflet au survol | Bouton principal, chaînes |
| Composant | SpotlightCard | Cartes de programme |
| Fond | SoftAurora en dégradés CSS | Toute la page |

### Entrance Animation
```css
@keyframes monte { from { opacity: 0; transform: translateY(.6em); } to { opacity: 1; transform: none; } }
@keyframes remplit { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes pouls { 50% { opacity: .35; } }
@keyframes aurore { from { transform: translate3d(-4%, -2%, 0); } to { transform: translate3d(4%, 3%, 0); } }
@keyframes derive { from { transform: translateY(-3%); } to { transform: translateY(3%); } }

.aurore { position: fixed; inset: -10%; z-index: -1; pointer-events: none; animation: aurore 24s ease-in-out infinite alternate;
  background: radial-gradient(50% 40% at 22% 30%, rgb(var(--accent-rgb) / .16), transparent 70%), radial-gradient(46% 46% at 80% 72%, var(--halo), transparent 70%); }
.mot { display: inline-block; }
.js .mot { animation: monte var(--t-long) var(--ease-out) both; animation-delay: calc(.15s + var(--i) * .08s); }
.js .progression i { animation: remplit 1.1s var(--ease-out) .3s both; }
.js .flotte { opacity: 0; transform: translateY(24px); transition: opacity var(--t-long) var(--ease-out), transform var(--t-long) var(--ease-out); }
.js .revele { opacity: 0; transform: translateY(14px); transition: opacity var(--t-long) var(--ease-out) calc(var(--i, 0) * .07s), transform var(--t-long) var(--ease-out) calc(var(--i, 0) * .07s); }
.js .is-vu { opacity: 1; transform: none; }
```
Les états masqués dépendent de la classe `js` : sans JavaScript, tout reste visible.

### Scroll Behavior
```css
html { scroll-behavior: smooth; }
[id] { scroll-margin-top: calc(var(--nav-h) + 16px); }
@supports (animation-timeline: scroll()) {
  .hero__image { animation: derive linear both; animation-timeline: scroll(); animation-range: 0 100vh; }
}
```
```js
const vu = new IntersectionObserver((entrees) => {
  for (const e of entrees) if (e.isIntersecting) { e.target.classList.add('is-vu'); vu.unobserve(e.target); }
}, { threshold: .15 });
document.querySelectorAll('.flotte, .revele').forEach((el) => vu.observe(el));

const nav = document.querySelector('.nav');
const majNav = () => nav.classList.toggle('is-defile', scrollY > 40);
addEventListener('scroll', majNav, { passive: true });
majNav();
```

### Hover & Focus States
- Bouton : lueur au survol, réduction à 96 % à l'appui.
- Carte : image agrandie de 5 %, lumière qui suit la souris (calculée une fois par image affichée).
- Chaîne : montée de 3px et reflet unique.
- Fiche et recherche : montée courte à l'ouverture (`--t-moyen`). Le fond s'assombrit, sans flou, et la page derrière ne défile plus.
- Résultat de recherche : fond éclairci au survol.
- Focus clavier : contour lilas de 2px, partout, jamais retiré.

### Special Effects
Le détail à remarquer : dans la grille, le trait rouge avance réellement avec l'heure.

### Reduced Motion
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .01ms !important; animation-delay: 0s !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; transition-delay: 0s !important; scroll-behavior: auto !important; }
  .hero__image { animation: none; }
  .js .flotte, .js .revele { opacity: 1; transform: none; }
}
```

## 8. Do's and Don'ts

### Do
- Nommer la destination sur chaque bouton de visionnage : « Regarder sur france.tv ».
- Signaler un abonnement avant le clic, quand la chaîne est payante.
- Montrer l'heure de début et le temps restant sur tout programme en cours.
- Garder les favoris dans le navigateur, sans compte obligatoire.
- Créditer la source des programmes et des images dans la page À propos.
- Afficher « Horaire non communiqué » quand une donnée manque.

### Don't
- ❌ Aucun lecteur, flux, iframe vidéo ou lien vers une diffusion non officielle.
- ❌ Pas de bouton « Lecture » : le site ne lit rien.
- ❌ Pas de logo de chaîne sans autorisation.
- ❌ Pas de rouge en dehors du direct.
- ❌ Pas de néon sur le texte courant.
- ❌ Pas de rangée qui défile toute seule.
- ❌ Pas d'intro plein écran avant le contenu.
- ❌ Pas de bandeau flottant qui recouvre les programmes.
- ❌ Pas de programme inventé présenté comme réel : les exemples sont signalés.
- ❌ Pas de `filter: blur()` sur un élément en mouvement.

## 9. Responsive Behavior

| Name | Width | Key Changes |
|------|-------|-------------|
| Desktop | > 1024px | Navigation complète, vitrine sur 3 colonnes |
| Tablet | 641–1024px | Vitrine sur 2 colonnes, programme choisi en pleine largeur |
| Mobile | ≤ 640px | Barre d'onglets en bas, hero vertical, boutons pleine largeur |

**Touch Targets** : 44 × 44px au minimum
**Collapsing Strategy** : les liens du haut deviennent une barre d'onglets en bas. Les rangées gardent leur défilement horizontal. La grille défile de côté, avec le nom des chaînes fixe. La fiche et la recherche gardent 12px de marge de chaque côté, et l'horaire d'un résultat passe sous son titre.

```css
@media (max-width: 1024px) {
  .vitrine { grid-template-columns: 1fr 1fr; }
  .vitrine .carte:first-child { grid-column: 1 / -1; grid-row: auto; }
  .vitrine .carte:first-child .carte__media { height: auto; min-height: 0; aspect-ratio: 16 / 9; }
}
@media (max-width: 640px) {
  :root { --nav-h: 60px; --carte-l: 72vw; --chaine-l: 42vw; }
  body { padding-bottom: calc(84px + env(safe-area-inset-bottom)); }
  .nav__liens { display: none; }
  .hero { height: min(74dvh, 620px); }
  .hero::before { background: linear-gradient(0deg, rgb(var(--bg-rgb) / .96), rgb(var(--bg-rgb) / .7) 45%, transparent 80%); }
  .hero .btn { flex: 1 1 100%; }
  .filtres { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; }
  .puce { flex: none; }
  .grille__table { --col: 92px; }
  .grille__chaine { padding: 0 10px; font-size: 13px; }
  .onglets {
    position: fixed; right: 12px; bottom: calc(12px + env(safe-area-inset-bottom)); left: 12px; z-index: 100; display: flex; justify-content: space-around; padding: 6px;
    border-radius: 24px; background: rgb(var(--surface-rgb) / .94); box-shadow: 0 0 0 1px var(--border), var(--ombre-carte);
  }
  .onglets a { display: grid; flex: 1; justify-items: center; align-content: center; gap: 3px; min-height: 52px; border-radius: var(--r-l); color: var(--text-secondary); font-size: 11px; font-weight: 600; text-decoration: none; }
  .onglets a[aria-current='page'] { background: rgb(var(--accent-rgb) / .3); color: var(--text); }
  .onglets svg { width: 20px; height: 20px; }
  .recherche { --gouttiere: 16px; }
  .resultat { grid-template-columns: minmax(0, 1fr); }
  .resultat__quand { justify-content: flex-start; grid-column: auto; grid-row: auto; }
}
```

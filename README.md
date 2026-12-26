# MewDew TV

Guide des programmes de la télévision française : ce qui passe en ce moment, ce soir, et un lien vers le site officiel de chaque chaîne.
Le site n'héberge et ne diffuse aucune vidéo.

- En ligne : https://evandeveer.github.io/MewDewTv/
- Charte graphique : [DESIGN.md](DESIGN.md)

## Voir le site sur son ordinateur

Le site n'a ni dépendance ni étape de construction. Il lui faut seulement un petit serveur, car les pages lisent un fichier JSON :

```bash
python3 -m http.server --directory site 8000
```

Puis ouvrir http://localhost:8000.

## Où se trouve quoi

| Dossier | Contenu |
|---------|---------|
| `site/*.html` | Une page par rubrique. L'en-tête et le pied de page sont recopiés dans chacune. |
| `site/donnees/programmes.json` | Les chaînes, et des programmes d'exemple. |
| `outils/programmes.py` | Remplace les exemples par les vrais programmes, au moment de la mise en ligne. |
| `site/css/style.css` | La charte, puis les compléments. |
| `site/js/` | Un fichier par page, plus les parties communes (heure, favoris, fiche, recherche). |

Chaque push met `site/` en ligne (`.github/workflows/pages.yml`).

## Les vrais programmes

À chaque mise en ligne, et deux fois par jour depuis la branche `main`, `outils/programmes.py` fabrique le vrai fichier des programmes. Il n'est pas enregistré dans le dépôt.

| Source | Ce qu'on y prend | Conditions |
|--------|------------------|------------|
| [XML TV Fr](https://xmltvfr.fr/) | Titres, genres, horaires | [Réutilisables](https://github.com/racacax/XML-TV-Fr/issues/223), avec une mention dans « À propos ». Ses résumés et ses images sont protégés : le script ne les lit pas. |
| [TMDB](https://www.themoviedb.org/) | Images et résumés | [Usage non commercial](https://www.themoviedb.org/api-terms-of-use), avec le logo et la phrase présents dans « À propos ». Pas de publicité ni de revenu sans leur accord écrit. |

**Activer les images.** Créer un compte sur TMDB, demander une clé (Paramètres, puis API), puis l'ajouter dans GitHub : Settings, Secrets and variables, Actions, New repository secret, nom `TMDB_TOKEN`. Ne jamais l'écrire dans un fichier du dépôt. Sans clé, le guide fonctionne, sans images.

**Si XML TV Fr ne répond pas**, le site garde les derniers programmes reçus. Le fichier couvre environ une semaine.

**Si le dépôt ne bouge pas pendant 60 jours**, GitHub coupe la mise à jour automatique. Elle se réactive dans l'onglet Actions.

Essayer sur son ordinateur (remplace les exemples, à ne pas commiter) :

```bash
python3 outils/programmes.py site/donnees/programmes.json
```

## Le fichier des programmes

```json
{
  "exemple": true,
  "chaines": [
    { "id": "arte", "nom": "Arte", "xmltv": "Arte.fr", "categorie": "Culture", "lien": "https://www.arte.tv/fr/", "abonnement": false }
  ],
  "programmes": [
    {
      "chaine": "arte", "titre": "Les Nuits du massif", "genre": "documentaire",
      "debut": "20:15", "fin": "21:45",
      "resume": "Une phrase.", "image": null, "lien": "https://www.arte.tv/fr/"
    }
  ]
}
```

- `exemple` : `true` affiche partout que les programmes sont inventés. À passer à `false` seulement avec de vraies données.
- `xmltv` : le nom de la chaîne chez XML TV Fr. Sans lui, la chaîne n'a pas de vrais programmes.
- `debut` et `fin` : `"20:15"` se répète chaque jour, pour les exemples. Pour de vrais programmes, écrire la date : `"2026-12-26T20:15"`, à l'heure de Paris.
- Sans `debut`, le site affiche « Horaire non communiqué ». Sans `fin`, il prend le début du programme suivant.
- `genre` : `film`, `série`, `documentaire`, `reportage`, `sport`, `jeunesse`, `journal`, `météo`, `débat`, `divertissement`, `jeu`, `magazine` ou `musique`. Un autre genre s'affiche, mais n'apparaît dans aucun filtre.
- `lien` : il doit mener au site officiel de la chaîne. Tout autre site est remplacé par le lien de la chaîne.

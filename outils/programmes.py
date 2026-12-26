#!/usr/bin/env python3
"""Remplace les programmes d'exemple par les vrais, juste avant la mise en ligne.

    python3 outils/programmes.py site/donnees/programmes.json

Horaires, titres, genres : XML TV Fr (https://xmltvfr.fr).
    Le projet autorise la réutilisation de ces données factuelles, avec une mention dans « À propos ».
    Les résumés et les images de son fichier sont couverts par le droit d'auteur : ils ne sont jamais lus.
Images et résumés : TMDB (https://www.themoviedb.org), si la variable TMDB_TOKEN est remplie.

Le fichier de départ donne la liste des chaînes. Le champ « xmltv » de chaque chaîne est son nom chez XML TV Fr.
Aucune dépendance : seulement la bibliothèque standard de Python.
"""
import gzip
import io
import json
import os
import re
import sys
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

GUIDES = ['https://xmltvfr.fr/xmltv/xmltv_tnt.xml.gz', 'https://xmltvfr.fr/xmltv/xmltv_fr.xml.gz']
EN_LIGNE = 'https://evandeveer.github.io/MewDewTv/donnees/programmes.json'
TMDB = 'https://api.themoviedb.org/3'
PARIS = ZoneInfo('Europe/Paris')
CLIENT = 'guide-tv/1.0'


def telecharger(adresse, entetes=None, essais=3, delai=60):
    requete = urllib.request.Request(adresse, headers={'User-Agent': CLIENT, **(entetes or {})})
    for essai in range(1, essais + 1):
        try:
            with urllib.request.urlopen(requete, timeout=delai) as reponse:
                return reponse.read()
        except urllib.error.HTTPError as erreur:
            if erreur.code == 429:
                time.sleep(min(int(erreur.headers.get('Retry-After') or 2), 20))
            elif erreur.code < 500 or essai == essais:
                raise
        except (urllib.error.URLError, TimeoutError, ConnectionError):
            if essai == essais:
                raise
        time.sleep(essai * 2)
    raise RuntimeError(f'{urllib.parse.urlsplit(adresse).hostname} ne répond pas après {essais} essais')


# ---------- XML TV Fr ----------

def simplifier(texte):
    sans_accents = ''.join(c for c in unicodedata.normalize('NFD', texte) if not unicodedata.combining(c))
    return ' '.join(re.findall(r'[a-z0-9]+', sans_accents.lower().replace('œ', 'oe').replace('æ', 'ae')))


def nettoyer(titre):
    """« Beverly Hills (Illusions) S8 (8/32) » devient « Beverly Hills » : un seul titre pour tous les épisodes."""
    court = re.sub(r'(\s+(\([^()]*(\([^()]*\)[^()]*)*\)|S\d{1,2}|\*\d{4}))+$', '', titre.strip())
    return court.strip() or titre.strip()


# Le premier mot trouvé dans la catégorie décide du genre affiché. L'ordre compte : « dessin animé » avant « série ».
GENRES = [
    ('jeunesse', 'jeunesse|dessin anime|animation|anime|manga|enfant'),
    ('météo', 'meteo'),
    ('documentaire', 'documentaire|docu|doc|decouverte|nature|histoire|animalier|science'),
    ('reportage', 'reportage|enquete'),
    ('sport', 'sport|sportif|sportive|multisport|football|rugby|tennis|cyclisme|basket|handball|formule 1|athletisme|boxe|golf|ski|biathlon'),
    ('débat', 'debat|politique|talk show|talkshow|interview'),
    ('magazine', 'magazine|mag|art de vivre|gastronomie|cuisine|culture|culturelle|societe|religion'),
    ('journal', 'journal|jt|information|actualite|info|news'),
    ('film', 'film|telefilm|cinema|court metrage'),
    ('série', 'serie|feuilleton|sitcom|soap'),
    ('jeu', 'jeu|jeux'),
    ('musique', 'musique|concert|clip|musical|opera|ballet'),
    ('divertissement', 'divertissement|telerealite|tele realite|humour|spectacle|variete|theatre|cirque|one man show'),
]
# Ces catégories se disent d'un film comme d'une série : c'est la durée ou le numéro d'épisode qui tranche.
FICTION = 'drame|comedie|policier|action|western|fantastique|science fiction|suspense|thriller|horreur|aventure|romance|guerre'


def genre(categories, minutes=0, episode=False):
    textes = [f' {simplifier(c)} ' for c in categories]
    for texte in textes:
        if re.search(rf' ({FICTION})s? ', texte) and not re.search(' (film|telefilm|serie|animation|jeu)s? ', texte):
            return 'série' if episode or minutes < 70 else 'film'
        for nom, mots in GENRES:
            if re.search(rf' ({mots})s? ', texte):
                return nom
    return 'émission'


def lire_guide(contenu, chaines, depuis):
    """Renvoie les programmes des chaînes demandées. Les balises <desc> et <icon> sont ignorées exprès."""
    source = gzip.open(io.BytesIO(contenu)) if contenu[:2] == b'\x1f\x8b' else io.BytesIO(contenu)
    programmes = []
    for _, element in ET.iterparse(source):
        if element.tag != 'programme':
            continue
        chaine = chaines.get(element.get('channel'))
        titre = nettoyer(element.findtext('title') or '')
        if chaine and titre:
            debut, fin = (instant(element.get(c)) for c in ('start', 'stop'))
            if debut and (fin or debut) > depuis:
                annee = re.match(r'\d{4}', element.findtext('date') or '')
                minutes = (fin - debut).total_seconds() / 60 if fin else 0
                categories = [c.text or '' for c in element.findall('category')]
                programmes.append({
                    'chaine': chaine, 'titre': titre, 'genre': genre(categories, minutes, element.find('episode-num') is not None),
                    'debut': debut.isoformat(timespec='minutes'), 'fin': fin and fin.isoformat(timespec='minutes'),
                    'annee': annee and int(annee[0]), 'minutes': minutes,
                })
        element.clear()
    return programmes


def harmoniser(programmes):
    """Un même titre garde le même genre partout : celui qui revient le plus souvent."""
    par_titre = defaultdict(list)
    for p in programmes:
        par_titre[simplifier(p['titre'])].append(p)
    for titre, passages in par_titre.items():
        genres = Counter(p['genre'] for p in passages)
        if titre.startswith('meteo'):
            choix = 'météo'
        elif genres['film'] and (genres['série'] or genres['film'] > 4):
            choix = 'série'  # plusieurs épisodes à la suite durent aussi longtemps qu'un film
        else:
            choix = next((g for g, _ in genres.most_common() if g != 'émission'), 'émission')
        for p in passages:
            p['genre'] = choix


def instant(texte):
    for forme in ('%Y%m%d%H%M%S %z', '%Y%m%d%H%M %z'):
        try:
            return datetime.strptime(texte or '', forme).astimezone(PARIS)
        except ValueError:
            pass
    return None


# ---------- TMDB ----------

SANS_IMAGE = {'journal', 'météo', 'débat', 'sport', 'émission'}


ANIMATION, FAMILLE, ENFANTS = 16, 10751, 10762  # numéros des genres chez TMDB


def catalogues(programme):
    """Où chercher : parmi les films (movie), les séries et émissions (tv), ou les deux."""
    if programme['genre'] == 'film':
        return ('movie',)
    if programme['genre'] == 'jeunesse' and programme['minutes'] >= 65:
        return ('movie', 'tv')
    if programme['genre'] == 'documentaire' and programme['annee']:
        return ('tv', 'movie')
    return ('tv',)


def convient(resultat, programme, catalogue):
    """Mieux vaut rien qu'une mauvaise image : le titre doit être exactement le même, et le reste doit concorder."""
    noms = {simplifier(resultat.get(c) or '') for c in ('title', 'original_title', 'name', 'original_name')}
    if simplifier(programme['titre']) not in noms or not resultat.get('backdrop_path'):
        return False
    if catalogue == 'movie' and programme['annee']:
        sortie = re.match(r'\d{4}', resultat.get('release_date') or '')
        if not sortie or abs(int(sortie[0]) - programme['annee']) > 1:
            return False
    if programme['genre'] in ('film', 'série') or catalogue == 'movie' and programme['genre'] == 'documentaire':
        return True
    if programme['genre'] == 'jeunesse' and {ANIMATION, FAMILLE, ENFANTS} & set(resultat.get('genre_ids', [])):
        return True
    # Une émission française ne prend pas l'image d'une émission étrangère du même nom.
    return 'FR' in resultat.get('origin_country', [])


def chercher(programme, jeton):
    """Image et résumé d'un titre chez TMDB."""
    parametres = {'query': programme['titre'], 'language': 'fr-FR', 'include_adult': 'false'}
    entetes = {'Accept': 'application/json'}
    if re.fullmatch(r'[0-9a-f]{32}', jeton):  # TMDB donne deux sortes de clés, les deux conviennent
        parametres['api_key'] = jeton
    else:
        entetes['Authorization'] = f'Bearer {jeton}'
    for catalogue in catalogues(programme):
        adresse = f'{TMDB}/search/{catalogue}?{urllib.parse.urlencode(parametres)}'
        for r in json.loads(telecharger(adresse, entetes, delai=20)).get('results', []):
            if convient(r, programme, catalogue):
                return {'image': f"https://image.tmdb.org/t/p/w1280{r['backdrop_path']}", 'resume': (r.get('overview') or '').strip()}
    return {}


def illustrer(programmes, jeton):
    # L'année ne sert qu'à reconnaître un film : inutile de chercher une série une fois par saison.
    cle = lambda p: (p['titre'], p['genre'], catalogues(p), p['annee'] if 'movie' in catalogues(p) else None)
    titres = {cle(p): p for p in programmes if p['genre'] not in SANS_IMAGE}
    with ThreadPoolExecutor(4) as equipe:
        trouves = dict(zip(titres, equipe.map(lambda p: chercher(p, jeton), titres.values())))
    for p in programmes:
        p.update({k: v for k, v in trouves.get(cle(p), {}).items() if v})
    print(f'TMDB : une image pour {sum(1 for t in trouves.values() if t)} titres sur {len(titres)}')


# ---------- Assemblage ----------

def construire(chaines, maintenant, jeton):
    # Une journée de télé va de 6 h à 6 h : à 2 h du matin, « hier » commence encore deux dates plus tôt.
    depuis = (maintenant.astimezone(PARIS) - timedelta(days=1, hours=6)).replace(hour=6, minute=0, second=0, microsecond=0)
    restantes = {c['xmltv']: c['id'] for c in chaines if c.get('xmltv')}
    programmes = []
    for adresse in GUIDES:
        if not restantes:
            break
        trouves = lire_guide(telecharger(adresse), restantes, depuis)
        programmes += trouves
        presentes = {p['chaine'] for p in trouves}
        restantes = {x: i for x, i in restantes.items() if i not in presentes}
    if restantes:
        print(f"::warning::Aucun programme pour : {', '.join(restantes.values())}")

    harmoniser(programmes)

    heure = maintenant.astimezone(PARIS).isoformat(timespec='minutes')
    couvertes = {p['chaine'] for p in programmes if p['debut'] <= heure and (p['fin'] or '') > heure}
    if len(couvertes) < len(chaines) / 2:
        raise RuntimeError(f'le guide reçu ne couvre que {len(couvertes)} chaînes sur {len(chaines)} en ce moment')

    images = False
    if jeton:
        try:
            illustrer(programmes, jeton)
            images = any('image' in p for p in programmes)
        except (OSError, RuntimeError, ValueError) as erreur:  # sans TMDB, le guide reste utile
            print(f'::warning::Images TMDB indisponibles : {type(erreur).__name__} {getattr(erreur, "code", "")}')
    else:
        print('::notice::Pas de clé TMDB : le guide est publié sans images.')
    for p in programmes:
        del p['annee'], p['minutes']
    return {'exemple': False, 'maj': heure, 'images': 'TMDB' if images else None, 'chaines': chaines, 'programmes': programmes}


def ecrire(fichier, guide):
    with open(fichier, 'w', encoding='utf-8') as sortie:
        json.dump(guide, sortie, ensure_ascii=False, separators=(',', ':'))


def principal(fichier):
    with open(fichier, encoding='utf-8') as entree:
        depart = json.load(entree)
    try:
        guide = construire(depart['chaines'], datetime.now(timezone.utc), os.environ.get('TMDB_TOKEN', '').strip())
    except (OSError, RuntimeError, ValueError, ET.ParseError, EOFError) as erreur:
        print(f'::error::Programmes non récupérés : {erreur}')
        if os.environ.get('GITHUB_EVENT_NAME') == 'schedule':
            return 1  # rien de nouveau : la version en ligne reste en place et GitHub prévient par e-mail
        # Après une modification du site, on garde les derniers vrais programmes publiés, sinon les exemples.
        try:
            guide = json.loads(telecharger(EN_LIGNE, essais=1))
        except (OSError, RuntimeError, ValueError):
            return 0
        if guide.get('exemple') is not False:
            return 0
        guide['chaines'] = depart['chaines']
    ecrire(fichier, guide)
    print(f"{len(guide['programmes'])} programmes, {len({p['chaine'] for p in guide['programmes']})} chaînes, mis à jour le {guide['maj']}")
    return 0


if __name__ == '__main__':
    sys.exit(principal(sys.argv[1]))

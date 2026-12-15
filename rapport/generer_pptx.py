"""Génère rapport/SOUTENANCE.pptx (25 diapositives, 15 minutes) avec les captures de rapport/captures/ et les graphiques de ai-service/rapport/.

Prérequis : pip install python-pptx pillow
Usage (depuis la racine du dépôt) : python rapport/generer_pptx.py
Le PDF s'obtient ensuite avec PowerPoint (voir rapport/pptx_vers_pdf.ps1).
"""
import io
from pathlib import Path

from lxml import etree
from PIL import Image
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.dml import MSO_LINE
from pptx.enum.shapes import MSO_CONNECTOR, MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Emu, Inches, Pt

DOSSIER = Path(__file__).parent
CAPTURES = DOSSIER / 'captures'
FIG = DOSSIER.parent / 'ai-service' / 'rapport'
TOTAL = 25
POLICE = 'Segoe UI'

NUIT, BLEU, FOND, CORAIL = '0E1B33', '2459E0', 'F4F6FA', 'F2603D'
GRIS, BORD, BLANC, CLAIR = '5B6B85', 'D9DFEB', 'FFFFFF', 'E6EDFD'
VERT, ORANGE = '0F7B55', '9A4B06'


def rgb(h):
    return RGBColor.from_string(h)


prs = Presentation()
prs.slide_width, prs.slide_height = Inches(13.333), Inches(7.5)
VIDE = prs.slide_layouts[6]


# ---------- briques ----------
def texte(s, txt, x, y, w, h, taille=18, gras=False, couleur=NUIT, align=PP_ALIGN.LEFT, ancre=MSO_ANCHOR.TOP, italique=False):
    """txt : chaîne, ou liste de paragraphes (chaîne ou liste de (texte, taille, gras, couleur))."""
    zone = s.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = zone.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = ancre
    paragraphes = txt if isinstance(txt, list) else [txt]
    for i, para in enumerate(paragraphes):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align
        runs = para if isinstance(para, list) else [(para, taille, gras, couleur)]
        for t, tz, g, c in runs:
            r = p.add_run()
            r.text = t
            r.font.name, r.font.size, r.font.bold, r.font.italic = POLICE, Pt(tz), g, italique
            r.font.color.rgb = rgb(c)
    return zone


def forme(s, kind, x, y, w, h, fond=BLANC, bord=None, rayon=0.12, trait=1.0, tirets=False):
    f = s.shapes.add_shape(kind, Inches(x), Inches(y), Inches(w), Inches(h))
    f.shadow.inherit = False
    if fond is None:
        f.fill.background()
    else:
        f.fill.solid()
        f.fill.fore_color.rgb = rgb(fond)
    if bord:
        f.line.color.rgb = rgb(bord)
        f.line.width = Pt(trait)
        if tirets:
            f.line.dash_style = MSO_LINE.DASH
    else:
        f.line.fill.background()
    if kind == MSO_SHAPE.ROUNDED_RECTANGLE:
        f.adjustments[0] = min(0.5, rayon / min(w, h))
    return f


def carte(s, x, y, w, h, fond=BLANC, bord=BORD, rayon=0.14):
    return forme(s, MSO_SHAPE.ROUNDED_RECTANGLE, x, y, w, h, fond, bord, rayon)


def dans_forme(f, txt, taille=18, gras=True, couleur=BLANC, align=PP_ALIGN.CENTER):
    tf = f.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = Inches(0.08)
    tf.margin_top = tf.margin_bottom = Inches(0.04)
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    lignes = txt if isinstance(txt, list) else [txt]
    for i, l in enumerate(lignes):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align
        if isinstance(l, tuple):
            t, tz, g, c = l
        else:
            t, tz, g, c = l, taille, gras, couleur
        r = p.add_run()
        r.text = t
        r.font.name, r.font.size, r.font.bold = POLICE, Pt(tz), g
        r.font.color.rgb = rgb(c)


def fleche(s, x1, y1, x2, y2, couleur=GRIS, epaisseur=2.25):
    c = s.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, Inches(x1), Inches(y1), Inches(x2), Inches(y2))
    c.line.color.rgb = rgb(couleur)
    c.line.width = Pt(epaisseur)
    ln = c.line._get_or_add_ln()
    ln.append(etree.fromstring('<a:tailEnd xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" type="triangle" w="med" len="med"/>'))
    return c


def image(s, chemin, x, y, w, h=None, boite=None, bord=True):
    """Insère une image rognée à l'aspect w:h (haut conservé) sans la déformer. boite = (x0, y0, largeur) en pixels."""
    im = Image.open(chemin).convert('RGB')
    if boite is None:
        boite = (0, 0, im.width)
    x0, y0, cw = boite
    if h is None:
        ch = im.height - y0
        h = w * ch / cw
    else:
        ch = round(cw * h / w)
    ch = min(ch, im.height - y0)
    if ch < cw * h / w - 1:  # image trop courte : on réduit la largeur utile
        cw = round(ch * w / h)
    rogne = im.crop((x0, y0, x0 + cw, y0 + ch))
    flux = io.BytesIO()
    rogne.save(flux, 'PNG')
    flux.seek(0)
    p = s.shapes.add_picture(flux, Inches(x), Inches(y), Inches(w), Inches(h))
    if bord:
        p.line.color.rgb = rgb(BORD)
        p.line.width = Pt(1)
    return p


def titre(s, txt):
    texte(s, txt, 0.6, 0.38, 12.1, 0.8, 32, True, NUIT, ancre=MSO_ANCHOR.MIDDLE)
    forme(s, MSO_SHAPE.RECTANGLE, 0.6, 1.22, 0.9, 0.07, CORAIL)


def points(s, items, x, y, w, pas=1.15, taille=20, couleur_pastille=BLEU):
    """Liste de 3 points au plus : (titre, sous-titre facultatif)."""
    for i, it in enumerate(items):
        t, sub = (it, None) if isinstance(it, str) else it
        yy = y + i * pas
        carte(s, x, yy, w, pas - 0.15)
        o = forme(s, MSO_SHAPE.OVAL, x + 0.2, yy + (pas - 0.15) / 2 - 0.25, 0.5, 0.5, couleur_pastille)
        dans_forme(o, str(i + 1), 18)
        lignes = [[(t, taille, True, NUIT)]]
        if sub:
            lignes.append([(sub, taille - 5, False, GRIS)])
        texte(s, lignes, x + 0.95, yy, w - 1.15, pas - 0.15, ancre=MSO_ANCHOR.MIDDLE)


def chiffre(s, nombre, legende, x, y, w, couleur=BLEU, taille=54, fond=BLANC):
    carte(s, x, y, w, 1.9, fond)
    texte(s, nombre, x, y + 0.18, w, 1.0, taille, True, couleur, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE)
    texte(s, legende, x + 0.15, y + 1.2, w - 0.3, 0.6, 15, False, GRIS, PP_ALIGN.CENTER)


def fond_uni(s, couleur):
    s.background.fill.solid()
    s.background.fill.fore_color.rgb = rgb(couleur)


def nouvelle(num, titre_txt, notes, sombre=False):
    s = prs.slides.add_slide(VIDE)
    fond_uni(s, NUIT if sombre else FOND)
    if titre_txt:
        titre(s, titre_txt)
    if num > 1:
        texte(s, f'{num} / {TOTAL}', 11.4, 6.95, 1.5, 0.35, 12, False, 'AEB9CF' if sombre else GRIS, PP_ALIGN.RIGHT)
    s.notes_slide.notes_text_frame.text = notes
    # transition « Fondu »
    ns = 'http://schemas.openxmlformats.org/presentationml/2006/main'
    s._element.append(etree.fromstring(f'<p:transition xmlns:p="{ns}" spd="med"><p:fade/></p:transition>'))
    return s


C = lambda n: CAPTURES / n  # noqa: E731

# ---------- 1. Titre ----------
s = nouvelle(1, None,
             "Bonjour à tous. Je m'appelle Oussama Chaabani et je vous présente SmartRent, mon projet réalisé à l'ISIMM, "
             "encadré par M. Nizar Omhani. C'est une plateforme web qui aide à choisir un logement à louer en Tunisie. "
             "En quinze minutes, je vous explique le besoin, la solution, l'intelligence artificielle, puis je vous montre le site.", True)
texte(s, 'SmartRent', 0.8, 1.2, 6.8, 1.2, 60, True, BLANC)
forme(s, MSO_SHAPE.RECTANGLE, 0.8, 2.55, 1.2, 0.09, CORAIL)
texte(s, 'Plateforme de recommandation et d\'aide à la décision pour la location en Tunisie', 0.8, 2.85, 6.4, 1.6, 26, False, 'DCE4F5')
texte(s, [[('ISIMM, Université de Monastir', 18, True, BLANC)],
          [('Réalisé par Oussama Chaabani', 16, False, 'AEB9CF')],
          [('Encadré par M. Nizar Omhani', 16, False, 'AEB9CF')],
          [('2026-2027', 16, False, 'AEB9CF')]], 0.8, 4.9, 6.4, 1.8)
image(s, C('03-recherche-fr-bureau.png'), 7.6, 1.2, 5.2, 4.0, (0, 0, 1280), bord=False)
image(s, C('02-accueil-fr-telephone.png'), 11.2, 3.5, 1.7, 3.3, (0, 0, 390), bord=False)

# ---------- 2. Plan ----------
s = nouvelle(2, 'Plan de la présentation',
             "Je commence par le contexte et la solution proposée. Ensuite je présente la conception technique et la partie intelligence artificielle, "
             "qui est le cœur du projet. Enfin je montre le site en démonstration, puis les tests, les limites et la conclusion.")
for i, (n, t, sub) in enumerate([('1', 'Le besoin et la solution', 'Diapositives 3 à 6'),
                                 ('2', 'Conception et intelligence artificielle', 'Diapositives 7 à 18'),
                                 ('3', 'Démonstration, tests et bilan', 'Diapositives 19 à 25')]):
    xx = 0.6 + i * 4.1
    carte(s, xx, 2.0, 3.85, 3.9)
    o = forme(s, MSO_SHAPE.OVAL, xx + 1.4, 2.4, 1.05, 1.05, CORAIL if i == 1 else BLEU)
    dans_forme(o, n, 36)
    texte(s, t, xx + 0.3, 3.8, 3.25, 1.2, 22, True, NUIT, PP_ALIGN.CENTER)
    texte(s, sub, xx + 0.3, 5.1, 3.25, 0.5, 16, False, GRIS, PP_ALIGN.CENTER)

# ---------- 3. Contexte ----------
s = nouvelle(3, 'Contexte : la location en Tunisie',
             "En Tunisie, trouver un logement à louer oblige à parcourir plusieurs sites d'annonces qui ne se ressemblent pas. "
             "Les prix affichés sont des prix demandés, sans repère pour savoir s'ils sont raisonnables. "
             "Et personne n'ajoute le transport et les charges au loyer. Les personnes concernées sont les étudiants, les jeunes travailleurs et les particuliers, dans tout le pays.")
points(s, [('Des annonces dispersées', 'sur plusieurs sites différents'),
           ('Des prix difficiles à juger', 'aucun repère pour comparer'),
           ('Des coûts cachés', 'transport et charges oubliés')], 0.6, 1.8, 7.6, pas=1.5)
chiffre(s, '24', 'gouvernorats : toute la Tunisie', 8.8, 1.8, 3.9, CORAIL)
chiffre(s, '3', 'profils : étudiants, jeunes travailleurs, particuliers', 8.8, 4.1, 3.9, BLEU)

# ---------- 4. Problématique ----------
s = nouvelle(4, 'Problématique',
             "Ma problématique tient en trois questions que se pose toute personne qui cherche à louer. "
             "Ce loyer est-il juste par rapport au marché ? Ce logement me convient-il vraiment, selon mon budget, ma distance et mes besoins ? "
             "Et combien va-t-il me coûter réellement chaque mois, une fois le transport et les charges ajoutés ?")
for i, (q, c) in enumerate([('Ce loyer est-il juste ?', BLEU), ('Ce logement me convient-il ?', BLEU), ('Combien va-t-il me coûter vraiment ?', CORAIL)]):
    xx = 0.6 + i * 4.1
    carte(s, xx, 2.1, 3.85, 3.6)
    texte(s, '?', xx, 2.25, 3.85, 1.4, 90, True, c, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE)
    texte(s, q, xx + 0.3, 3.9, 3.25, 1.5, 24, True, NUIT, PP_ALIGN.CENTER)

# ---------- 5. Objectifs ----------
s = nouvelle(5, 'Objectifs du projet',
             "Le projet a trois objectifs. Recommander des logements adaptés au profil de la personne, avec l'explication de chaque note. "
             "Estimer le loyer par apprentissage automatique et signaler les prix atypiques, comme une aide à la décision et jamais comme une accusation. "
             "Calculer le coût mensuel global. Le tout sur le web, en trois langues, avec un affichage adapté au téléphone.")
points(s, [('Recommander selon le profil', 'budget, lieu, surface, équipements : chaque note est expliquée'),
           ('Estimer le loyer et repérer les prix atypiques', 'par apprentissage automatique, comme aide à la décision'),
           ('Calculer le coût mensuel global', 'loyer + transport + charges')], 0.6, 1.8, 12.1, pas=1.5, taille=24)
texte(s, 'Application web · français, anglais, arabe · adaptée au téléphone', 0.6, 6.4, 10, 0.4, 16, False, GRIS)

# ---------- 6. Solution ----------
s = nouvelle(6, 'La solution : SmartRent',
             "SmartRent aide à choisir un logement en confiance. La plateforme repose sur trois piliers. "
             "La recommandation donne un score de compatibilité de 0 à 100 avec ses raisons. L'estimation du prix donne un loyer estimé et une fourchette conseillée. "
             "Le coût réel additionne le loyer, le transport et les charges.")
texte(s, 'Un logement adapté à moi, au bon prix, avec son coût réel.', 0.6, 1.5, 12.1, 0.6, 22, False, GRIS)
for i, (t, sub, c) in enumerate([('Recommandation', 'score de 0 à 100, expliqué', BLEU),
                                 ('Estimation du prix', 'loyer estimé + fourchette', CORAIL),
                                 ('Coût réel', 'loyer + transport + charges', NUIT)]):
    xx = 0.6 + i * 4.1
    carte(s, xx, 2.4, 3.85, 3.9)
    o = forme(s, MSO_SHAPE.OVAL, xx + 1.37, 2.8, 1.1, 1.1, c)
    dans_forme(o, ['%', 'DT', '+'][i] if i != 0 else '★', 34)
    texte(s, t, xx + 0.2, 4.2, 3.45, 0.6, 26, True, NUIT, PP_ALIGN.CENTER)
    texte(s, sub, xx + 0.2, 4.95, 3.45, 0.9, 17, False, GRIS, PP_ALIGN.CENTER)

# ---------- 7. Démarche ----------
s = nouvelle(7, 'Démarche : neuf phases',
             "J'ai travaillé par phases, une seule à la fois : un plan, la validation, le code, les tests, puis un commit Git. "
             "Je suis parti de l'organisation du dépôt, puis de l'authentification et de l'API. L'intelligence artificielle est arrivée en phase 5. "
             "Ensuite la carte, les photos, le tableau de bord, le multilingue, et enfin les tests, le déploiement et le rapport.")
phases = ['Organisation du dépôt', 'Authentification obligatoire', 'Nettoyage du frontend', "API Express : score, coût global",
          "Raccordement à l'API", 'IA : données, modèles, FastAPI', 'Carte, photos, tableau de bord', 'Trois langues, arabe RTL', 'Tests, déploiement, rapport']
for i, p in enumerate(phases):
    xx, yy = 0.6 + (i % 3) * 4.1, 1.7 + (i // 3) * 1.5
    carte(s, xx, yy, 3.85, 1.3)
    o = forme(s, MSO_SHAPE.OVAL, xx + 0.2, yy + 0.3, 0.7, 0.7, CORAIL if i == 5 else BLEU)
    dans_forme(o, str(i), 20)
    texte(s, p, xx + 1.1, yy, 2.6, 1.3, 17, True, NUIT, ancre=MSO_ANCHOR.MIDDLE)
texte(s, 'Une phase à la fois : plan → code → tests → commit Git', 0.6, 6.35, 12.1, 0.4, 17, True, BLEU)

# ---------- 8. Architecture ----------
s = nouvelle(8, 'Architecture',
             "L'architecture sépare clairement les rôles. Le site React, hébergé sur Vercel, appelle l'API Express, qui est sur Render. "
             "Express est le seul à parler au service d'intelligence artificielle FastAPI, placé dans le même conteneur. "
             "Supabase fournit la base PostgreSQL, l'authentification et le stockage des photos.")
forme(s, MSO_SHAPE.ROUNDED_RECTANGLE, 0.5, 1.75, 3.7, 2.55, None, BORD, 0.15, 1.5, True)
texte(s, 'Vercel', 0.7, 1.82, 2, 0.35, 14, True, GRIS)
forme(s, MSO_SHAPE.ROUNDED_RECTANGLE, 4.95, 1.75, 7.9, 2.55, None, BORD, 0.15, 1.5, True)
texte(s, 'Render · un seul conteneur', 5.15, 1.82, 4, 0.35, 14, True, GRIS)
for xx, nom, sub, c in [(0.85, 'React', 'Vite · Leaflet · i18next', BLEU), (5.3, 'Express', 'API REST · score · coût', NUIT), (9.45, 'Service IA', 'FastAPI · scikit-learn', CORAIL)]:
    b = forme(s, MSO_SHAPE.ROUNDED_RECTANGLE, xx, 2.4, 3.0, 1.5, c, None, 0.15)
    dans_forme(b, [(nom, 24, True, BLANC), (sub, 14, False, 'DCE4F5')])
sb = forme(s, MSO_SHAPE.ROUNDED_RECTANGLE, 5.3, 5.0, 3.0, 1.5, VERT, None, 0.15)
dans_forme(sb, [('Supabase', 24, True, BLANC), ('PostgreSQL · Auth · Storage', 14, False, 'DCE4F5')])
fleche(s, 3.85, 3.15, 5.3, 3.15)
texte(s, 'API REST', 3.85, 2.8, 1.45, 0.3, 13, False, GRIS, PP_ALIGN.CENTER)
fleche(s, 8.3, 3.15, 9.45, 3.15)
texte(s, 'estimation', 8.3, 2.8, 1.15, 0.3, 13, False, GRIS, PP_ALIGN.CENTER)
fleche(s, 6.8, 3.9, 6.8, 5.0)
texte(s, 'données, RLS', 6.95, 4.45, 1.8, 0.3, 13, False, GRIS)
fleche(s, 2.35, 3.9, 5.3, 5.55)
texte(s, 'connexion seulement', 2.3, 5.15, 2.5, 0.3, 13, False, GRIS)

# ---------- 9. Technologies ----------
s = nouvelle(9, 'Technologies utilisées',
             "Pour l'interface j'utilise React 18 avec Vite, Leaflet pour la carte et i18next pour les trois langues. "
             "L'API est en Node.js et Express, testée avec Vitest. Le service d'intelligence artificielle est en Python avec FastAPI et scikit-learn. "
             "Les données sont sur Supabase, et le déploiement se fait sur Vercel et Render.")
for i, (t, items, c) in enumerate([('Interface', ['React 18 · Vite 5', 'Leaflet · carte', 'i18next · 3 langues'], BLEU),
                                   ('API', ['Node.js 22 · Express', 'Couches · services', 'Vitest · Supertest'], NUIT),
                                   ('Intelligence artificielle', ['Python 3.12 · FastAPI', 'scikit-learn', 'pytest'], CORAIL),
                                   ('Données et hébergement', ['Supabase · SQL', 'Vercel · interface', 'Render · API + IA'], VERT)]):
    xx = 0.6 + i * 3.08
    carte(s, xx, 1.9, 2.9, 4.3)
    b = forme(s, MSO_SHAPE.ROUNDED_RECTANGLE, xx, 1.9, 2.9, 0.95, c, None, 0.14)
    dans_forme(b, t, 19)
    for j, it in enumerate(items):
        texte(s, it, xx + 0.25, 3.2 + j * 0.95, 2.45, 0.8, 18, False, NUIT, ancre=MSO_ANCHOR.MIDDLE)

# ---------- 10. Base de données et sécurité ----------
s = nouvelle(10, 'Base de données et sécurité',
             "Toutes les tables Supabase sont protégées par des règles d'accès par ligne. L'API vérifie le jeton JWT à chaque requête et interroge la base "
             "avec le jeton de la personne connectée. La clé secrète n'est jamais dans le frontend ni dans Git : elle reste sur le serveur. "
             "Enfin, le service d'intelligence artificielle n'est joignable que depuis le conteneur.")
points(s, [('RLS sur toutes les tables', 'chacun ne voit et ne modifie que ses données'),
           ('Jeton JWT vérifié à chaque requête', 'authentification Supabase'),
           ('Clés secrètes côté serveur seulement', 'jamais dans le frontend ni dans Git')], 0.6, 1.8, 7.2)
for xx, yy, t, c in [(8.5, 1.9, 'Personne connectée', BLEU), (8.5, 3.55, 'API : vérifie le jeton', NUIT), (8.5, 5.2, 'Base : règles RLS', VERT)]:
    b = forme(s, MSO_SHAPE.ROUNDED_RECTANGLE, xx, yy, 4.2, 1.05, c, None, 0.14)
    dans_forme(b, t, 18)
fleche(s, 10.6, 2.95, 10.6, 3.55)
fleche(s, 10.6, 4.6, 10.6, 5.2)
texte(s, 'jeton', 10.75, 3.05, 1.5, 0.3, 13, False, GRIS)
texte(s, 'jeton de la personne', 10.75, 4.7, 2.2, 0.3, 13, False, GRIS)

# ---------- 11. Collecte ----------
s = nouvelle(11, 'Collecte des données',
             "J'ai constitué moi-même le jeu de données : 1 464 annonces collectées sur trois sites, et 120 loyers réellement payés recueillis par un formulaire. "
             "La collecte est éthique : conditions d'utilisation respectées, au moins quatre secondes entre deux requêtes, arrêt au premier refus. "
             "Je n'ai conservé aucune donnée personnelle, et j'ai écarté les sites qui interdisent l'extraction.")
chiffre(s, '1 464', 'annonces collectées (3 sites)', 0.6, 1.8, 3.85, BLEU, 56)
chiffre(s, '120', 'loyers réellement payés (formulaire)', 4.75, 1.8, 3.85, CORAIL, 56)
chiffre(s, '4 s', 'au moins entre deux requêtes', 8.9, 1.8, 3.85, NUIT, 56)
points(s, [('Conditions des sites respectées', 'sites interdisant l\'extraction écartés ; arrêt au premier refus'),
           ('Aucune donnée personnelle', 'ni nom, ni téléphone, ni e-mail, ni photo')], 0.6, 4.1, 12.1, pas=1.3, taille=22)

# ---------- 12. Nettoyage ----------
s = nouvelle(12, 'Nettoyage et préparation',
             "Sur 1 584 lignes lues, j'en retiens 1 513. J'ai écarté les colocations et les foyers, les gouvernorats inconnus, les loyers de 2024 ou avant et les valeurs aberrantes. "
             "Les quartiers sont harmonisés, et les quartiers rares regroupés. Le graphique montre une limite : les données sont très inégales, "
             "et huit gouvernorats ont moins de trente lignes.")
b = forme(s, MSO_SHAPE.ROUNDED_RECTANGLE, 0.6, 1.8, 3.2, 1.5, BLEU, None, 0.14)
dans_forme(b, [('1 584', 38, True, BLANC), ('lignes lues', 16, False, 'DCE4F5')])
fleche(s, 3.9, 2.55, 4.6, 2.55)
b = forme(s, MSO_SHAPE.ROUNDED_RECTANGLE, 4.7, 1.8, 3.2, 1.5, VERT, None, 0.14)
dans_forme(b, [('1 513', 38, True, BLANC), ('lignes retenues', 16, False, 'DCE4F5')])
points(s, [('71 lignes écartées', 'colocations, anciens loyers, valeurs aberrantes'),
           ('Quartiers harmonisés', 'les quartiers rares sont regroupés'),
           ('Données inégales', '8 gouvernorats sous 30 lignes')], 0.6, 3.6, 7.3, pas=1.1, taille=19)
image(s, FIG / 'figures' / 'effectifs_gouvernorats.png', 8.15, 1.7, 4.6)

# ---------- 13. Comparaison des modèles ----------
s = nouvelle(13, 'Comparaison des modèles',
             "J'ai comparé quatre modèles par validation croisée, plus deux références simples à base de médianes. "
             "Le Gradient Boosting et XGBoost sont presque à égalité : 424 contre 420 dinars d'erreur moyenne, un écart inférieur à l'erreur type. "
             "J'ai retenu le Gradient Boosting par parcimonie, car il est plus simple à déployer avec scikit-learn.")
lignes = [('Modèle', 'MAE (DT)', 'RMSE (DT)', 'R²'), ('Régression linéaire', '430', '789', '0,59'), ('Random Forest', '440', '810', '0,56'),
          ('Gradient Boosting', '424', '762', '0,61'), ('XGBoost', '420', '753', '0,62')]
tab = s.shapes.add_table(5, 4, Inches(0.6), Inches(1.8), Inches(6.4), Inches(3.5)).table
for j, w in enumerate([2.6, 1.4, 1.5, 0.9]):
    tab.columns[j].width = Inches(w)
for i, lg in enumerate(lignes):
    tab.rows[i].height = Inches(0.7)
    for j, v in enumerate(lg):
        cell = tab.cell(i, j)
        cell.fill.solid()
        cell.fill.fore_color.rgb = rgb(NUIT if i == 0 else ('FDE7E1' if i == 3 else BLANC))
        cell.vertical_anchor = MSO_ANCHOR.MIDDLE
        tf = cell.text_frame
        tf.paragraphs[0].alignment = PP_ALIGN.LEFT if j == 0 else PP_ALIGN.CENTER
        r = tf.paragraphs[0].add_run()
        r.text = v
        r.font.name, r.font.size = POLICE, Pt(16 if i == 0 else 19)
        r.font.bold = i in (0, 3)
        r.font.color.rgb = rgb(BLANC if i == 0 else NUIT)
texte(s, 'Retenu : Gradient Boosting (règle de parcimonie)', 0.6, 5.5, 6.4, 0.4, 17, True, CORAIL)
texte(s, 'Validation croisée 5 × 3 sur 1 211 lignes · 2 références simples (médianes) : 530 et 617 DT', 0.6, 5.95, 6.4, 0.6, 14, False, GRIS)
image(s, FIG / 'figures_modeles' / 'comparaison_mae.png', 7.3, 2.2, 5.45, None, None)

# ---------- 14. Résultats ----------
s = nouvelle(14, 'Résultats du modèle retenu',
             "Sur un jeu de test mis de côté, le Gradient Boosting a une erreur moyenne de 383 dinars, une erreur médiane de 19 pour cent et un R² de 0,67. "
             "Le graphique compare le loyer estimé au loyer réel : les points suivent la diagonale. "
             "Les variables les plus influentes sont la localisation, la surface et le nombre de pièces.")
chiffre(s, '383 DT', 'erreur absolue moyenne (jeu de test)', 0.6, 1.7, 5.4, CORAIL, 52)
chiffre(s, '19 %', 'erreur médiane', 0.6, 3.75, 2.6, BLEU, 44)
chiffre(s, '0,67', 'R² (jeu de test)', 3.4, 3.75, 2.6, BLEU, 44)
texte(s, 'Localisation, surface et pièces : les 3 variables les plus influentes', 0.6, 5.9, 5.4, 0.8, 16, False, GRIS)
image(s, FIG / 'figures_modeles' / 'test_estimations.png', 6.5, 1.6, 5.3, None, None)

# ---------- 15. Prudence de l'IA ----------
s = nouvelle(15, "La prudence de l'IA",
             "L'estimation est toujours accompagnée d'une fourchette conseillée, de moins 19 à plus 22 pour cent. "
             "Un badge de prix est une aide à la décision, jamais une accusation de fraude. "
             "Et là où les données manquent, l'application affiche « Estimation non disponible » plutôt qu'un faux signal : c'est le cas hors de dix gouvernorats sur vingt-quatre.")
x0, larg, y0 = 0.6, 12.1, 1.75
echelle = larg / 140
zones = [(-60, -35, 'À vérifier', ORANGE), (-35, -19, 'Bonne affaire', VERT), (-19, 15, 'Prix normal', BLEU), (15, 50, 'Un peu cher', 'B7791F'), (50, 80, 'Cher', CORAIL)]
for a, b_, nom, c in zones:
    f = forme(s, MSO_SHAPE.RECTANGLE, x0 + (a + 60) * echelle, y0, (b_ - a) * echelle, 0.95, c)
    dans_forme(f, nom, 15)
for v, lab in [(-35, '−35 %'), (-19, '−19 %'), (15, '+15 %'), (50, '+50 %')]:
    texte(s, lab, x0 + (v + 60) * echelle - 0.6, y0 + 1.02, 1.2, 0.3, 14, True, GRIS, PP_ALIGN.CENTER)
texte(s, 'Écart entre le loyer demandé et le loyer estimé', 0.6, y0 + 1.4, 12.1, 0.35, 14, False, GRIS, PP_ALIGN.CENTER)
points(s, [('Fourchette conseillée', 'de −19 % à +22 % autour du prix estimé'),
           ('Pas de faux signal', '« Estimation non disponible » hors des 10 gouvernorats couverts'),
           ('Une aide à la décision', 'un badge ne prouve ni la qualité ni la fiabilité d\'une annonce')], 0.6, 4.05, 12.1, pas=0.95, taille=19)

# ---------- 16. Score ----------
s = nouvelle(16, 'Score de compatibilité',
             "Chaque logement reçoit une note de 0 à 100 sur cinq critères : budget, distance, surface, équipements et prix. "
             "Les poids sont réglés par la personne dans son profil, et l'application explique chaque note. "
             "Quand la distance ou la surface est notée zéro, le score global est plafonné à 40.")
for i, (t, c) in enumerate([('Budget', BLEU), ('Distance', BLEU), ('Surface', BLEU), ('Équipements', BLEU), ('Prix', CORAIL)]):
    b = forme(s, MSO_SHAPE.ROUNDED_RECTANGLE, 0.6 + i * 1.44, 1.7, 1.34, 0.65, c, None, 0.12)
    dans_forme(b, t, 13)
points(s, [('Poids réglés par la personne', 'dans son profil'),
           ('Chaque note est expliquée', 'les raisons sont affichées'),
           ('Plafond à 40', 'si la distance ou la surface est notée 0')], 0.6, 2.7, 6.6, pas=1.25, taille=20)
image(s, C('05-fiche-fr-bureau.png'), 7.5, 2.4, 5.25, 2.4, (40, 1355, 770))

# ---------- 17. Coût global ----------
s = nouvelle(17, 'Coût mensuel global',
             "Le coût mensuel global est la somme du loyer, du transport et des charges. Le transport dépend de la distance : rien sous 500 mètres, "
             "sinon 10 dinars plus 7 dinars par kilomètre, avec un plafond de 120. Ici, un exemple de la fiche : 480 plus 58 plus 40, soit 578 dinars par mois. "
             "Le calcul est fait côté serveur, et un coût sans transport connu n'est jamais présenté comme le plus bas.")
for i, (n, l, c) in enumerate([('480 DT', 'Loyer', BLEU), ('58 DT', 'Transport', BLEU), ('40 DT', 'Charges', BLEU)]):
    xx = 0.6 + i * 3.0
    carte(s, xx, 1.8, 2.5, 1.9)
    texte(s, n, xx, 2.0, 2.5, 0.9, 34, True, c, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE)
    texte(s, l, xx, 2.95, 2.5, 0.5, 18, False, GRIS, PP_ALIGN.CENTER)
texte(s, '+', 3.05, 2.3, 0.5, 0.8, 36, True, CORAIL, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE)
texte(s, '+', 6.05, 2.3, 0.5, 0.8, 36, True, CORAIL, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE)
texte(s, '=', 9.05, 2.3, 0.5, 0.8, 36, True, CORAIL, PP_ALIGN.CENTER, MSO_ANCHOR.MIDDLE)
b = forme(s, MSO_SHAPE.ROUNDED_RECTANGLE, 9.65, 1.8, 3.1, 1.9, CORAIL, None, 0.14)
dans_forme(b, [('578 DT', 40, True, BLANC), ('par mois', 16, False, 'FFE3DA')])
points(s, [('Transport selon la distance', '0 sous 500 m, sinon 10 DT + 7 DT par km (maximum 120 DT)'),
           ('Charges : 40 DT par défaut', 'ou celles indiquées par l\'annonce'),
           ('Calculé côté serveur', 'exemple tiré d\'une annonce de démonstration')], 0.6, 4.0, 12.1, pas=0.95, taille=19)

# ---------- 18. Charte graphique ----------
s = nouvelle(18, 'Charte graphique et ergonomie',
             "La charte est sobre : un bleu pour l'action, un bleu nuit pour le texte, un fond clair et un corail pour les accents. "
             "Les mots sont simples et l'interface tutoie la personne. Sur téléphone, une barre d'onglets en bas, avec des zones tactiles d'au moins 44 pixels. "
             "Les badges de prix sont toujours accompagnés d'un texte, pas seulement d'une couleur.")
for i, (c, n, h) in enumerate([(BLEU, 'Bleu', '#2459E0'), (NUIT, 'Bleu nuit', '#0E1B33'), (FOND, 'Fond clair', '#F4F6FA'), (CORAIL, 'Corail', '#F2603D')]):
    xx = 0.6 + i * 1.75
    forme(s, MSO_SHAPE.ROUNDED_RECTANGLE, xx, 1.75, 1.6, 1.3, c, BORD, 0.14)
    texte(s, [[(n, 14, True, NUIT)], [(h, 13, False, GRIS)]], xx, 3.12, 1.6, 0.6, align=PP_ALIGN.CENTER)
texte(s, 'Plus Jakarta Sans · Noto Sans Arabic', 0.6, 3.95, 6.9, 0.4, 16, False, GRIS)
points(s, [('Mots simples, tutoiement', None), ('Téléphone : barre d\'onglets, zones de 44 px', None), ('Badge de prix = couleur + texte', None)],
       0.6, 4.55, 6.9, pas=0.82, taille=18)
image(s, C('02-accueil-fr-bureau.png'), 7.85, 1.7, 3.2, 3.2 * 0.78, (0, 0, 1280))
image(s, C('02-accueil-fr-telephone.png'), 11.2, 1.7, 1.55, 2.6, (0, 0, 390))
image(s, C('06-favoris-fr-telephone.png'), 7.85, 4.55, 1.55, 2.2, (0, 0, 390))
image(s, C('08-tableau-de-bord-fr-bureau.png'), 9.6, 4.55, 3.15, 2.2, (0, 0, 1280))

# ---------- 19. Démo recherche et carte ----------
s = nouvelle(19, 'Démo : recherche et carte',
             "Voici la recherche, avec des filtres, un tri et un score de compatibilité sur chaque carte. Sur la droite, la carte Leaflet avec OpenStreetMap : "
             "un repère par quartier avec son loyer, et le lieu de la personne en bleu. Les annonces affichées sont des données de démonstration, avec des photos libres de droits.")
image(s, C('03-recherche-fr-bureau.png'), 0.6, 1.65, 6.0, 4.4, (0, 0, 1280))
image(s, C('04-carte-fr-bureau.png'), 6.85, 1.65, 5.9, 4.4, (0, 0, 1280))
texte(s, 'Recherche : filtres, tri, score', 0.6, 6.25, 6.0, 0.4, 17, True, NUIT, PP_ALIGN.CENTER)
texte(s, 'Carte : un repère par quartier', 6.85, 6.25, 5.9, 0.4, 17, True, NUIT, PP_ALIGN.CENTER)

# ---------- 20. Démo fiche ----------
s = nouvelle(20, 'Démo : la fiche, « Le prix, en clair »',
             "Sur la fiche d'une annonce, le bloc « Le prix, en clair » compare le prix de l'annonce au prix estimé par l'IA, avec la fourchette et une jauge. "
             "Ici, le loyer est très bas : l'application ne dit pas que c'est une arnaque, elle invite à vérifier les caractéristiques. "
             "À côté, on voit le coût réel par mois et les raisons du score.")
image(s, C('05-fiche-fr-bureau.png'), 0.6, 2.0, 6.8, 4.2, (40, 870, 770))
points(s, [('Prix de l\'annonce et prix estimé', 'avec l\'écart en pourcentage'),
           ('Fourchette et jauge', 'on voit où se situe le loyer'),
           ('Un avis prudent', '« à vérifier », jamais une accusation')], 7.8, 1.8, 4.95, pas=1.55, taille=19)

# ---------- 21. Démo publication ----------
s = nouvelle(21, 'Démo : publier une annonce en 4 étapes',
             "Publier une annonce se fait en quatre étapes : où se trouve le logement, ses caractéristiques, le loyer, puis les photos. "
             "Les photos sont réduites dans le navigateur à 1 600 pixels avant l'envoi. À l'enregistrement, l'API calcule une seule fois l'estimation du prix, "
             "et l'annonceur voit tout de suite le repère de prix.")
for i, t in enumerate(['Où ?', 'Le logement', 'Le loyer', 'Les photos']):
    b = forme(s, MSO_SHAPE.PENTAGON, 0.6 + i * 1.78, 1.75, 1.75, 0.85, BLEU if i < 3 else CORAIL, None)
    dans_forme(b, f'{i + 1}. {t}', 14)
points(s, [('4 étapes guidées', 'une question par écran'),
           ('Photos réduites à 1 600 px', 'dans le navigateur, avant l\'envoi'),
           ('Estimation calculée une fois', 'à l\'enregistrement, puis stockée')], 0.6, 3.0, 6.9, pas=1.25, taille=19)
image(s, C('10-publication-fr-bureau.png'), 7.95, 1.75, 4.8, 4.5, (290, 85, 700))

# ---------- 22. Trois langues ----------
s = nouvelle(22, 'Trois langues, dont l\'arabe de droite à gauche',
             "L'interface existe en français, en anglais et en arabe. En arabe, toute la mise en page est inversée de droite à gauche : le menu, les cartes, les tableaux. "
             "Les chiffres restent occidentaux et les noms de lieux en lettres latines. L'API ne renvoie que des codes : tous les textes sont traduits dans l'interface, "
             "et un test vérifie que les trois fichiers de traduction ont les mêmes clés.")
image(s, C('03-recherche-fr-bureau.png'), 0.6, 1.65, 6.0, 4.35, (0, 0, 1280))
image(s, C('03-recherche-ar-bureau.png'), 6.85, 1.65, 5.9, 4.35, (0, 0, 1280))
for i, (t, c) in enumerate([('Français', BLEU), ('English', BLEU), ('العربية (RTL)', CORAIL)]):
    b = forme(s, MSO_SHAPE.ROUNDED_RECTANGLE, 3.6 + i * 2.15, 6.2, 2.0, 0.5, c, None, 0.25)
    dans_forme(b, t, 16)

# ---------- 23. Tests et déploiement ----------
s = nouvelle(23, 'Tests et déploiement',
             "Le projet compte 741 tests automatisés : 217 pour l'API, 155 pour l'interface et 369 pour le service d'intelligence artificielle. "
             "Le site est en ligne sur Vercel, l'API et l'IA sur Render, et la base sur Supabase. "
             "Je me suis aussi connecté avec Google, et j'ai fait un essai complet sur un iPhone en français et en arabe, sans aucun débordement.")
chiffre(s, '217', 'tests API (Vitest)', 0.6, 1.75, 2.5, BLEU, 48)
chiffre(s, '155', 'tests interface', 3.3, 1.75, 2.5, BLEU, 48)
chiffre(s, '369', 'tests IA (pytest)', 6.0, 1.75, 2.5, CORAIL, 48)
points(s, [('En ligne', 'Vercel + Render + Supabase'),
           ('Connexion avec Google', 'OAuth 2.0 géré par Supabase'),
           ('Essai sur iPhone', 'en français et en arabe, sans débordement')], 0.6, 3.85, 7.9, pas=1.0, taille=19)
image(s, C('01-connexion-google-fr-bureau.png'), 8.7, 2.0, 4.05, None, (0, 0, 1280))

# ---------- 24. Limites et perspectives ----------
s = nouvelle(24, 'Limites et perspectives',
             "Il y a des limites que j'assume. Les annonces de démonstration sont alignées sur le modèle, et les données ne couvrent bien que dix gouvernorats. "
             "J'ai aussi simplifié la recommandation, la détection de prix atypiques et le coût global, en expliquant pourquoi dans le rapport. "
             "Pour aller plus loin : plus de données, des temps de trajet réels, des alertes de baisse de prix et la connexion Google ouverte à tous.")
for xx, t, items, c in [(0.6, 'Limites', ['Données de démonstration, prix demandés', 'Estimation pour 10 gouvernorats sur 24', 'Score et prix atypiques simplifiés'], CORAIL),
                        (6.85, 'Perspectives', ['Plus de données, réentraînement', 'Temps de trajet réel, alertes de prix', 'Connexion Google ouverte à tous'], BLEU)]:
    carte(s, xx, 1.8, 5.9, 4.7)
    b = forme(s, MSO_SHAPE.ROUNDED_RECTANGLE, xx, 1.8, 5.9, 0.9, c, None, 0.14)
    dans_forme(b, t, 24)
    for j, it in enumerate(items):
        forme(s, MSO_SHAPE.OVAL, xx + 0.4, 3.3 + j * 1.05 + 0.2, 0.22, 0.22, c)
        texte(s, it, xx + 0.85, 3.05 + j * 1.05, 4.8, 0.8, 19, False, NUIT, ancre=MSO_ANCHOR.MIDDLE)

# ---------- 25. Conclusion ----------
s = nouvelle(25, None,
             "En conclusion, j'ai conçu et réalisé SmartRent de bout en bout : une plateforme en ligne, testée et documentée. "
             "Elle aide à savoir si un loyer est juste et si un logement convient, avec une intelligence artificielle prudente et expliquée. "
             "Elle fonctionne en trois langues, dont l'arabe de droite à gauche. Je vous remercie de votre attention, et je suis prêt à répondre à vos questions.", True)
texte(s, 'Merci', 0.8, 0.9, 8, 1.3, 66, True, BLANC)
forme(s, MSO_SHAPE.RECTANGLE, 0.8, 2.3, 1.2, 0.09, CORAIL)
texte(s, 'Place aux questions', 0.8, 2.6, 8, 0.7, 30, False, 'DCE4F5')
for i, t in enumerate(['Une plateforme complète, en ligne', 'Une IA prudente et expliquée', 'Trois langues, dont l\'arabe de droite à gauche']):
    b = forme(s, MSO_SHAPE.ROUNDED_RECTANGLE, 0.8, 3.7 + i * 0.85, 7.0, 0.7, '1B2D52', None, 0.14)
    dans_forme(b, t, 18, True, BLANC, PP_ALIGN.LEFT)
    b.text_frame.margin_left = Inches(0.3)
texte(s, 'https://smartrent-6lhe.vercel.app', 0.8, 6.5, 7, 0.4, 16, False, 'AEB9CF')
image(s, C('05-fiche-fr-telephone.png'), 9.0, 1.0, 3.4, 5.6, (0, 0, 390), bord=False)

prs.core_properties.title = 'SmartRent : soutenance'
prs.core_properties.author = 'Oussama Chaabani'
prs.save(DOSSIER / 'SOUTENANCE.pptx')
print('rapport/SOUTENANCE.pptx créé :', len(prs.slides), 'diapositives')

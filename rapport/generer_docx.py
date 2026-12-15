"""Génère rapport/RAPPORT.docx depuis rapport/RAPPORT.md (page de garde, table des matières, images intégrées).

Prérequis : pip install python-docx pillow
Usage (depuis la racine du dépôt) : python rapport/generer_docx.py
Attention : le document est entièrement recréé. Pour garder les champs de la page de garde d'une fois à l'autre,
les remplir dans COUVERTURE ci-dessous.
"""
import io
import re
from pathlib import Path

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_COLOR_INDEX
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor
from PIL import Image

DOSSIER = Path(__file__).parent
# Champs de la page de garde ; un champ vide laisse des pointillés
COUVERTURE = {
    'Université': 'Université de Monastir',
    'Établissement': 'Institut Supérieur d\'Informatique et de Mathématiques de Monastir (ISIMM)',
    'Intitulé du cours': 'Projet universitaire',
    'Encadrant': 'M. Nizar Omhani',
    'Année universitaire': '2026-2027',
    'Réalisé par': 'Oussama Chaabani',
}
BLEU_NUIT = RGBColor(0x0E, 0x1B, 0x33)
BLEU = RGBColor(0x24, 0x59, 0xE0)
# Captures : largeur affichée et hauteur maximale (en proportion de la largeur) ; au-delà, on garde le haut
BUREAU = (Cm(8.2), 1.0)
TELEPHONE = (Cm(4.6), 2.16)


def element(nom, **attributs):
    e = OxmlElement(nom)
    for cle, valeur in attributs.items():
        e.set(qn('w:' + cle), str(valeur))
    return e


def champ(paragraphe, instruction, texte=''):
    """Champ Word (table des matières, numéro de page), mis à jour par Word."""
    for partie in (element('w:fldChar', fldCharType='begin', dirty='true'), 'instr',
                   element('w:fldChar', fldCharType='separate'), 'texte', element('w:fldChar', fldCharType='end')):
        run = paragraphe.add_run()
        if partie == 'instr':
            instr = OxmlElement('w:instrText')
            instr.set(qn('xml:space'), 'preserve')
            instr.text = instruction
            run._r.append(instr)
        elif partie == 'texte':
            run.text = texte
        else:
            run._r.append(partie)


def en_ligne(paragraphe, texte, gras=False, taille=None):
    """Gras, code et passages [À COMPLÉTER] surlignés."""
    for morceau in re.split(r'(\*\*.+?\*\*|`[^`]+`|\[À COMPLÉTER[^\]]*\])', texte):
        if not morceau:
            continue
        if morceau.startswith('**'):
            en_ligne(paragraphe, morceau[2:-2], True, taille)
            continue
        run = paragraphe.add_run(morceau.strip('`') if morceau.startswith('`') else morceau)
        run.bold = gras
        if taille:
            run.font.size = Pt(taille)
        if morceau.startswith('`'):
            run.font.name = 'Consolas'
            run.font.size = Pt(taille or 9.5)
        if morceau.startswith('[À'):
            run.font.highlight_color = WD_COLOR_INDEX.YELLOW


def fond(cellule, couleur):
    cellule._tc.get_or_add_tcPr().append(element('w:shd', val='clear', color='auto', fill=couleur))


def ligne_insecable(ligne, entete=False):
    pr = ligne._tr.get_or_add_trPr()
    pr.append(element('w:cantSplit'))
    if entete:
        pr.append(element('w:tblHeader'))


def tableau(doc, lignes):
    t = doc.add_table(rows=len(lignes), cols=len(lignes[0]))
    t.style = 'Table Grid'
    for i, cellules in enumerate(lignes):
        ligne_insecable(t.rows[i], i == 0)
        for j, texte in enumerate(cellules):
            cellule = t.cell(i, j)
            p = cellule.paragraphs[0]
            p.paragraph_format.space_after = 0
            p.paragraph_format.keep_with_next = i < len(lignes) - 1
            en_ligne(p, texte, i == 0, 9.5)
            if i == 0:
                fond(cellule, 'E8EEFD')
    doc.add_paragraph().paragraph_format.space_after = 0


def image_recadree(chemin, proportion, largeur_px):
    with Image.open(DOSSIER / chemin) as source:
        image = source.convert('RGB')
    image = image.crop((0, 0, image.width, min(image.height, round(image.width * proportion))))
    if image.width > largeur_px:
        image = image.resize((largeur_px, round(image.height * largeur_px / image.width)), Image.LANCZOS)
    flux = io.BytesIO()
    image.save(flux, 'JPEG', quality=85)
    flux.seek(0)
    return flux


def captures(doc, images):
    """Quatre captures (ordinateur fr, ar ; téléphone fr, ar) en deux rangées de deux."""
    t = doc.add_table(rows=4, cols=2)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    titres = ['Ordinateur, français', 'Ordinateur, arabe', 'Téléphone, français', 'Téléphone, arabe']
    for k, (alt, chemin) in enumerate(images):
        rangee, colonne = (k // 2) * 2, k % 2
        for r, contenu in ((rangee, titres[k]), (rangee + 1, None)):
            ligne_insecable(t.rows[r])
            p = t.cell(r, colonne).paragraphs[0]
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p.paragraph_format.space_after = Pt(2)
            p.paragraph_format.keep_with_next = r < 3
            if contenu:
                en_ligne(p, contenu, taille=9)
                continue
            largeur, proportion = BUREAU if k < 2 else TELEPHONE
            forme = p.add_run().add_picture(image_recadree(chemin, proportion, 1100 if k < 2 else 390), width=largeur)
            forme._inline.docPr.set('descr', alt)


def mise_en_forme(doc):
    section = doc.sections[0]
    section.page_width, section.page_height = Cm(21), Cm(29.7)
    section.left_margin = section.right_margin = Cm(2)
    section.top_margin = section.bottom_margin = Cm(2)
    normal = doc.styles['Normal']
    normal.font.name = 'Calibri'
    normal.font.size = Pt(11)
    normal.paragraph_format.space_after = Pt(6)
    for nom, taille, couleur in (('Heading 1', 16, BLEU_NUIT), ('Heading 2', 13, BLEU), ('Heading 3', 11.5, BLEU_NUIT)):
        style = doc.styles[nom]
        style.font.name = 'Calibri'
        style.element.rPr.rFonts.set(qn('w:asciiTheme'), 'minorHAnsi')
        style.element.rPr.rFonts.set(qn('w:hAnsiTheme'), 'minorHAnsi')
        style.font.size = Pt(taille)
        style.font.color.rgb = couleur
    legende = doc.styles['Caption']
    legende.font.size = Pt(10)
    legende.font.color.rgb = BLEU_NUIT
    legende.font.bold = False
    section.different_first_page_header_footer = True
    pied = section.footer.paragraphs[0]
    pied.alignment = WD_ALIGN_PARAGRAPH.CENTER
    champ(pied, 'PAGE', '1')


def page_de_garde(doc, titre, sous_titre):
    def centre(texte, taille, gras=False, couleur=BLEU_NUIT, avant=0, apres=6):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before, p.paragraph_format.space_after = Pt(avant), Pt(apres)
        run = p.add_run(texte)
        run.font.size, run.bold, run.font.color.rgb = Pt(taille), gras, couleur
        return p

    def a_remplir(nom, avant=0):
        p = centre(f'{nom} : ', 13, avant=avant, apres=14)
        valeur = p.add_run(COUVERTURE[nom] or '………………………………………………')
        valeur.font.size = Pt(13)

    a_remplir('Université')
    a_remplir('Établissement')
    a_remplir('Intitulé du cours')
    centre(titre.split(' — ')[0], 40, True, BLEU, avant=110)
    centre('Rapport de projet', 18, avant=4)
    centre(sous_titre, 12, avant=10)
    a_remplir('Réalisé par', avant=130)
    a_remplir('Encadrant')
    a_remplir('Année universitaire', avant=40)
    doc.add_paragraph().add_run().add_break(WD_BREAK.PAGE)


def convertir():
    lignes = (DOSSIER / 'RAPPORT.md').read_text(encoding='utf-8').split('\n')
    doc = Document()
    mise_en_forme(doc)
    titre = lignes[0].lstrip('# ').strip()
    i = 1
    while not lignes[i].strip():
        i += 1
    page_de_garde(doc, titre, lignes[i].strip())
    while not lignes[i].startswith('## '):
        i += 1

    p = doc.add_paragraph()
    run = p.add_run('Table des matières')
    run.font.size, run.bold, run.font.color.rgb = Pt(16), True, BLEU_NUIT
    champ(doc.add_paragraph(), 'TOC \\o "1-2" \\h \\z \\u', 'Clic droit puis « Mettre à jour les champs ».')
    doc.add_paragraph().add_run().add_break(WD_BREAK.PAGE)

    debut_liste = re.compile(r'^(- |\d+\. )')
    while i < len(lignes):
        ligne = lignes[i]
        if not ligne.strip():
            i += 1
        elif ligne.startswith('#'):
            niveau = len(ligne) - len(ligne.lstrip('#'))
            doc.add_heading(ligne.lstrip('# '), level=niveau - 1)
            i += 1
        elif ligne.startswith('```'):
            bloc = []
            i += 1
            while not lignes[i].startswith('```'):
                bloc.append(lignes[i])
                i += 1
            i += 1
            p = doc.add_paragraph()
            run = p.add_run('\n'.join(bloc))
            run.font.name, run.font.size = 'Consolas', Pt(8.5)
        elif ligne.startswith('|'):
            rangees = []
            while i < len(lignes) and lignes[i].startswith('|'):
                if not re.match(r'^\|[-| :]+\|$', lignes[i]):
                    rangees.append([c.strip() for c in lignes[i].strip().strip('|').split('|')])
                i += 1
            images = [m for r in rangees[1:] for c in r for m in re.findall(r'!\[([^\]]*)\]\(([^)]+)\)', c)]
            if images:
                captures(doc, images)
            else:
                tableau(doc, rangees)
        elif debut_liste.match(ligne):
            style = 'List Bullet' if ligne.startswith('- ') else 'List Number'
            texte = debut_liste.sub('', ligne)
            i += 1
            while i < len(lignes) and lignes[i].startswith('  '):
                texte += ' ' + lignes[i].strip()
                i += 1
            en_ligne(doc.add_paragraph(style=style), texte)
        else:
            bloc = []
            while i < len(lignes) and lignes[i].strip() and not re.match(r'^(#|\||```|- |\d+\. |>)', lignes[i]):
                bloc.append(lignes[i].strip())
                i += 1
                if bloc[0].startswith(('**Figure', '**Tableau')):
                    break
            texte = ' '.join(bloc)
            # Dans Word, les captures longues sont recadrées
            texte = re.sub(r"La barre d'onglets du téléphone, fixe,.*?effet de la capture\.",
                           'Elles sont recadrées ici sur le haut de la page.', texte)
            texte = texte.replace('Fichiers dans `rapport/captures/`.', 'Captures complètes dans `rapport/captures/`.')
            if texte.startswith(('**Figure', '**Tableau')):
                p = doc.add_paragraph(style='Caption')
                p.paragraph_format.keep_with_next = True
                # Une figure de captures commence sur une nouvelle page
                if i < len(lignes) - 1 and '![' in '\n'.join(lignes[i:i + 5]):
                    p.paragraph_format.page_break_before = True
                en_ligne(p, texte)
            else:
                en_ligne(doc.add_paragraph(), texte)

    proprietes = doc.core_properties
    proprietes.title, proprietes.author = titre, COUVERTURE['Réalisé par']
    proprietes.last_modified_by, proprietes.comments = '', ''
    doc.save(DOSSIER / 'RAPPORT.docx')
    print('rapport/RAPPORT.docx créé')


if __name__ == '__main__':
    convertir()

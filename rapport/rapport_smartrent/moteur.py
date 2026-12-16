"""Mise en page du rapport : style du rapport précédent (Times, chapitres à barres noires, tableaux mauves).

Le contenu (dossier contenu/) n'appelle que les méthodes de la classe Rapport. La numérotation des figures,
des tableaux et des références est calculée ici : le texte les cite avec {fig:cle}, {tab:cle} et {ref:cle}.
La table des matières et les listes sont des champs Word (TC / TOC), mis à jour par exporter.ps1.
"""
import io
import re
from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_LINE_SPACING, WD_TAB_ALIGNMENT, WD_TAB_LEADER
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Emu, Pt, RGBColor
from PIL import Image

ICI = Path(__file__).parent
IMAGES = ICI / 'images'
POLICE = 'Times New Roman'
MAUVE = 'CCCCFF'
NOIR = RGBColor(0, 0, 0)
LARGEUR_TEXTE = 15.8  # cm : A4 moins deux marges de 2,6 cm
ROUGE, VERT, ORANGE, BLEU, GRIS = (RGBColor(*c) for c in
                                   ((0xD0, 0, 0), (0, 0x8A, 0x2E), (0xE0, 0x7B, 0), (0, 0x33, 0xCC), (0x70,) * 3))
MARQUES = {
    '{oui}': ('✓', VERT, 'Segoe UI Symbol'), '{non}': ('✗', ROUGE, 'Segoe UI Symbol'),
    '{partiel}': ('~', ORANGE, POLICE), '{must}': ('Must', ROUGE, POLICE), '{should}': ('Should', ORANGE, POLICE),
    '{could}': ('Could', BLEU, POLICE), '{wont}': ("Won't", GRIS, POLICE),
}
JETON = re.compile(r'(\*\*.+?\*\*|__.+?__|\{oui\}|\{non\}|\{partiel\}|\{must\}|\{should\}|\{could\}|\{wont\})')


def el(nom, **attrs):
    e = OxmlElement(nom)
    for cle, valeur in attrs.items():
        e.set(qn('w:' + cle), str(valeur))
    return e


def bordure(paragraphe, **cotes):
    """cotes : top/bottom = (style, taille en 1/8 pt, espace en pt)."""
    pPr = paragraphe._p.get_or_add_pPr()
    bdr = el('w:pBdr')
    for cote in ('top', 'left', 'bottom', 'right'):
        if cote in cotes:
            style, taille, espace = cotes[cote]
            bdr.append(el('w:' + cote, val=style, sz=taille, space=espace, color='000000'))
    pPr.insert_element_before(bdr, 'w:shd', 'w:tabs', 'w:suppressAutoHyphens', 'w:spacing', 'w:ind', 'w:jc',
                              'w:rPr', 'w:sectPr', 'w:pPrChange')


def champ(paragraphe, instruction, resultat=None, taille=None):
    """Champ Word complexe ; resultat=None pour un champ sans partie affichée (TC)."""
    def run():
        r = paragraphe.add_run()
        if taille:
            r.font.size = Pt(taille)
        return r
    run()._r.append(el('w:fldChar', fldCharType='begin'))
    texte = el('w:instrText')
    texte.set(qn('xml:space'), 'preserve')
    texte.text = f' {instruction} '
    run()._r.append(texte)
    if resultat is not None:
        run()._r.append(el('w:fldChar', fldCharType='separate'))
        run().text = resultat
    run()._r.append(el('w:fldChar', fldCharType='end'))


class Rapport:
    def __init__(self, references):
        self.blocs = []                # (nom de méthode, args, kwargs)
        self.references = references   # cle -> texte de la référence
        self.citees = []
        self.numeros = {}
        self.chapitre_courant = 0
        self._compte = {'fig': 0, 'tab': 0}

    # ------------------------------------------------------------------ enregistrement du contenu
    def _ajouter(self, nom, *args, **kwargs):
        self.blocs.append((nom, args, kwargs))

    def _numeroter(self, genre, cle):
        self._compte[genre] += 1
        cle = f'{genre}:{cle}'
        assert cle not in self.numeros, f'clé en double : {cle}'
        self.numeros[cle] = f'{self.chapitre_courant}.{self._compte[genre]}'

    def chapitre(self, numero, titre):
        self.chapitre_courant, self._compte = numero, {'fig': 0, 'tab': 0}
        self._ajouter('_chapitre', numero, titre)

    def tableau(self, cle, legende, entete, lignes, **kw):
        self._numeroter('tab', cle)
        self._ajouter('_tableau', cle, legende, entete, lignes, **kw)

    def figure(self, cle, chemin, legende, **kw):
        self._numeroter('fig', cle)
        self._ajouter('_figures', [(cle, chemin, legende)], **kw)

    def figures(self, liste, **kw):
        """Plusieurs figures côte à côte : [(cle, chemin, legende), ...]."""
        for cle, _, _ in liste:
            self._numeroter('fig', cle)
        self._ajouter('_figures', liste, **kw)

    def __getattr__(self, nom):
        if nom.startswith('_') or not hasattr(type(self), '_' + nom):
            raise AttributeError(nom)
        return lambda *a, **k: self._ajouter('_' + nom, *a, **k)

    # ------------------------------------------------------------------ texte
    def _resoudre(self, texte):
        def remplacer(m):
            genre, cle = m.group(1), m.group(2)
            if genre == 'ref':
                numeros = []
                for c in cle.split(','):
                    assert c in self.references, f'référence inconnue : {c}'
                    if c not in self.citees:
                        self.citees.append(c)
                    numeros.append(str(self.citees.index(c) + 1))
                return '[' + ', '.join(numeros) + ']'
            return self.numeros[f'{genre}:{cle}']
        return re.sub(r'\{(fig|tab|ref):([\w,-]+)\}', remplacer, texte)

    def _runs(self, paragraphe, texte, taille=None, gras=False, italique=False, couleur=None):
        for morceau in JETON.split(self._resoudre(texte)):
            if not morceau:
                continue
            g, i, c, police = gras, italique, couleur, None
            if morceau in MARQUES:
                morceau, c, police = MARQUES[morceau]
            elif morceau.startswith('**'):
                morceau, g = morceau[2:-2], True
            elif morceau.startswith('__'):
                morceau, i = morceau[2:-2], True
            r = paragraphe.add_run(morceau)
            if g:
                r.bold = True
            if i:
                r.italic = True
            if taille:
                r.font.size = Pt(taille)
            if c is not None:
                r.font.color.rgb = c
            if police and police != POLICE:
                r.font.name = police
                r._r.rPr.rFonts.set(qn('w:hAnsi'), police)
        return paragraphe

    def _par(self, texte='', style=None, align=None, avant=None, apres=None, retrait=None, interligne=None,
             taille=None, gras=False, italique=False, avec_suivant=False, conteneur=None):
        p = (conteneur or self.doc).add_paragraph(style=style)
        f = p.paragraph_format
        if align is not None:
            p.alignment = {'g': WD_ALIGN_PARAGRAPH.LEFT, 'c': WD_ALIGN_PARAGRAPH.CENTER,
                           'd': WD_ALIGN_PARAGRAPH.RIGHT, 'j': WD_ALIGN_PARAGRAPH.JUSTIFY}[align]
        if avant is not None:
            f.space_before = Pt(avant)
        if apres is not None:
            f.space_after = Pt(apres)
        if retrait is not None:
            f.first_line_indent = Cm(retrait)
        if interligne is not None:
            f.line_spacing = interligne
        if avec_suivant:
            f.keep_with_next = True
        if texte:
            self._runs(p, texte, taille=taille, gras=gras, italique=italique)
        return p

    # ------------------------------------------------------------------ blocs de contenu
    def _p(self, texte, **kw):
        self._par(texte, **kw)

    def _puces(self, elements, niveau=0):
        for texte in elements:
            p = self._par(apres=2)
            f = p.paragraph_format
            f.left_indent = Cm(1.25 + 0.7 * niveau)
            f.first_line_indent = Cm(-0.6)
            f.tab_stops.add_tab_stop(f.left_indent)
            self._runs(p, ('—\t' if niveau == 0 else '•\t') + texte)

    def _tc(self, paragraphe, texte, drapeau, niveau):
        texte = re.sub(r'([«»“”"])', r'\\\1', texte)
        champ(paragraphe, f'TC "{texte}" \\f {drapeau} \\l {niveau}')

    def _intertitre(self, texte, taille=17, avant=18, apres=10, style='Titre libre'):
        return self._par(texte, style=style, taille=taille, avant=avant, apres=apres)

    def _introduction(self, texte=None):
        self._par('Introduction', style='Heading 1', avant=6)
        if texte:
            self._par(texte)

    def _conclusion(self, texte=None):
        self._par('Conclusion', style='Heading 1')
        if texte:
            self._par(texte)

    def _titre(self, numero, texte):
        """Titre numéroté : le niveau vient du numéro (1.2 -> section, 1.2.1 -> sous-section)."""
        niveau = numero.count('.')
        p = self._par(style=f'Heading {niveau}')
        self._runs(p, f'{numero}\t{texte}')
        self._tc(p, f'{numero}\t{texte}', 'C', niveau + 1)

    def _soustitre(self, texte):
        self._par(texte, style='Heading 3', retrait=0)

    def _image(self, run, chemin, largeur, hauteur_max):
        with Image.open(chemin) as im:
            ratio = im.height / im.width
            donnees = chemin
            if im.width > 2200:
                donnees = io.BytesIO()
                im.resize((2200, int(2200 * ratio))).save(donnees, 'PNG')
                donnees.seek(0)
        largeur = min(largeur, hauteur_max / ratio)
        run.add_picture(donnees if isinstance(donnees, io.BytesIO) else str(chemin), width=Cm(largeur))

    def _legende_figure(self, p, cle, legende):
        numero = self.numeros[f'fig:{cle}']
        r = p.add_run(f'Figure {numero} :')
        r.bold, r.font.small_caps = True, True
        self._runs(p, ' ' + legende)
        self._tc(p, f'{numero}\t{self._resoudre(legende)}', 'F', 4)

    def _figures(self, liste, largeur=None, hauteur=19.5, cadre=False, colonnes=None):
        if len(liste) == 1:
            cle, chemin, legende = liste[0]
            p = self._par(align='c', retrait=0, avant=8, apres=4, interligne=1.0, avec_suivant=True)
            self._image(p.add_run(), ICI / chemin, largeur or LARGEUR_TEXTE, hauteur)
            if cadre:
                self._cadrer(p)
            self._legende_figure(self._par(align='c', retrait=0, apres=12), cle, legende)
            return
        colonnes = colonnes or len(liste)
        t = self.doc.add_table(rows=0, cols=colonnes)
        t.alignment = WD_TABLE_ALIGNMENT.CENTER
        for debut in range(0, len(liste), colonnes):
            ligne = t.add_row()
            ligne._tr.get_or_add_trPr().append(el('w:cantSplit'))
            for cellule, (cle, chemin, legende) in zip(ligne.cells, liste[debut:debut + colonnes]):
                cellule.vertical_alignment = 1
                p = cellule.paragraphs[0]
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                p.paragraph_format.first_line_indent = 0
                p.paragraph_format.line_spacing = 1.0
                p.paragraph_format.keep_with_next = True
                self._image(p.add_run(), ICI / chemin, largeur or LARGEUR_TEXTE / colonnes - 0.5, hauteur)
                if cadre:
                    self._cadrer(p)
                q = cellule.add_paragraph()
                q.alignment = WD_ALIGN_PARAGRAPH.CENTER
                q.paragraph_format.first_line_indent = 0
                q.paragraph_format.space_after = Pt(8)
                q.paragraph_format.line_spacing = 1.0
                self._legende_figure(q, cle, legende)

    def _cadrer(self, paragraphe):
        """Filet gris autour des images (captures à fond clair)."""
        for pic in paragraphe._p.iter(qn('pic:spPr')):
            ligne = OxmlElement('a:ln')
            ligne.set('w', '6350')
            fond = OxmlElement('a:solidFill')
            couleur = OxmlElement('a:srgbClr')
            couleur.set('val', 'BBBBBB')
            fond.append(couleur)
            ligne.append(fond)
            pic.append(ligne)

    def _cellule(self, cellule, texte, align, taille, gras=False, fond=None):
        cellule.vertical_alignment = 1
        morceaux = texte.split('\n')
        p = cellule.paragraphs[0]
        for n, morceau in enumerate(morceaux):
            if n:
                p = cellule.add_paragraph()
            p.alignment = {'g': WD_ALIGN_PARAGRAPH.LEFT, 'c': WD_ALIGN_PARAGRAPH.CENTER,
                           'j': WD_ALIGN_PARAGRAPH.JUSTIFY}[align]
            f = p.paragraph_format
            f.first_line_indent = 0
            f.line_spacing = 1.05
            f.space_before = f.space_after = Pt(2)
            self._runs(p, morceau, taille=taille, gras=gras)
        if fond:
            cellule._tc.get_or_add_tcPr().append(el('w:shd', val='clear', color='auto', fill=fond))

    def _tableau(self, cle, legende, entete, lignes, largeurs, aligne=None, taille=11, premiere_grasse=False,
                 fusion=()):
        """fusion : colonnes dont les cellules vides prolongent la cellule du dessus."""
        numero = self.numeros[f'tab:{cle}']
        p = self._par(align='c', retrait=0, avant=10, apres=6, avec_suivant=True)
        r = p.add_run(f'Tableau {numero} :')
        r.bold, r.font.small_caps = True, True
        self._runs(p, ' ' + legende)
        self._tc(p, f'{numero}\t{self._resoudre(legende)}', 'T', 5)
        aligne = aligne or 'g' * len(entete)
        t = self.doc.add_table(rows=1, cols=len(entete))
        t.style = 'Table Grid'
        t.alignment = WD_TABLE_ALIGNMENT.CENTER
        t.autofit = False
        for col, largeur in zip(t._tbl.tblGrid.findall(qn('w:gridCol')), largeurs):
            col.set(qn('w:w'), str(int(largeur * 567)))
        for n, ligne in enumerate([entete] + lignes):
            rangee = t.rows[0] if n == 0 else t.add_row()
            trPr = rangee._tr.get_or_add_trPr()
            trPr.append(el('w:cantSplit'))
            if n == 0:
                trPr.append(el('w:tblHeader'))
            for i, (cellule, texte) in enumerate(zip(rangee.cells, ligne)):
                cellule.width = Cm(largeurs[i])
                if n == 0:
                    self._cellule(cellule, texte, 'c', taille, gras=True, fond=MAUVE)
                else:
                    self._cellule(cellule, texte, aligne[i], taille, gras=premiere_grasse and i == 0)
                if (n <= 2 or len(lignes) <= 8) and n < len(lignes):  # petit tableau d'un seul tenant, sinon en-tête lié
                    cellule.paragraphs[0].paragraph_format.keep_with_next = True
        for col in fusion:
            debut = 1
            for n in range(2, len(lignes) + 2):
                if n <= len(lignes) and not lignes[n - 1][col]:
                    continue
                if n - 1 > debut:
                    haut = t.cell(debut, col)
                    texte = haut.text
                    fusionnee = haut.merge(t.cell(n - 1, col))
                    for vide in fusionnee.paragraphs:
                        if not vide.text and texte:
                            vide._p.getparent().remove(vide._p)
                    fusionnee.vertical_alignment = 1
                debut = n
        self._par(retrait=0, apres=4, interligne=1.0)

    def _code(self, texte, taille=9):
        p = self._par(align='g', retrait=0, apres=10, interligne=1.0)
        r = p.add_run(texte)
        r.font.name, r.font.size = 'Consolas', Pt(taille)

    def _saut(self):
        self.doc.add_paragraph().add_run().add_break(WD_BREAK.PAGE)

    # ------------------------------------------------------------------ sections, en-têtes, pieds
    def _section(self, entete=None, numero='arabe', debut=None, premiere_differente=False):
        """Nouvelle section. numero : 'arabe', 'romain' ou None (page sans numéro)."""
        if self._premiere:
            s, self._premiere = self.doc.sections[0], False
        else:
            s = self.doc.add_section(WD_SECTION.NEW_PAGE)
        s.page_width, s.page_height = Cm(21), Cm(29.7)
        s.left_margin = s.right_margin = Cm(2.6)
        s.top_margin, s.bottom_margin = Cm(2.6), Cm(2.7)
        s.header_distance, s.footer_distance = Cm(0.9), Cm(1.4)
        sectPr = s._sectPr
        for ancien in sectPr.findall(qn('w:pgNumType')):
            sectPr.remove(ancien)
        fmt = {'fmt': 'lowerRoman' if numero == 'romain' else 'decimal'}
        if debut is not None:
            fmt['start'] = debut
        sectPr.insert_element_before(el('w:pgNumType', **fmt), 'w:cols', 'w:formProt', 'w:vAlign', 'w:noEndnote',
                                     'w:titlePg', 'w:textDirection', 'w:bidi', 'w:rtlGutter', 'w:docGrid')
        s.different_first_page_header_footer = premiere_differente
        self._entete(s.header, entete)
        self._pied(s.footer, numero)
        if premiere_differente:
            self._entete(s.first_page_header, None)
            self._pied(s.first_page_footer, numero)

    def _entete(self, zone, texte):
        zone.is_linked_to_previous = False
        p = zone.paragraphs[0]
        p.style = self.doc.styles['Header']
        for r in list(p.runs):
            r._r.getparent().remove(r._r)
        if texte:
            p.add_run(texte)
            bordure(p, bottom=('single', 3, 1))

    def _pied(self, zone, numero):
        zone.is_linked_to_previous = False
        p = zone.paragraphs[0]
        p.style = self.doc.styles['Footer']
        for enfant in list(p._p):
            if enfant.tag != qn('w:pPr'):
                p._p.remove(enfant)
        if numero:
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            bordure(p, top=('single', 3, 3))
            champ(p, 'PAGE', '1')

    def _chapitre(self, numero, titre):
        self._fermer_signet()
        self._section(None, numero=None)
        barre = IMAGES / 'barre.png'
        p = self._par(align='c', retrait=0, avant=92, apres=2, interligne=1.0)
        p.add_run().add_picture(str(barre), width=Cm(6.2), height=Cm(0.25))
        r = p.add_run(f'  Chapitre {numero}  ')
        r.bold, r.font.small_caps = True, True
        p.add_run().add_picture(str(barre), width=Cm(6.2), height=Cm(0.25))
        p = self._par(style='Titre chapitre')
        # en français de France, Word peut retirer les accents des petites majuscules : langue fr-CA pour ce titre
        p.add_run(titre)._r.get_or_add_rPr().append(el('w:lang', val='fr-CA'))
        self._tc(p, f'{numero}\t{titre}', 'C', 1)
        bordure(p, top=('single', 3, 8), bottom=('single', 3, 8))
        self._par('Sommaire :', style='Titre libre', taille=17, avant=170, apres=8)
        champ(self._par(retrait=0), f'TOC \\f C \\l 2-2 \\b chap{numero}', 'Sommaire à mettre à jour')
        # le corps du chapitre est une section à part, entourée du signet qui limite le sommaire
        self._section(f'Chapitre {numero}. {titre}', debut=None)
        self._ouvrir_signet(numero)

    def _ouvrir_signet(self, numero):
        self._fermer_signet()
        debut = el('w:bookmarkStart', id=numero, name=f'chap{numero}')
        self.doc.element.body.insert(len(self.doc.element.body) - 1, debut)
        self._signet_ouvert = numero

    def _fermer_signet(self):
        if self._signet_ouvert is not None:
            self.doc.element.body.insert(len(self.doc.element.body) - 1,
                                         el('w:bookmarkEnd', id=self._signet_ouvert))
            self._signet_ouvert = None

    def _partie(self, titre, numero='arabe', debut=None, toc=True, saut=False):
        """Partie sans numéro de chapitre (Introduction générale, Remerciements, listes, Bibliographie)."""
        self._fermer_signet()
        self._section(titre, numero=numero, debut=debut, premiere_differente=True)
        p = self._par(style='Titre partie')
        p.add_run(titre)
        if toc:
            self._tc(p, titre, 'C', 1)

    def _liste(self, drapeau, niveaux):
        champ(self._par(retrait=0, align='g'), f'TOC \\f {drapeau} \\l {niveaux}', 'Liste à mettre à jour')

    def _glossaire(self, entrees):
        for terme, definition in sorted(entrees, key=lambda e: e[0].lower()):
            p = self._par(apres=4, align='g')
            f = p.paragraph_format
            f.left_indent, f.first_line_indent = Cm(4.6), Cm(-4.6)
            f.tab_stops.add_tab_stop(Cm(0.7))
            f.tab_stops.add_tab_stop(Cm(3.8))
            f.tab_stops.add_tab_stop(Cm(4.6))
            self._runs(p, f'—\t**{terme}**\t=\t{definition}', taille=11.5)

    def _bibliographie(self):
        for n, cle in enumerate(self.citees, 1):
            p = self._par(apres=6, align='g')
            f = p.paragraph_format
            f.left_indent, f.first_line_indent = Cm(1.1), Cm(-1.1)
            f.tab_stops.add_tab_stop(Cm(1.1))
            self._runs(p, f'[{n}]\t{self.references[cle]}', taille=11)

    # ------------------------------------------------------------------ pages d'ouverture particulières
    def _garde(self, titre, sous_titre):
        self._section(None, numero=None)
        t = self.doc.add_table(rows=1, cols=3)
        t.alignment = WD_TABLE_ALIGNMENT.CENTER
        t.autofit = False
        largeurs = (2.9, 11.6, 2.9)
        for col, largeur in zip(t._tbl.tblGrid.findall(qn('w:gridCol')), largeurs):
            col.set(qn('w:w'), str(int(largeur * 567)))
        for cellule, largeur in zip(t.rows[0].cells, largeurs):
            cellule.width = Cm(largeur)
            cellule.vertical_alignment = 1
        gauche, centre, droite = t.rows[0].cells
        for cellule, logo, largeur in ((gauche, 'logo_isimm.png', 2.6), (droite, 'logo_um.png', 2.3)):
            p = cellule.paragraphs[0]
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p.paragraph_format.first_line_indent = 0
            p.paragraph_format.line_spacing = 1.0
            p.add_run().add_picture(str(IMAGES / logo), width=Cm(largeur))
        lignes = ['République Tunisienne', 'Ministère de l’Enseignement Supérieur et de la Recherche Scientifique',
                  'Université de Monastir', 'Institut Supérieur d’Informatique et de Mathématiques de Monastir',
                  'Département Informatique']
        p = centre.paragraphs[0]
        for n, ligne in enumerate(lignes):
            if n:
                p = centre.add_paragraph()
                p.add_run('*****').font.size = Pt(8)
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                p.paragraph_format.first_line_indent = 0
                p.paragraph_format.line_spacing = 1.0
                p = centre.add_paragraph()
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p.paragraph_format.first_line_indent = 0
            p.paragraph_format.line_spacing = 1.0
            r = p.add_run(ligne)
            r.bold, r.italic, r.font.size = True, True, Pt(9)

        def centrer(texte, taille, gras=False, italique=False, avant=0, apres=0):
            return self._par(texte, align='c', retrait=0, taille=taille, gras=gras, italique=italique,
                             avant=avant, apres=apres, interligne=1.05)
        p = centrer('Rapport de Projet Universitaire', 26, gras=True, avant=62, apres=20)
        self._vague(p)
        centrer('Mastère Professionnel — 1ʳᵉ année', 14, gras=True, apres=4)
        centrer('Spécialité : **Génie Logiciel**', 14)
        for texte, taille, avant, apres, cote in ((titre, 24, 46, 6, 'top'), (sous_titre, 14, 0, 0, 'bottom')):
            p = centrer(texte, taille, gras=True, avant=avant, apres=apres)
            p.paragraph_format.left_indent = p.paragraph_format.right_indent = Cm(2)
            bordure(p, **{cote: ('double', 18, 10)})
        centrer('Réalisé par :', 14, gras=True, avant=52)
        centrer('Oussama Chaabani', 15, italique=True, apres=18)
        centrer('Encadré par :', 14, gras=True)
        centrer('M. Nizar Omhani', 15, italique=True)
        centrer('———————   __Année Universitaire : 2026 / 2027__   ———————', 12, gras=True, avant=100)

    def _vague(self, paragraphe):
        """Image de fond (courbes grises), placée derrière le texte."""
        run = paragraphe.add_run()
        image = run.add_picture(str(IMAGES / 'vague.png'), width=Cm(21))
        inline = image._inline
        ancre = OxmlElement('wp:anchor')
        for cle, valeur in (('distT', '0'), ('distB', '0'), ('distL', '0'), ('distR', '0'), ('simplePos', '0'),
                            ('relativeHeight', '0'), ('behindDoc', '1'), ('locked', '0'),
                            ('layoutInCell', '1'), ('allowOverlap', '1')):
            ancre.set(cle, valeur)
        simple = OxmlElement('wp:simplePos')
        simple.set('x', '0')
        simple.set('y', '0')
        ancre.append(simple)
        for nom, relatif, decalage in (('wp:positionH', 'page', Cm(0)), ('wp:positionV', 'page', Cm(11.6))):
            position = OxmlElement(nom)
            position.set('relativeFrom', relatif)
            valeur = OxmlElement('wp:posOffset')
            valeur.text = str(int(decalage))
            position.append(valeur)
            ancre.append(position)
        ancre.append(inline.extent)
        ancre.append(OxmlElement('wp:wrapNone'))
        for enfant in list(inline):
            ancre.append(enfant)
        inline.getparent().replace(inline, ancre)

    def _resume(self, titre, texte, etiquette, mots):
        self._par(titre, align='c', retrait=0, taille=18, gras=True, avant=16, apres=14)
        p = self._par(texte, taille=11)
        bordure(p, top=('single', 18, 10), bottom=('single', 18, 10))
        p = self._par(retrait=0, align='g', avant=18, taille=11)
        r = p.add_run(etiquette)
        r.underline, r.bold, r.font.size = True, True, Pt(11)
        self._runs(p, ' : ' + mots, taille=11, gras=True)

    def _image_centree(self, nom, largeur, avant=0, apres=0):
        p = self._par(align='c', retrait=0, avant=avant, apres=apres, interligne=1.0)
        p.add_run().add_picture(str(IMAGES / nom), width=Cm(largeur))

    # ------------------------------------------------------------------ construction
    def _styles(self):
        styles = self.doc.styles

        def regler(style, taille, gras=False, avant=0, apres=0, align=None, retrait=0, interligne=None,
                   suivant=False, petites=False):
            style.font.name, style.font.size, style.font.bold = POLICE, Pt(taille), gras
            style.font.italic, style.font.color.rgb = False, NOIR
            style.font.small_caps = petites
            rFonts = style.element.get_or_add_rPr().get_or_add_rFonts()
            for attribut in list(rFonts.attrib):
                if attribut.endswith('Theme'):
                    del rFonts.attrib[attribut]
            for attribut in ('w:ascii', 'w:hAnsi', 'w:cs', 'w:eastAsia'):
                rFonts.set(qn(attribut), POLICE)
            f = style.paragraph_format
            f.space_before, f.space_after = Pt(avant), Pt(apres)
            f.first_line_indent = Cm(retrait)
            f.keep_with_next = suivant
            if align is not None:
                f.alignment = align
            if interligne is not None:
                f.line_spacing = interligne

        def style(nom):
            if nom not in [s.name for s in styles]:
                # les styles « toc n » sont des styles intégrés de Word : les déclarer comme tels
                styles.add_style(nom, WD_STYLE_TYPE.PARAGRAPH, builtin=nom.startswith('toc')).base_style = styles['Normal']
            return styles[nom]

        g, c, j = WD_ALIGN_PARAGRAPH.LEFT, WD_ALIGN_PARAGRAPH.CENTER, WD_ALIGN_PARAGRAPH.JUSTIFY
        regler(styles['Normal'], 12, align=j, retrait=0.63, interligne=1.3)
        styles['Normal'].element.get_or_add_rPr().append(el('w:lang', val='fr-FR'))
        regler(style('Titre partie'), 21, True, avant=26, apres=30, align=g, suivant=True, interligne=1.0)
        regler(style('Titre chapitre'), 25, True, align=c, interligne=1.0, petites=True)
        regler(style('Titre libre'), 17, True, align=g, suivant=True, interligne=1.0)
        for nom, taille, avant, apres in (('Heading 1', 17, 18, 12), ('Heading 2', 14.5, 14, 10),
                                          ('Heading 3', 12.5, 10, 6)):
            regler(styles[nom], taille, True, avant, apres, align=g, suivant=True, interligne=1.1)
        for nom, position in (('Heading 1', 1.4), ('Heading 2', 1.5)):
            styles[nom].paragraph_format.tab_stops.add_tab_stop(Cm(position))
        styles['Heading 2'].paragraph_format.left_indent = Cm(0.6)
        styles['Heading 2'].paragraph_format.first_line_indent = Cm(0)
        styles['Heading 2'].paragraph_format.tab_stops.add_tab_stop(Cm(2.1))
        for nom in ('Header', 'Footer'):
            regler(styles[nom], 11.5, align=g, interligne=1.0)
        droite = Cm(LARGEUR_TEXTE)
        niveaux = (  # niveau, taille, gras, retrait, position du titre, points de suite, avant
            (1, 12, True, 0, 0.6, False, 12), (2, 11.5, False, 0.6, 1.7, True, 2), (3, 11.5, False, 1.7, 3.1, True, 1),
            (4, 11.5, False, 0.4, 1.6, True, 2), (5, 11.5, False, 0.4, 1.6, True, 2))
        for n, taille, gras, retrait, position, points, avant in niveaux:
            s = style(f'toc {n}')
            s.element.styleId = f'TOC{n}'  # identifiant que Word attend pour ses styles de sommaire
            regler(s, taille, gras, avant=avant, apres=0, align=g, interligne=1.1)
            f = s.paragraph_format
            f.left_indent = Cm(position)
            f.first_line_indent = Cm(retrait - position)
            f.right_indent = Cm(1)
            f.tab_stops.add_tab_stop(Cm(position))
            f.tab_stops.add_tab_stop(droite, WD_TAB_ALIGNMENT.RIGHT,
                                     WD_TAB_LEADER.DOTS if points else WD_TAB_LEADER.SPACES)

    def construire(self, chemin):
        self.doc = Document()
        self._premiere, self._signet_ouvert = True, None
        self._styles()
        barre = IMAGES / 'barre.png'
        if not barre.exists():
            Image.new('RGB', (600, 24), 'black').save(barre)
        for nom, args, kwargs in self.blocs:
            getattr(self, nom)(*args, **kwargs)
        self._fermer_signet()
        self.doc.core_properties.title = 'SmartRent — Rapport de Projet Universitaire'
        self.doc.core_properties.author = 'Oussama Chaabani'
        self.doc.save(chemin)

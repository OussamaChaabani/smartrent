# Exporte rapport/RAPPORT.docx en PDF avec Microsoft Word. Le document n'est pas regenere :
# la page de garde et vos retouches sont conservees. (Fichier sans accents : Windows PowerShell 5.1.)
#
#   powershell -ExecutionPolicy Bypass -File rapport\word_vers_pdf.ps1
#       exporte rapport\RAPPORT.pdf sans modifier le Word
#   ... -Sommaire          met aussi a jour la table des matieres et l'enregistre dans le Word
#                          (a utiliser apres generer_docx.py ; fermez le document dans Word avant)
#   ... -Sortie C:\x.pdf   autre fichier de sortie
param(
    [switch]$Sommaire,
    [string]$Sortie = (Join-Path $PSScriptRoot 'RAPPORT.pdf')
)
$ErrorActionPreference = 'Stop'
$source = Join-Path $PSScriptRoot 'RAPPORT.docx'
$Sortie = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($Sortie)

# Instance de Word separee : les documents deja ouverts ne sont pas touches
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0
try {
    $doc = $word.Documents.Open($source, $false, (-not $Sommaire))
    try {
        if ($Sommaire -and $doc.ReadOnly) { throw 'RAPPORT.docx est ouvert ailleurs : fermez-le puis relancez.' }
        foreach ($table in $doc.TablesOfContents) { $table.Update() }
        if ($Sommaire) { $doc.Save() }
        $doc.ExportAsFixedFormat($Sortie, 17)
        "PDF cree : $Sortie"
    }
    finally { $doc.Close($false) }
}
finally { $word.Quit() }

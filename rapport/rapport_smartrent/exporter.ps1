# Met a jour les champs (table des matieres, listes, sommaires) de RAPPORT_SmartRent.docx avec Word,
# puis exporte le PDF. Fichier sans accents : Windows PowerShell 5.1.
param(
    [string]$Source = (Join-Path $PSScriptRoot '..\RAPPORT_SmartRent.docx'),
    [string]$Sortie = (Join-Path $PSScriptRoot '..\RAPPORT_SmartRent.pdf')
)
$ErrorActionPreference = 'Stop'
$Source = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($Source)
$Sortie = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($Sortie)
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0
try {
    $doc = $word.Documents.Open($Source, $false, $false)
    try {
        if ($doc.ReadOnly) { throw 'Le document est ouvert ailleurs : fermez-le puis relancez.' }
        # deux passes : la premiere remplit les listes (ce qui decale les pages), la seconde les numerote
        foreach ($passe in 1..3) { [void]$doc.Fields.Update(); $doc.Repaginate() }
        $doc.Save()
        $doc.ExportAsFixedFormat($Sortie, 17)
        "PDF cree : $Sortie ($($doc.ComputeStatistics(2)) pages)"
    }
    finally { $doc.Close($false) }
}
finally { $word.Quit() }

# Exporte rapport/SOUTENANCE.pptx en PDF avec Microsoft PowerPoint (fichier sans accents : Windows PowerShell 5.1).
#   powershell -ExecutionPolicy Bypass -File rapport\pptx_vers_pdf.ps1
param([string]$Sortie = (Join-Path $PSScriptRoot 'SOUTENANCE.pdf'))
$pptx = Join-Path $PSScriptRoot 'SOUTENANCE.pptx'
$app = New-Object -ComObject PowerPoint.Application
try {
    $pres = $app.Presentations.Open($pptx, $true, $false, $false)
    $pres.SaveAs($Sortie, 32)
    $pres.Close()
} finally { $app.Quit() }
Write-Host "PDF cree : $Sortie"

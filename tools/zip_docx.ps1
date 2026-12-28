param(
    [string]$SourceDir,
    [string]$DestZip
)

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

if (Test-Path $DestZip) {
    Remove-Item -Path $DestZip -Force
}

$zipFile = [System.IO.Compression.ZipFile]::Open($DestZip, [System.IO.Compression.ZipArchiveMode]::Create)
$files = Get-ChildItem -Path $SourceDir -Recurse -File

foreach ($file in $files) {
    $relPath = $file.FullName.Substring($SourceDir.Length).TrimStart('\', '/')
    $entryName = $relPath.Replace('\', '/')
    $entry = $zipFile.CreateEntry($entryName, [System.IO.Compression.CompressionLevel]::Optimal)
    $entryStream = $entry.Open()
    $fileStream = [System.IO.File]::OpenRead($file.FullName)
    $fileStream.CopyTo($entryStream)
    $fileStream.Close()
    $entryStream.Close()
}

$zipFile.Dispose()
Write-Host "Zip created successfully: $DestZip"


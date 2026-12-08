param()
$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent $PSScriptRoot
$archivePath = Join-Path $repoRoot 'data/raw/prtr.zip'
$snapshotHash = '816964983178a98ad6d67d9bfdd8c0801996d8a653a8184fcc3eaf8ef9d6d37d'
$sourceUrl = 'https://thru.de/wp-content/uploads/2026/03/CSV_PRTR-Exprot_2007-2024_2026-03-20.zip'
if (-not (Test-Path -LiteralPath $archivePath)) {
    $downloadPath = "$archivePath.download"
    & curl.exe --fail --location --max-time 120 --output $downloadPath $sourceUrl
    if ($LASTEXITCODE -ne 0) { throw 'Download failed; existing source data was preserved.' }
    if ((Get-FileHash -LiteralPath $downloadPath -Algorithm SHA256).Hash.ToLowerInvariant() -ne $snapshotHash) {
        throw 'Source changed. Review the new release before importing; download kept for inspection.'
    }
    Move-Item -LiteralPath $downloadPath -Destination $archivePath
}
if ((Get-FileHash -LiteralPath $archivePath -Algorithm SHA256).Hash.ToLowerInvariant() -ne $snapshotHash) {
    throw 'Unexpected archive checksum; existing file preserved for inspection.'
}
& uv run --project "$repoRoot/backend" --directory "$repoRoot/backend" python -m app.ingestion.prtr --archive $archivePath
if ($LASTEXITCODE -ne 0) { throw 'PRTR import failed; previous generations were preserved.' }
$env:FACILITY_FILE = Join-Path $repoRoot 'data/processed/pilot/prtr-2024-v1-816964983178/facilities.json'
Write-Output "FACILITY_FILE is set for this terminal: $env:FACILITY_FILE"
Write-Output 'Start the local backend in this terminal; original archive and derived data are Git-ignored.'

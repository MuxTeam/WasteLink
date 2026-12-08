param([Parameter(Mandatory=$true)][string[]]$Arguments)
$ErrorActionPreference = 'Stop'
$ghBinary = Get-ChildItem -LiteralPath "$PSScriptRoot/../.tools/gh" -Recurse -Filter gh.exe | Select-Object -First 1
if (-not $ghBinary) { throw 'Install GitHub CLI into .tools/gh or use gh from PATH.' }
$credentialLines = "protocol=https`nhost=github.com`n`n" | git credential fill
if ($LASTEXITCODE -ne 0) { throw 'GitHub credentials are unavailable.' }
$passwordLine = $credentialLines | Where-Object { $_ -like 'password=*' }
if (-not $passwordLine) { throw 'Git credential manager returned no GitHub credential.' }
try {
  $env:GH_TOKEN = $passwordLine.Substring(9)
  & $ghBinary.FullName @Arguments
  $result = $LASTEXITCODE
} finally {
  Remove-Item Env:GH_TOKEN -ErrorAction SilentlyContinue
  $credentialLines = $null
  $passwordLine = $null
}
exit $result

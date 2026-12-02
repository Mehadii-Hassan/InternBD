$ErrorActionPreference = "Stop"

$logDir = "logs"
if (-not (Test-Path $logDir)) { New-Item -ItemType Directory -Path $logDir | Out-Null }

$outLog = Join-Path $logDir "build.out.log"
$errLog = Join-Path $logDir "build.err.log"
$exitFile = Join-Path $logDir "build.exit.txt"

$startTime = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
"Build started at $startTime" | Out-File -FilePath $exitFile -Encoding utf8

$proc = Start-Process -FilePath "npm.cmd" -ArgumentList "run","build" -WindowStyle Hidden -PassThru -RedirectStandardOutput $outLog -RedirectStandardError $errLog

try {
    Wait-Process -Id $proc.Id -Timeout 1200000 -ErrorAction Stop
    $exitCode = 0
} catch {
    $exitCode = $proc.ExitCode
}

$endTime = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
"Build ended at $endTime" | Out-File -FilePath $exitFile -Encoding utf8 -Append
"Exit code: $exitCode" | Out-File -FilePath $exitFile -Encoding utf8 -Append

Write-Output "Build completed. Exit code: $exitCode"
Write-Output "Output log: $outLog"
Write-Output "Error log: $errLog"
Write-Output "Exit file: $exitFile"

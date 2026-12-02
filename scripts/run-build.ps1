$ErrorActionPreference = "Stop"

$buildNum = $args[0]
$outLog = "logs/build${buildNum}.out.log"
$errLog = "logs/build${buildNum}.err.log"
$exitFile = "logs/build${buildNum}.exit.txt"

# Clean .next
Remove-Item -Recurse -Force -LiteralPath ".next" -ErrorAction SilentlyContinue

$startTime = Get-Date
"Build $buildNum started at $startTime" | Out-File -FilePath $exitFile -Encoding utf8

$proc = Start-Process -FilePath "npm.cmd" -ArgumentList "run","build" -WindowStyle Hidden -PassThru -RedirectStandardOutput $outLog -RedirectStandardError $errLog

try {
    Wait-Process -Id $proc.Id -Timeout 1800000 -ErrorAction Stop
    $exitCode = 0
} catch {
    $exitCode = $proc.ExitCode
}

$endTime = Get-Date
$duration = ($endTime - $startTime).TotalSeconds
"Build $buildNum ended at $endTime" | Out-File -FilePath $exitFile -Encoding utf8 -Append
"Exit code: $exitCode" | Out-File -FilePath $exitFile -Encoding utf8 -Append
"Duration seconds: $duration" | Out-File -FilePath $exitFile -Encoding utf8 -Append

Write-Output "Build $buildNum completed. Exit code: $exitCode, Duration: $duration seconds"
Write-Output "Output log: $outLog"
Write-Output "Error log: $errLog"
Write-Output "Exit file: $exitFile"

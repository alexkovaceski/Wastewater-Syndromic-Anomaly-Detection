<#
.SYNOPSIS
  Start script for the Sovereign Wastewater & Syndromic Surveillance Demo on Windows (alexs-g15).

.DESCRIPTION
  Builds the Next.js production app if needed and starts the server on port 3003.
  Intended to be run from PowerShell on the Windows machine.

  After starting, from any Tailscale device you can reach it at:
    http://alexs-g15:3003
    or
    http://100.86.91.124:3003

  For a clean HTTPS URL without port, on this Windows machine run:
    tailscale serve --bg 3003

  Then use:
    https://alexs-g15.<your-tailnet>.ts.net/

.EXAMPLE
  .\scripts\start-demo.ps1
#>

$ErrorActionPreference = "Stop"

# Resolve project root (this script lives in scripts/)
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectRoot = Split-Path -Parent $scriptDir

Set-Location $projectRoot

Write-Host "==> Sovereign Wastewater & Syndromic Surveillance Demo" -ForegroundColor Cyan
Write-Host "==> Windows host: $env:COMPUTERNAME" -ForegroundColor Gray
Write-Host "==> Project root: $projectRoot" -ForegroundColor Gray
Write-Host "==> Time: $(Get-Date -Format o)" -ForegroundColor Gray

# Build if necessary
$needsBuild = $false
if (-not (Test-Path ".next")) {
    $needsBuild = $true
} elseif ((Get-Item "package.json").LastWriteTime -gt (Get-Item ".next" -ErrorAction SilentlyContinue).LastWriteTime) {
    $needsBuild = $true
}

if ($needsBuild) {
    Write-Host "==> No fresh .next build found. Running npm run build..." -ForegroundColor Yellow
    npm install
    npm run build
} else {
    Write-Host "==> Using existing production build." -ForegroundColor Green
}

Write-Host ""
Write-Host "==> Starting production server on port 3003..." -ForegroundColor Green
Write-Host "==> Tailscale access (once running):" -ForegroundColor Green
Write-Host "    http://alexs-g15:3003" -ForegroundColor White
Write-Host "    http://100.86.91.124:3003" -ForegroundColor White
Write-Host ""
Write-Host "==> For nice HTTPS URL, run this in another PowerShell (as admin if needed):" -ForegroundColor Yellow
Write-Host "    tailscale serve --bg 3003" -ForegroundColor White
Write-Host ""

# Start the server (blocks)
npm run start

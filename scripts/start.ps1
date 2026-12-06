<#
.SYNOPSIS
    Local launcher for NEIYALI Next.js development server on Windows.
#>

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  Starting NEIYALI Luxury Silk Storefront...              " -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Cyan

$portActive = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue
if ($portActive) {
    Write-Warning "Port 3000 is already occupied by PID: $($portActive.OwningProcess[0])."
}

Write-Host "`nLaunching Next.js 15 dev server on http://localhost:3000 ...`n" -ForegroundColor Green
npm run dev

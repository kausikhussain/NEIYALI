<#
.SYNOPSIS
    Automated TypeScript, Unit/Security Tests, and Production Build check for NEIYALI.
#>

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  NEIYALI · Pre-Commit & Production Build Verification    " -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Cyan

Write-Host "`n[1/3] Running TypeScript strict type-checking..." -ForegroundColor Yellow
npx tsc --noEmit
if ($LASTEXITCODE -ne 0) { exit 1 }
Write-Host "  -> TypeScript: 0 errors detected." -ForegroundColor Green

Write-Host "`n[2/3] Running automated unit & security tests..." -ForegroundColor Yellow
npm test
if ($LASTEXITCODE -ne 0) { exit 1 }

Write-Host "`n[3/3] Executing Next.js production build..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -ne 0) { exit 1 }

Write-Host "`nALL CHECKS PASSED: Build is clean and verified." -ForegroundColor Green

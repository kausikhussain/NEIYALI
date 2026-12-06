<#
.SYNOPSIS
    Automated environment setup script for NEIYALI Luxury Silk Commerce.
#>

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  NEIYALI · An Art Woven Through Generations (Setup)      " -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Cyan

Write-Host "`n[1/3] Checking Node.js environment..." -ForegroundColor Yellow
try {
    $nodeVersion = node -v
    Write-Host "  -> Node.js detected: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Error "Node.js is not found on your PATH. Please install Node.js v20+."
    exit 1
}

Write-Host "`n[2/3] Verifying local environment configuration..." -ForegroundColor Yellow
if (-not (Test-Path ".env.local")) {
    if (Test-Path ".env.example") {
        Copy-Item ".env.example" ".env.local"
        Write-Host "  -> Created .env.local from .env.example template." -ForegroundColor Green
    }
} else {
    Write-Host "  -> .env.local already exists." -ForegroundColor Green
}

Write-Host "`n[3/3] Installing project dependencies..." -ForegroundColor Yellow
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Error "npm install failed."
    exit 1
}

Write-Host "`nSetup complete. Run .\scripts\start.ps1 or .\scripts\check.ps1." -ForegroundColor Green

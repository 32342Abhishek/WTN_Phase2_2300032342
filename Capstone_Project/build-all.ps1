# ShopKart - build all backend services (Windows PowerShell)
$ErrorActionPreference = "Stop"
$Backend = Join-Path $PSScriptRoot "backend"
Write-Host "Building all ShopKart backend services..." -ForegroundColor Cyan
Push-Location $Backend
try {
    mvn clean package -DskipTests
    if ($LASTEXITCODE -ne 0) { throw "Maven build failed with exit code $LASTEXITCODE" }
    Write-Host "BUILD SUCCESS - jars are in each service target folder." -ForegroundColor Green
} finally { Pop-Location }

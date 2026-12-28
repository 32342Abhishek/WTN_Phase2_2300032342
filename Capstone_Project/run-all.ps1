# ShopKart - run all backend services, each in its own window (Windows PowerShell)
# Run build-all.ps1 first. Then run this script. Keep windows open while demoing.
# Default database is MySQL: make sure the MySQL service is RUNNING and the
# DB_PASSWORD environment variable is set to your MySQL root password.
$ErrorActionPreference = "Stop"
if (-not $env:DB_PASSWORD) {
    Write-Host "WARNING: DB_PASSWORD environment variable is not set." -ForegroundColor Yellow
    Write-Host "Backend services connect to MySQL as root and will fail without it." -ForegroundColor Yellow
    Write-Host "Set it once (new PowerShell needed after), replacing with YOUR MySQL password:" -ForegroundColor Yellow
    Write-Host '  [Environment]::SetEnvironmentVariable("DB_PASSWORD", "your-mysql-password", "User")' -ForegroundColor Cyan
    Write-Host "Also confirm MySQL is running (Services app -> MySQL80 -> Running)." -ForegroundColor Yellow
    Write-Host "No MySQL? Run each jar with --spring.profiles.active=demo for H2 demo mode." -ForegroundColor Yellow
    Write-Host ""
} else {
    Write-Host "DB_PASSWORD is set. Make sure the MySQL service is running." -ForegroundColor Green
}
$Backend = Join-Path $PSScriptRoot "backend"
$Services = @(
    "eureka-server",
    "auth-service",
    "product-service",
    "cart-service",
    "order-service",
    "payment-service",
    "inventory-service",
    "delivery-service",
    "api-gateway"
)
foreach ($Service in $Services) {
    $Jar = Get-ChildItem -Path (Join-Path $Backend "$Service\target") -Filter "*.jar" |
        Where-Object { $_.Name -notlike "*.original" } | Select-Object -First 1
    if (-not $Jar) { throw "Jar not found for $Service. Run .\build-all.ps1 first." }
    Write-Host "Starting $Service ..." -ForegroundColor Cyan
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "java -jar `"$($Jar.FullName)`""
    if ($Service -eq "eureka-server") { Start-Sleep -Seconds 20 } else { Start-Sleep -Seconds 8 }
}
Write-Host ""
Write-Host "All services starting. Wait 1 minute, then check:" -ForegroundColor Green
Write-Host "  Eureka dashboard : http://localhost:8761"
Write-Host "  API Gateway      : http://localhost:8080/actuator/health"
Write-Host "  Frontend         : cd frontend; npm install; npm run dev  ->  http://localhost:5173"

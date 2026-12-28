# ShopKart - run all backend services, each in its own window (Windows PowerShell)
# Run build-all.ps1 first. Then run this script. Keep windows open while demoing.
$ErrorActionPreference = "Stop"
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

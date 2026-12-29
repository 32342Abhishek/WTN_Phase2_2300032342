# ShopKart - stop everything started by start-shopkart.ps1
#
#   .\stop-shopkart.ps1
#
# Stops processes by ShopKart port only (8761, 8080-8087, 5173),
# so other Java/Node work on this laptop is not touched.

$Ports = @(
    @{ Name = "frontend";          Port = 5173 },
    @{ Name = "api-gateway";       Port = 8080 },
    @{ Name = "auth-service";      Port = 8081 },
    @{ Name = "product-service";   Port = 8082 },
    @{ Name = "cart-service";      Port = 8083 },
    @{ Name = "order-service";     Port = 8084 },
    @{ Name = "payment-service";   Port = 8085 },
    @{ Name = "inventory-service"; Port = 8086 },
    @{ Name = "delivery-service";  Port = 8087 },
    @{ Name = "eureka-server";     Port = 8761 }
)

Write-Host "Stopping ShopKart..." -ForegroundColor Cyan
foreach ($item in $Ports) {
    $conns = Get-NetTCPConnection -LocalPort $item.Port -State Listen -ErrorAction SilentlyContinue
    $stopped = $false
    foreach ($conn in $conns) {
        $procId = $conn.OwningProcess
        if ($procId -and $procId -ne 0 -and $procId -ne $PID) {
            Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
            $stopped = $true
        }
    }
    if ($stopped) { Write-Host "   [OK]   $($item.Name) stopped (port $($item.Port))" -ForegroundColor Green }
    else          { Write-Host "   [--]   $($item.Name) was not running (port $($item.Port))" -ForegroundColor DarkGray }
}
Write-Host "ShopKart stopped. Start again any time with .\start-shopkart.ps1" -ForegroundColor Green

# ShopKart - ONE command start (Windows PowerShell)
#
#   .\start-shopkart.ps1
#
# Does everything in order: checks MySQL + tools, stops old ShopKart
# processes, builds only what changed, starts Eureka, the 7 services,
# the gateway and the frontend, waits until each one is healthy,
# verifies the product API through the gateway, then opens the browser.
# Services run hidden; their logs are in the logs\ folder.
# Stop everything with:  .\stop-shopkart.ps1
#
# If PowerShell blocks the script once, run:
#   Set-ExecutionPolicy -Scope CurrentUser RemoteSigned

$ErrorActionPreference = "Continue"
$Root     = $PSScriptRoot
$Backend  = Join-Path $Root "backend"
$Frontend = Join-Path $Root "frontend"
$Logs     = Join-Path $Root "logs"
New-Item -ItemType Directory -Force -Path $Logs | Out-Null

# name, folder, port - start order matters (Eureka first, gateway last)
$Services = @(
    @{ Name = "eureka-server";     Port = 8761 },
    @{ Name = "auth-service";      Port = 8081 },
    @{ Name = "product-service";   Port = 8082 },
    @{ Name = "cart-service";      Port = 8083 },
    @{ Name = "order-service";     Port = 8084 },
    @{ Name = "payment-service";   Port = 8085 },
    @{ Name = "inventory-service"; Port = 8086 },
    @{ Name = "delivery-service";  Port = 8087 },
    @{ Name = "api-gateway";       Port = 8080 }
)
$FrontendPort = 5173

function Write-Step($msg) { Write-Host ""; Write-Host "== $msg" -ForegroundColor Cyan }
function Write-Ok($msg)   { Write-Host "   [OK]   $msg" -ForegroundColor Green }
function Write-Warn2($msg){ Write-Host "   [WARN] $msg" -ForegroundColor Yellow }
function Write-Bad($msg)  { Write-Host "   [DOWN] $msg" -ForegroundColor Red }

# Load user environment variables into this window, so a DB_PASSWORD /
# MAIL_* set earlier works even in an old PowerShell window.
# Values are loaded only - never printed.
foreach ($n in @("DB_USERNAME","DB_PASSWORD","MAIL_USERNAME","MAIL_PASSWORD",
                 "MAIL_HOST","MAIL_PORT","MAIL_FROM","MSG91_AUTH_KEY",
                 "MSG91_TEMPLATE_ID","MSG91_SENDER_ID","TWILIO_ACCOUNT_SID",
                 "TWILIO_AUTH_TOKEN","TWILIO_FROM_NUMBER","RAZORPAY_KEY_ID",
                 "RAZORPAY_KEY_SECRET","ADMIN_REGISTRATION_CODE")) {
    if (-not [Environment]::GetEnvironmentVariable($n, "Process")) {
        $v = [Environment]::GetEnvironmentVariable($n, "User")
        if ($v) { [Environment]::SetEnvironmentVariable($n, $v, "Process") }
    }
}

function Test-PortOpen($port) {
    try {
        $c = New-Object System.Net.Sockets.TcpClient
        $r = $c.BeginConnect("127.0.0.1", $port, $null, $null)
        $ok = $r.AsyncWaitHandle.WaitOne(400)
        $c.Close()
        return $ok
    } catch { return $false }
}

function Stop-PortProcess($port) {
    $conns = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
    foreach ($conn in $conns) {
        $procId = $conn.OwningProcess
        if ($procId -and $procId -ne 0 -and $procId -ne $PID) {
            $p = Get-Process -Id $procId -ErrorAction SilentlyContinue
            if ($p) {
                Write-Host "   Stopping old process on port $port ($($p.ProcessName), PID $procId)"
                Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
            }
        }
    }
}

function Wait-Health($name, $port, $timeoutSec) {
    $url = "http://localhost:$port/actuator/health"
    $deadline = (Get-Date).AddSeconds($timeoutSec)
    while ((Get-Date) -lt $deadline) {
        try {
            $h = Invoke-RestMethod -Uri $url -TimeoutSec 3 -ErrorAction Stop
            if ($h.status -eq "UP") { Write-Ok "$name UP (port $port)"; return $true }
        } catch { }
        Start-Sleep -Seconds 2
    }
    Write-Bad "$name did not become healthy in $timeoutSec seconds"
    return $false
}

function Show-LogErrors($name) {
    $log = Join-Path $Logs "$name.log"
    $err = Join-Path $Logs "$name-error.log"
    Write-Host "   Last error lines from logs\$name.log :" -ForegroundColor Yellow
    $lines = @()
    if (Test-Path $log) {
        $lines += Select-String -Path $log -Pattern "ERROR|Caused by|APPLICATION FAILED|BUILD FAILURE" |
                  Select-Object -Last 6 | ForEach-Object { $_.Line }
    }
    if (Test-Path $err) { $lines += Get-Content $err -Tail 4 -ErrorAction SilentlyContinue }
    if ($lines) { $lines | ForEach-Object { Write-Host "     $_" -ForegroundColor DarkYellow } }
    else { Write-Host "     (no error lines found - open logs\$name.log)" }
}

function Get-ServiceJar($name) {
    $target = Join-Path $Backend "$name\target"
    if (-not (Test-Path $target)) { return $null }
    return Get-ChildItem -Path $target -Filter "*.jar" |
           Where-Object { $_.Name -notlike "*.original" } |
           Sort-Object LastWriteTime -Descending | Select-Object -First 1
}

function Test-NeedsBuild($name) {
    $jar = Get-ServiceJar $name
    if (-not $jar) { return $true }
    $newest = Get-ChildItem -Path (Join-Path $Backend $name) -Recurse -File `
                -Include *.java, *.properties, *.yml, pom.xml |
              Where-Object { $_.FullName -notmatch "\\target\\" } |
              Sort-Object LastWriteTime -Descending | Select-Object -First 1
    if ($newest -and $newest.LastWriteTime -gt $jar.LastWriteTime) { return $true }
    return $false
}

Write-Host "ShopKart - starting everything with one command" -ForegroundColor Green

# ---------------------------------------------------------------- checks
Write-Step "1/7 Checking tools"
$missing = @()
foreach ($tool in @("java", "mvn", "node", "npm")) {
    if (Get-Command $tool -ErrorAction SilentlyContinue) { Write-Ok "$tool found" }
    else { Write-Bad "$tool NOT found on PATH"; $missing += $tool }
}
if ($missing.Count -gt 0) {
    Write-Host "Install the missing tool(s), open a NEW PowerShell, run this script again." -ForegroundColor Red
    exit 1
}

Write-Step "2/7 Checking MySQL"
$mysqlSvc = Get-Service -Name "MySQL*" -ErrorAction SilentlyContinue | Select-Object -First 1
if ($mysqlSvc) {
    if ($mysqlSvc.Status -ne "Running") {
        Write-Warn2 "MySQL service ($($mysqlSvc.Name)) is $($mysqlSvc.Status) - trying to start it..."
        try { Start-Service -Name $mysqlSvc.Name -ErrorAction Stop } catch {
            Write-Warn2 "Could not start it from here. Open the Services app, start $($mysqlSvc.Name), then re-run."
        }
    }
    $mysqlSvc.Refresh()
    if ($mysqlSvc.Status -eq "Running") { Write-Ok "MySQL service running ($($mysqlSvc.Name))" }
    else { Write-Bad "MySQL service is $($mysqlSvc.Status) - backend services will fail to connect" }
} else {
    Write-Warn2 "No MySQL Windows service found. If MySQL runs another way, port 3306 check decides."
}
$deadline = (Get-Date).AddSeconds(20)
while (-not (Test-PortOpen 3306) -and (Get-Date) -lt $deadline) { Start-Sleep -Seconds 2 }
if (Test-PortOpen 3306) { Write-Ok "MySQL port 3306 open" }
else { Write-Bad "MySQL port 3306 not open - start MySQL first, then re-run this script"; exit 1 }

if ($env:DB_PASSWORD) { Write-Ok "DB_PASSWORD is set (value not shown)" }
else {
    Write-Warn2 "DB_PASSWORD is NOT set. Backend uses MySQL root with empty password and will fail if root has a password."
    Write-Warn2 'Set it once:  [Environment]::SetEnvironmentVariable("DB_PASSWORD", "your-mysql-password", "User")'
}
if ($env:MAIL_USERNAME -and $env:MAIL_PASSWORD) { Write-Ok "Email OTP: REAL (Gmail SMTP configured)" }
else { Write-Warn2 "Email OTP: DEMO mode (MAIL_USERNAME/MAIL_PASSWORD not set)" }

# ------------------------------------------------------- stop old copies
Write-Step "3/7 Stopping old ShopKart processes (by port)"
foreach ($s in $Services) { Stop-PortProcess $s.Port }
Stop-PortProcess $FrontendPort
Start-Sleep -Seconds 2
Write-Ok "Old processes stopped"

# ----------------------------------------------------------------- build
Write-Step "4/7 Building only what changed"
$toBuild = @($Services | Where-Object { Test-NeedsBuild $_.Name } | ForEach-Object { $_.Name })
if ($toBuild.Count -eq 0) {
    Write-Ok "All backend jars are up to date - no build needed"
} else {
    Write-Host "   Building: $($toBuild -join ', ')"
    Push-Location $Backend
    try {
        mvn -pl ($toBuild -join ",") package -DskipTests -q
        if ($LASTEXITCODE -ne 0) {
            Write-Bad "Maven build failed. Run .\build-all.ps1 to see the full error."
            exit 1
        }
    } finally { Pop-Location }
    Write-Ok "Build success"
}
if (Test-Path (Join-Path $Frontend "node_modules")) {
    Write-Ok "Frontend dependencies already installed"
} else {
    Write-Host "   Installing frontend dependencies (first time only)..."
    Push-Location $Frontend
    try {
        npm install
        if ($LASTEXITCODE -ne 0) { Write-Bad "npm install failed"; exit 1 }
    } finally { Pop-Location }
    Write-Ok "Frontend dependencies installed"
}

# --------------------------------------------------------- start backend
Write-Step "5/7 Starting backend services (logs in logs\ folder)"
$status = @{}
$startedPids = @()

function Start-ServiceJar($s) {
    $jar = Get-ServiceJar $s.Name
    if (-not $jar) { Write-Bad "$($s.Name): jar not found"; $script:status[$s.Name] = "DOWN"; return $false }
    $log = Join-Path $Logs "$($s.Name).log"
    $err = Join-Path $Logs "$($s.Name)-error.log"
    $p = Start-Process -FilePath "java" -ArgumentList @("-jar", "`"$($jar.FullName)`"") `
            -WorkingDirectory $Root -WindowStyle Hidden `
            -RedirectStandardOutput $log -RedirectStandardError $err -PassThru
    $script:startedPids += "$($s.Name)=$($p.Id)"
    Write-Host "   Starting $($s.Name) (port $($s.Port))..."
    return $true
}

# Eureka first, and wait for it - everything else registers with it.
$eureka = $Services[0]
if (Start-ServiceJar $eureka) {
    $status[$eureka.Name] = if (Wait-Health $eureka.Name $eureka.Port 90) { "UP" } else { "DOWN" }
    if ($status[$eureka.Name] -eq "DOWN") { Show-LogErrors $eureka.Name }
}

# The 7 business services together, then wait for each health check.
$business = $Services[1..7]
foreach ($s in $business) { Start-ServiceJar $s | Out-Null }
foreach ($s in $business) {
    $status[$s.Name] = if (Wait-Health $s.Name $s.Port 150) { "UP" } else { "DOWN" }
    if ($status[$s.Name] -eq "DOWN") { Show-LogErrors $s.Name }
}

# Gateway last.
$gateway = $Services[8]
if (Start-ServiceJar $gateway) {
    $status[$gateway.Name] = if (Wait-Health $gateway.Name $gateway.Port 90) { "UP" } else { "DOWN" }
    if ($status[$gateway.Name] -eq "DOWN") { Show-LogErrors $gateway.Name }
}

# --------------------------------------------- verify frontend <-> backend
Write-Step "6/7 Verifying connection: frontend -> gateway -> product-service"
$apiOk = $false
$deadline = (Get-Date).AddSeconds(60)
while (-not $apiOk -and (Get-Date) -lt $deadline) {
    try {
        $products = Invoke-RestMethod -Uri "http://localhost:8080/api/products" -TimeoutSec 5 -ErrorAction Stop
        if ($products) { $apiOk = $true }
    } catch { Start-Sleep -Seconds 3 }
}
if ($apiOk) {
    $count = @($products).Count
    Write-Ok "Gateway product API works - $count products returned"
} else {
    Write-Bad "Gateway product API not answering yet (check Eureka: http://localhost:8761)"
    Show-LogErrors "product-service"
}

# -------------------------------------------------------- start frontend
Write-Step "7/7 Starting frontend"
$feLog = Join-Path $Logs "frontend.log"
$feErr = Join-Path $Logs "frontend-error.log"
$fe = Start-Process -FilePath "cmd.exe" `
        -ArgumentList @("/c", "npm run dev -- --port $FrontendPort --strictPort") `
        -WorkingDirectory $Frontend -WindowStyle Hidden `
        -RedirectStandardOutput $feLog -RedirectStandardError $feErr -PassThru
$startedPids += "frontend=$($fe.Id)"
$deadline = (Get-Date).AddSeconds(60)
while (-not (Test-PortOpen $FrontendPort) -and (Get-Date) -lt $deadline) { Start-Sleep -Seconds 2 }
$feUp = Test-PortOpen $FrontendPort
if ($feUp) { Write-Ok "Frontend UP (port $FrontendPort)" }
else { Write-Bad "Frontend did not start"; Show-LogErrors "frontend" }

$startedPids | Set-Content -Path (Join-Path $Logs "shopkart-pids.txt")

# ---------------------------------------------------------------- summary
Write-Host ""
Write-Host "================ ShopKart status ================" -ForegroundColor Green
foreach ($s in $Services) {
    $st = $status[$s.Name]
    if (-not $st) { $st = "DOWN" }
    $line = "  {0,-20} port {1,-6} {2}" -f $s.Name, $s.Port, $st
    if ($st -eq "UP") { Write-Host $line -ForegroundColor Green } else { Write-Host $line -ForegroundColor Red }
}
$feLine = "  {0,-20} port {1,-6} {2}" -f "frontend", $FrontendPort, $(if ($feUp) { "UP" } else { "DOWN" })
if ($feUp) { Write-Host $feLine -ForegroundColor Green } else { Write-Host $feLine -ForegroundColor Red }
Write-Host "================================================="
Write-Host "  ShopKart : http://localhost:5173"
Write-Host "  Gateway  : http://localhost:8080/actuator/health"
Write-Host "  Eureka   : http://localhost:8761"
Write-Host "  Logs     : logs\ folder   |   Stop all: .\stop-shopkart.ps1"
Write-Host ""

$downCount = @($Services | Where-Object { $status[$_.Name] -ne "UP" }).Count
if ($feUp) { Start-Process "http://localhost:5173" }
if ($downCount -eq 0 -and $apiOk -and $feUp) {
    Write-Host "All services UP and connected. ShopKart is ready - browser opened." -ForegroundColor Green
} else {
    Write-Host "Some parts are DOWN - see the error lines above and the logs\ folder." -ForegroundColor Yellow
    Write-Host "Fix that one thing, then run .\start-shopkart.ps1 again (it restarts cleanly)." -ForegroundColor Yellow
}

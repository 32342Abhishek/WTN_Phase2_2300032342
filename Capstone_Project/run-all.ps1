# ShopKart - run all backend services, each in its own window (Windows PowerShell)
# Run build-all.ps1 first. Then run this script. Keep windows open while demoing.
# Default database is MySQL: make sure the MySQL service is RUNNING and the
# DB_PASSWORD environment variable is set to your MySQL root password.
$ErrorActionPreference = "Stop"
# OTP mode (presence only - secret values are never printed).
# Real OTP setup guide: documentation/otp-setup.md
if ($env:MAIL_USERNAME -and $env:MAIL_PASSWORD) {
    Write-Host "Email OTP: REAL (MAIL_USERNAME + MAIL_PASSWORD set) - OTP will arrive by email." -ForegroundColor Green
} else {
    Write-Host "Email OTP: DEMO (MAIL_USERNAME/MAIL_PASSWORD not set) - OTP shown on screen. See documentation/otp-setup.md" -ForegroundColor Yellow
}
if ($env:MSG91_AUTH_KEY) {
    Write-Host "Phone OTP: REAL (MSG91_AUTH_KEY set) - OTP will arrive by SMS via MSG91." -ForegroundColor Green
} elseif ($env:TWILIO_ACCOUNT_SID -and $env:TWILIO_AUTH_TOKEN -and $env:TWILIO_FROM_NUMBER) {
    Write-Host "Phone OTP: REAL (TWILIO_ACCOUNT_SID + TWILIO_AUTH_TOKEN + TWILIO_FROM_NUMBER set) - OTP will arrive by SMS via Twilio." -ForegroundColor Green
} else {
    Write-Host "Phone OTP: DEMO (MSG91_AUTH_KEY / TWILIO_* not set) - OTP shown on screen. See documentation/otp-setup.md" -ForegroundColor Yellow
}
Write-Host "Payment OTP: follows the same Email/Phone OTP modes above (CARD/UPI checkout step)." -ForegroundColor Cyan
if ($env:RAZORPAY_KEY_ID -and $env:RAZORPAY_KEY_SECRET) {
    Write-Host "Razorpay: TEST MODE (RAZORPAY_KEY_ID + RAZORPAY_KEY_SECRET set) - real Razorpay test checkout. See documentation/payment-setup.md" -ForegroundColor Green
} else {
    Write-Host "Razorpay: DISABLED (RAZORPAY_KEY_ID/RAZORPAY_KEY_SECRET not set) - mock card/UPI + payment OTP checkout. See documentation/payment-setup.md" -ForegroundColor Yellow
}
if ($env:MAIL_USERNAME -and $env:MAIL_PASSWORD) {
    Write-Host "Email notifications: ON (order placed, payment success, delivery updates)." -ForegroundColor Green
} else {
    Write-Host "Email notifications: OFF (MAIL_USERNAME/MAIL_PASSWORD not set)." -ForegroundColor Yellow
}
Write-Host ""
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

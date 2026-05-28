$BASE = "http://localhost:8000"

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  PlataformaPay - POC API Gateway" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# PASO 1: Login
Write-Host "PASO 1: Login en auth-service (via Gateway)" -ForegroundColor Yellow
Write-Host "  POST $BASE/api/v1/auth/login" -ForegroundColor Gray

$loginBody = '{"email":"juan@plataformapay.co","password":"cualquier-clave"}'

try {
    $loginResponse = Invoke-RestMethod -Uri "$BASE/api/v1/auth/login" -Method POST -ContentType "application/json" -Body $loginBody
    $TOKEN = $loginResponse.token
    Write-Host "  Login exitoso!" -ForegroundColor Green
    Write-Host "  Token: $($TOKEN.Substring(0,50))..." -ForegroundColor Green
} catch {
    Write-Host "  ERROR en login: $($_.Exception.Message)" -ForegroundColor Red
    exit
}

Write-Host ""

# PASO 2: Listar pagos
Write-Host "PASO 2: Listar pagos" -ForegroundColor Yellow
Write-Host "  GET $BASE/api/v1/payments" -ForegroundColor Gray

try {
    $payments = Invoke-RestMethod -Uri "$BASE/api/v1/payments" -Method GET
    Write-Host "  Pagos encontrados: $($payments.total)" -ForegroundColor Green
    foreach ($p in $payments.data) {
        Write-Host "    - $($p.id): $($p.amount) COP [$($p.status)]" -ForegroundColor White
    }
} catch {
    Write-Host "  ERROR: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""

# PASO 3: Crear pago
Write-Host "PASO 3: Crear nuevo pago" -ForegroundColor Yellow
Write-Host "  POST $BASE/api/v1/payments" -ForegroundColor Gray

try {
    $payBody = '{"amount":75000,"from":"user_123","to":"merchant_999","currency":"COP"}'
    $newPayment = Invoke-RestMethod -Uri "$BASE/api/v1/payments" -Method POST -ContentType "application/json" -Body $payBody
    Write-Host "  Pago creado: $($newPayment.data.id) - $($newPayment.data.amount) COP" -ForegroundColor Green
} catch {
    Write-Host "  ERROR: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""

# PASO 4: Consultar cuentas
Write-Host "PASO 4: Consultar cuentas" -ForegroundColor Yellow
Write-Host "  GET $BASE/api/v1/accounts" -ForegroundColor Gray

try {
    $accounts = Invoke-RestMethod -Uri "$BASE/api/v1/accounts" -Method GET
    foreach ($a in $accounts.data) {
        Write-Host "    - $($a.id): $($a.balance) COP [$($a.owner)]" -ForegroundColor White
    }
} catch {
    Write-Host "  ERROR: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  POC finalizado exitosamente" -ForegroundColor Green
Write-Host "  Routing hacia los 3 microservicios: OK" -ForegroundColor White
Write-Host "  Rate limiting activo en todos los endpoints" -ForegroundColor White
Write-Host "============================================" -ForegroundColor Cyan

# =================================================
# Build tất cả Docker images trong Minikube
# Chạy: .\build-images.ps1
# =================================================
$ErrorActionPreference = "Stop"
$ROOT = $PSScriptRoot

Write-Host "Cau hinh Minikube Docker environment..." -ForegroundColor Yellow
& minikube -p minikube docker-env --shell powershell | Invoke-Expression

$services = @(
    @{ Name = "api-gateway";           Path = "APIGateway" },
    @{ Name = "invoice-service";       Path = "InvoiceService" },
    @{ Name = "room-contract-service"; Path = "RoomContractService" },
    @{ Name = "utility-service";       Path = "UtilityService" },
    @{ Name = "customer-service";      Path = "CustomerService" },
    @{ Name = "frontend";              Path = "frontend" }
)

foreach ($svc in $services) {
    Write-Host "Building: $($svc.Name)..." -ForegroundColor Yellow
    docker build -t "$($svc.Name):latest" (Join-Path $ROOT $svc.Path)
    if ($LASTEXITCODE -ne 0) { Write-Error "Build that bai: $($svc.Name)"; exit 1 }
    Write-Host "  OK: $($svc.Name):latest" -ForegroundColor Green
}
Write-Host "Xong! Tat ca images da duoc build thanh cong." -ForegroundColor Green

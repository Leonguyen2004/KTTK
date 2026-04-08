# =================================================
# Deploy toàn bộ hệ thống lên Kubernetes (Minikube)
# Chạy: .\deploy-k8s.ps1
# =================================================
$ErrorActionPreference = "Stop"
$K8S = Join-Path $PSScriptRoot "k8s"

function Step($msg) { Write-Host "`n>> $msg" -ForegroundColor Cyan }
function Ok($msg)   { Write-Host "   OK: $msg" -ForegroundColor Green }

Step "1) Tao namespace 'microservice'"
kubectl apply -f "$K8S\namespace.yaml"

Step "2) Tao Secrets (MySQL credentials)"
kubectl apply -f "$K8S\secrets\"

Step "3) Deploy MySQL databases"
kubectl apply -f "$K8S\mysql\"

Step "4) Cho cac MySQL pod san sang (toi da 3 phut)..."
$mysqlApps = @("invoice-mysql","room-contract-mysql","utility-mysql","customer-mysql")
foreach ($app in $mysqlApps) {
    Write-Host "   Waiting: $app..." -ForegroundColor Yellow
    kubectl wait --for=condition=ready pod -l app=$app -n microservice --timeout=180s
    Ok $app
}

Step "5) Deploy cac Spring Boot services + Frontend"
kubectl apply -f "$K8S\services\"

Step "6) Hoan thanh! Kiem tra trang thai pods:"
kubectl get pods -n microservice

Write-Host ""
Write-Host "=========================================================================" -ForegroundColor Magenta
Write-Host " LƯU Ý KHI DÙNG MINIKUBE TRÊN WINDOWS GẶP LỖI BLOCK TERMINAL:" -ForegroundColor Yellow
Write-Host " Vi ban dung Docker driver tren Windows, Minikube can giu terminal mo de map port."
Write-Host " Vui long mo 2 Terminal/PowerShell moi va chay 2 lenh sau de truy cap:"
Write-Host ""
Write-Host " 1. Gateway : " -NoNewline; Write-Host "minikube service api-gateway -n microservice" -ForegroundColor Cyan
Write-Host " 2. Frontend: " -NoNewline; Write-Host "minikube service frontend -n microservice" -ForegroundColor Cyan
Write-Host "=========================================================================" -ForegroundColor Magenta
Write-Host ""

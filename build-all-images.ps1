# Script tu dong build tat ca Docker Images cho DealWear Platform
# Run this script from the root of the project: .\build-all-images.ps1

$ErrorActionPreference = "Continue"
$failedServices = @()

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "--- BAT DAU BUILD DOCKER IMAGES ---" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan

# Danh sach cac dich vu dang string-split
$services = @(
    "gateway:gateway/Dockerfile",
    "discovery-server:infrastructure/discovery-server/Dockerfile",
    "config-server:infrastructure/config-server/Dockerfile",
    "auth-service:service/auth-service/Dockerfile",
    "product-service:service/product-service/Dockerfile",
    "search-service:service/search-service/Dockerfile",
    "notification-service:service/notification-service/Dockerfile",
    "ai-service:service/ai-service/Dockerfile",
    "affiliate-service:service/affiliate-service/Dockerfile"
)

foreach ($service in $services) {
    $parts = $service.Split(":")
    $sName = $parts[0]
    $sPath = $parts[1]
    
    $imageName = "ghcr.io/nguyenhoangle0701/dealwear-platform/${sName}:latest"
    Write-Host "`nBuilding: $imageName ..." -ForegroundColor Yellow
    
    docker build -t $imageName -f $sPath .
    if ($LASTEXITCODE -ne 0) {
        Write-Host "ERROR building ${sName} - exit code $LASTEXITCODE" -ForegroundColor Red
        $failedServices += $sName
    } else {
        Write-Host "SUCCESS: $imageName" -ForegroundColor Green
    }
}

if ($failedServices.Count -gt 0) {
    Write-Host "==================================================" -ForegroundColor Red
    Write-Host "BUILD COMPLETED WITH ERRORS!" -ForegroundColor Red
    Write-Host "Failed services: $($failedServices -join ', ')" -ForegroundColor Red
    Write-Host "==================================================" -ForegroundColor Red
    exit 1
} else {
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host "COMPLETED! ALL IMAGES BUILT SUCCESSFULLY!" -ForegroundColor Green
    Write-Host "==================================================" -ForegroundColor Green
}

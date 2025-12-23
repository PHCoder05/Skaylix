# Start Only MongoDB Container
# This script starts only the MongoDB container needed for authentication

Write-Host "`n[START] Starting MongoDB Container...`n" -ForegroundColor Cyan

# Check if Docker is running
$dockerRunning = docker info 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Docker is not running!" -ForegroundColor Red
    Write-Host "Please start Docker Desktop and try again.`n" -ForegroundColor Yellow
    exit 1
}

# Start only MongoDB
Write-Host "[DOCKER] Starting MongoDB container...`n" -ForegroundColor Green
docker compose up -d mongodb

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n[SUCCESS] MongoDB container started successfully!`n" -ForegroundColor Green
    
    # Show running container
    Write-Host "Container Status:`n" -ForegroundColor Cyan
    docker ps --filter "name=mongodb" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
    
    Write-Host "`nMongoDB Connection:" -ForegroundColor Cyan
    Write-Host "  URL: mongodb://localhost:27017`n" -ForegroundColor White
}
else {
    Write-Host "`n[ERROR] Failed to start MongoDB container!`n" -ForegroundColor Red
    exit 1
}

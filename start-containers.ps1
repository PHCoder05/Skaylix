# Start All Skaylix Containers
# This script starts all Docker containers defined in docker-compose.yml

Write-Host "`n[START] Starting Skaylix Docker Containers...`n" -ForegroundColor Cyan

# Check if Docker is running
$dockerRunning = docker info 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Docker is not running!" -ForegroundColor Red
    Write-Host "Please start Docker Desktop and try again.`n" -ForegroundColor Yellow
    exit 1
}

# Start containers
Write-Host "[DOCKER] Starting containers with docker-compose...`n" -ForegroundColor Green
docker compose up -d

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n[SUCCESS] All containers started successfully!`n" -ForegroundColor Green
    
    # Show running containers
    Write-Host "Container Status:`n" -ForegroundColor Cyan
    docker compose ps
    
    Write-Host "`nService URLs:" -ForegroundColor Cyan
    Write-Host "  Frontend:  http://localhost:3000" -ForegroundColor White
    Write-Host "  Backend:   http://localhost:8000" -ForegroundColor White
    Write-Host "  MongoDB:   mongodb://localhost:27017" -ForegroundColor White
    Write-Host "  Qdrant:    http://localhost:6333" -ForegroundColor White
    Write-Host "  Ollama:    http://localhost:11434`n" -ForegroundColor White
}
else {
    Write-Host "`n[ERROR] Failed to start containers!`n" -ForegroundColor Red
    exit 1
}

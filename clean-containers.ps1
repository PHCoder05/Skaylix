# Clean All Skaylix Containers and Data
# WARNING: This will delete all containers, volumes, and data!

Write-Host "`n[WARNING] This will remove ALL containers and data!`n" -ForegroundColor Yellow

# Prompt for confirmation
$confirmation = Read-Host "Are you sure you want to continue? (yes/no)"
if ($confirmation -ne "yes") {
    Write-Host "`n[CANCELLED] Cleanup cancelled.`n" -ForegroundColor Cyan
    exit 0
}

Write-Host "`n[CLEANUP] Starting cleanup process...`n" -ForegroundColor Red

# Check if Docker is running
$dockerRunning = docker info 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Docker is not running!" -ForegroundColor Red
    Write-Host "Please start Docker Desktop and try again.`n" -ForegroundColor Yellow
    exit 1
}

# Stop all containers
Write-Host "[STOP] Stopping all containers..." -ForegroundColor Yellow
docker compose down

# Remove containers with force
Write-Host "[REMOVE] Removing containers..." -ForegroundColor Yellow
docker compose rm -f

# Remove volumes (THIS DELETES ALL DATA!)
Write-Host "[DELETE] Removing volumes and data..." -ForegroundColor Red
docker compose down -v

# Remove dangling images
Write-Host "[CLEAN] Removing unused images..." -ForegroundColor Yellow
docker image prune -f

# Clean build cache (optional)
$cleanCache = Read-Host "`nDo you want to clean Docker build cache? (yes/no)"
if ($cleanCache -eq "yes") {
    Write-Host "[CLEAN] Cleaning build cache..." -ForegroundColor Yellow
    docker builder prune -f
}

Write-Host "`n[SUCCESS] Cleanup complete!`n" -ForegroundColor Green

Write-Host "Summary:" -ForegroundColor Cyan
Write-Host "  [+] All containers stopped and removed" -ForegroundColor White
Write-Host "  [+] All volumes deleted (mongodb_data, qdrant_data, ollama_data)" -ForegroundColor White
Write-Host "  [+] Unused images removed`n" -ForegroundColor White

Write-Host "To start fresh, run: .\start-containers.ps1`n" -ForegroundColor Cyan

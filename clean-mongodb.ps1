# Clean Only MongoDB Container and Data
# WARNING: This will delete MongoDB container and all database data!

Write-Host "`n[WARNING] This will remove MongoDB container and database!`n" -ForegroundColor Yellow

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

# Stop MongoDB container
Write-Host "[STOP] Stopping MongoDB container..." -ForegroundColor Yellow
docker compose stop mongodb

# Remove MongoDB container
Write-Host "[REMOVE] Removing MongoDB container..." -ForegroundColor Yellow
docker compose rm -f mongodb

# Remove MongoDB volume (THIS DELETES ALL DATABASE DATA!)
Write-Host "[DELETE] Removing MongoDB data volume..." -ForegroundColor Red
docker volume rm newfolder_mongodb_data -f 2>&1 | Out-Null

Write-Host "`n[SUCCESS] Cleanup complete!`n" -ForegroundColor Green

Write-Host "Summary:" -ForegroundColor Cyan
Write-Host "  [+] MongoDB container stopped and removed" -ForegroundColor White
Write-Host "  [+] MongoDB data volume deleted`n" -ForegroundColor White

Write-Host "To start fresh, run: .\start-mongodb.ps1`n" -ForegroundColor Cyan

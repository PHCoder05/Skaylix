# Docker Management Scripts

This directory contains utility scripts for managing Skaylix Docker containers.

## Available Scripts

### 🚀 Start Containers

**Windows (PowerShell):**
```powershell
.\start-containers.ps1
```

**Linux/Mac (Bash):**
```bash
./start-containers.sh
```

**What it does:**
- Checks if Docker is running
- Starts all containers defined in docker-compose.yml
- Shows container status
- Displays service URLs

**Services Started:**
- MongoDB (Port 27017)
- Qdrant Vector DB (Port 6333)
- Ollama AI/LLM (Port 11434)
- Backend API (Port 8000)
- Frontend App (Port 3000)

---

### 🧹 Clean Containers & Data

**Windows (PowerShell):**
```powershell
.\clean-containers.ps1
```

**Linux/Mac (Bash):**
```bash
./clean-containers.sh
```

**⚠️ WARNING:** This script will:
- Stop all running containers
- Remove all containers
- **Delete all volumes and data** (MongoDB, Qdrant, Ollama)
- Clean up unused images
- Optionally clean build cache

**Requires confirmation before proceeding!**

---

## Quick Reference

### Start specific service only
```bash
docker compose up -d mongodb
```

### View logs
```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f backend
```

### Stop containers (without deleting data)
```bash
docker compose stop
```

### Restart containers
```bash
docker compose restart
```

### View running containers
```bash
docker compose ps
```

---

## Development Workflow

### Option 1: Run everything in Docker
```bash
.\start-containers.ps1
```

### Option 2: Run only databases in Docker (current setup)
```bash
# Start only MongoDB
docker compose up -d mongodb

# Run backend locally
cd backend
python -m uvicorn app.main:app --reload

# Run frontend locally
cd frontend
npm run dev
```

---

## Troubleshooting

### Docker not running
```
❌ Docker is not running!
```
**Solution:** Start Docker Desktop

### Port already in use
```
Error: port is already allocated
```
**Solution:** Stop the conflicting service or change port in docker-compose.yml

### Permission denied (Linux/Mac)
```bash
chmod +x *.sh
```

---

## Data Persistence

Data is stored in Docker volumes:
- `mongodb_data` - Database data
- `qdrant_data` - Vector embeddings
- `ollama_data` - AI models

**To backup data:**
```bash
docker run --rm -v mongodb_data:/data -v $(pwd):/backup ubuntu tar czf /backup/mongodb-backup.tar.gz /data
```

**To restore data:**
```bash
docker run --rm -v mongodb_data:/data -v $(pwd):/backup ubuntu tar xzf /backup/mongodb-backup.tar.gz -C /
```

# Quick Docker Reference

## MongoDB Only (Recommended for Development)

### Start MongoDB
```powershell
.\start-mongodb.ps1
```
Starts only MongoDB on port 27017

### Clean MongoDB  
```powershell
.\clean-mongodb.ps1
```
Removes MongoDB container and ALL data (requires confirmation)

---

## All Containers (For AI Features)

### Start All Services
```powershell
.\start-containers.ps1
```
Starts: MongoDB, Qdrant, Ollama, Backend, Frontend

### Clean All
```powershell
.\clean-containers.ps1
```
Removes all containers and data (requires confirmation)

---

## Manual Commands

### Start only MongoDB
```powershell
docker compose up -d mongodb
```

### Stop MongoDB
```powershell
docker compose stop mongodb
```

### View logs
```powershell
docker compose logs -f mongodb
```

### Check status
```powershell
docker ps
```

---

## Current Setup

✅ **MongoDB** - Running (needed for auth)
❌ **Qdrant** - Not needed yet (for AI search)
❌ **Ollama** - Not needed yet (for AI features)

**Backend** and **Frontend** run directly (not in Docker)

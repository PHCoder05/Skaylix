#!/bin/bash
# Clean All Skaylix Containers and Data (Linux/Mac version)
# WARNING: This will delete all containers, volumes, and data!

echo -e "\n⚠️  WARNING: This will remove ALL containers and data!\n"

# Prompt for confirmation
read -p "Are you sure you want to continue? (yes/no): " confirmation
if [ "$confirmation" != "yes" ]; then
    echo -e "\n❌ Cleanup cancelled.\n"
    exit 0
fi

echo -e "\n🧹 Starting cleanup process...\n"

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo -e "❌ Docker is not running!"
    echo -e "Please start Docker and try again.\n"
    exit 1
fi

# Stop all containers
echo -e "⏹️  Stopping all containers..."
docker compose down

# Remove containers with force
echo -e "🗑️  Removing containers..."
docker compose rm -f

# Remove volumes (THIS DELETES ALL DATA!)
echo -e "💾 Removing volumes and data..."
docker compose down -v

# Remove dangling images
echo -e "🖼️  Removing unused images..."
docker image prune -f

# Clean build cache (optional)
read -p $'\nDo you want to clean Docker build cache? (yes/no): ' cleanCache
if [ "$cleanCache" == "yes" ]; then
    echo -e "🧽 Cleaning build cache..."
    docker builder prune -f
fi

echo -e "\n✅ Cleanup complete!\n"

echo -e "📋 Summary:"
echo -e "  ✓ All containers stopped and removed"
echo -e "  ✓ All volumes deleted (mongodb_data, qdrant_data, ollama_data)"
echo -e "  ✓ Unused images removed\n"

echo -e "💡 To start fresh, run: ./start-containers.sh\n"

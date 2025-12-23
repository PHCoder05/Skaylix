#!/bin/bash
# Start All Skaylix Containers (Linux/Mac version)

echo -e "\n🚀 Starting Skaylix Docker Containers...\n"

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo -e "❌ Docker is not running!"
    echo -e "Please start Docker and try again.\n"
    exit 1
fi

# Start containers
echo -e "📦 Starting containers with docker-compose...\n"
docker compose up -d

if [ $? -eq 0 ]; then
    echo -e "\n✅ All containers started successfully!\n"
    
    # Show running containers
    echo -e "📊 Container Status:\n"
    docker compose ps
    
    echo -e "\n🌐 Service URLs:"
    echo -e "  Frontend:  http://localhost:3000"
    echo -e "  Backend:   http://localhost:8000"
    echo -e "  MongoDB:   mongodb://localhost:27017"
    echo -e "  Qdrant:    http://localhost:6333"
    echo -e "  Ollama:    http://localhost:11434\n"
else
    echo -e "\n❌ Failed to start containers!\n"
    exit 1
fi

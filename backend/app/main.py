"""
Skaylix API - Where Skills Speak for Themselves
Skaylix = Skill + Analysis + Intelligence
Main FastAPI Application
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from .core import connect_to_mongodb, close_mongodb_connection, settings
from .api.v1 import (
    auth_router,
    jobs_router,
    public_router,
    applications_router,
    org_router,
    ai_router
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan events"""
    # Startup
    await connect_to_mongodb()
    yield
    # Shutdown
    await close_mongodb_connection()


# Create FastAPI app
app = FastAPI(
    title="Skaylix API",
    description="Where Skills Speak for Themselves - AI-First Talent Intelligence Platform",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Health check
@app.get("/health")
async def health_check():
    return {"status": "healthy", "version": "1.0.0"}


# API v1 routes
app.include_router(auth_router, prefix="/api/v1")
app.include_router(jobs_router, prefix="/api/v1")
app.include_router(public_router, prefix="/api/v1")
app.include_router(applications_router, prefix="/api/v1")
app.include_router(org_router, prefix="/api/v1")
app.include_router(ai_router, prefix="/api/v1")


# Root endpoint
@app.get("/")
async def root():
    return {
        "name": "Skaylix API",
        "description": "Where Skills Speak for Themselves - AI-First Talent Intelligence Platform",
        "docs": "/docs",
        "health": "/health"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host=settings.get("HOST", "0.0.0.0"),
        port=int(settings.get("PORT", 8000)),
        reload=settings.debug
    )

"""
MongoDB Database Connection
"""
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from typing import Optional
from .config import settings


class Database:
    client: Optional[AsyncIOMotorClient] = None
    db: Optional[AsyncIOMotorDatabase] = None


db = Database()


async def connect_to_mongodb():
    """Connect to MongoDB on startup"""
    db.client = AsyncIOMotorClient(settings.mongodb_url)
    db.db = db.client[settings.database_name]
    
    # Create indexes
    await create_indexes()
    
    print(f"✅ Connected to MongoDB: {settings.database_name}")


async def close_mongodb_connection():
    """Close MongoDB connection on shutdown"""
    if db.client:
        db.client.close()
        print("❌ Disconnected from MongoDB")


async def create_indexes():
    """Create database indexes for performance"""
    # Organizations
    await db.db.organizations.create_index("slug", unique=True)
    
    # Users
    await db.db.users.create_index("email", unique=True)
    await db.db.users.create_index("organizationId")
    
    # Jobs
    await db.db.jobs.create_index("publicSlug", unique=True)
    await db.db.jobs.create_index("organizationId")
    await db.db.jobs.create_index([("organizationId", 1), ("status", 1)])
    
    # Candidates
    await db.db.candidates.create_index("email")
    await db.db.candidates.create_index("organizationId")
    await db.db.candidates.create_index([("organizationId", 1), ("email", 1)], unique=True)
    
    # Applications
    await db.db.applications.create_index([("jobId", 1), ("candidateId", 1)], unique=True)
    await db.db.applications.create_index("organizationId")
    await db.db.applications.create_index([("jobId", 1), ("status", 1)])


def get_database() -> AsyncIOMotorDatabase:
    """Get database instance for dependency injection"""
    return db.db

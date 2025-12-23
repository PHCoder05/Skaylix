"""
Quick script to check existing users in the database
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
import sys

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.config import settings


async def check_users():
    # Connect to MongoDB
    client = AsyncIOMotorClient(settings.mongodb_url)
    db = client[settings.database_name]
    
    print("\n" + "="*80)
    print("📋 EXISTING USERS IN DATABASE")
    print("="*80)
    
    # Get all users
    users = await db.users.find({}).to_list(length=100)
    
    if not users:
        print("\n⚠️  No users found in database!")
        print("\nTo test password reset, you need to:")
        print("1. Register a new account at http://localhost:3000/register")
        print("2. Or use an existing registered email")
    else:
        print(f"\nFound {len(users)} user(s):\n")
        for i, user in enumerate(users, 1):
            print(f"{i}. Email: {user.get('email')}")
            print(f"   Name: {user.get('name')}")
            print(f"   Role: {user.get('role')}")
            print(f"   Created: {user.get('createdAt')}")
            print()
    
    print("="*80)
    
    # Close connection
    client.close()


if __name__ == "__main__":
    asyncio.run(check_users())

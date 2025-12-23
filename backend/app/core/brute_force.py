"""
Brute force protection for authentication
"""
from datetime import datetime, timedelta
from motor.motor_asyncio import AsyncIOMotorDatabase
from typing import Optional


class BruteForceProtection:
    """Handle brute force attack protection with account lockout"""
    
    # Configuration
    MAX_FAILED_ATTEMPTS = 5
    LOCKOUT_DURATION_MINUTES = 15
    
    @staticmethod
    async def record_failed_login(db: AsyncIOMotorDatabase, email: str):
        """
        Record a failed login attempt and lock account if threshold exceeded.
        
        Args:
            db: Database connection
            email: User email address
        """
        user = await db.users.find_one({"email": email})
        if not user:
            return  # Don't reveal if user exists
        
        failed_attempts = user.get("failedLoginAttempts", 0) + 1
        
        update_data = {
            "failedLoginAttempts": failed_attempts,
            "lastFailedLoginAt": datetime.utcnow()
        }
        
        # Lock account if threshold exceeded
        if failed_attempts >= BruteForceProtection.MAX_FAILED_ATTEMPTS:
            lockout_until = datetime.utcnow() + timedelta(
                minutes=BruteForceProtection.LOCKOUT_DURATION_MINUTES
            )
            update_data["accountLockedUntil"] = lockout_until
            update_data["status"] = "locked"
        
        await db.users.update_one(
            {"email": email},
            {"$set": update_data}
        )
    
    @staticmethod
    async def reset_failed_attempts(db: AsyncIOMotorDatabase, email: str):
        """
        Reset failed login attempts after successful login.
        
        Args:
            db: Database connection
            email: User email address
        """
        await db.users.update_one(
            {"email": email},
            {
                "$set": {
                    "failedLoginAttempts": 0,
                    "lastFailedLoginAt": None,
                    "lastLoginAt": datetime.utcnow()
                }
            }
        )
    
    @staticmethod
    async def is_account_locked(db: AsyncIOMotorDatabase, email: str) -> tuple[bool, Optional[datetime]]:
        """
        Check if account is currently locked.
        
        Args:
            db: Database connection
            email: User email address
        
        Returns:
            Tuple[bool, Optional[datetime]]: (is_locked, locked_until)
        """
        user = await db.users.find_one({"email": email})
        if not user:
            return False, None
        
        locked_until = user.get("accountLockedUntil")
        if not locked_until:
            return False, None
        
        # Check if lockout period has expired
        if datetime.utcnow() > locked_until:
            # Auto-unlock account
            await db.users.update_one(
                {"email": email},
                {
                    "$set": {
                        "accountLockedUntil": None,
                        "status": "active",
                        "failedLoginAttempts": 0
                    }
                }
            )
            return False, None
        
        return True, locked_until
    
    @staticmethod
    def get_lockout_message(locked_until: datetime) -> str:
        """
        Generate user-friendly lockout message.
        
        Args:
            locked_until: Datetime when account will be unlocked
        
        Returns:
            str: Lockout message
        """
        time_remaining = locked_until - datetime.utcnow()
        minutes = int(time_remaining.total_seconds() / 60)
        
        if minutes < 1:
            return "Account is temporarily locked. Please try again in a moment."
        elif minutes == 1:
            return "Account is temporarily locked. Please try again in 1 minute."
        else:
            return f"Account is temporarily locked. Please try again in {minutes} minutes."

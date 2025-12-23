"""
Organization API Endpoints
"""
from fastapi import APIRouter, Depends, HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId
from datetime import datetime

from ...core import get_database
from ...schemas import (
    OrganizationResponse,
    OrganizationUpdate,
    OrganizationSettings,
    UserResponse,
    UserRole
)
from ..deps import get_current_user, get_current_admin

router = APIRouter(prefix="/org", tags=["Organization"])


@router.get("", response_model=OrganizationResponse)
async def get_organization(
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get current user's organization details"""
    org = await db.organizations.find_one({"_id": current_user["organizationId"]})
    
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    
    return OrganizationResponse(
        id=str(org["_id"]),
        name=org["name"],
        slug=org["slug"],
        settings=OrganizationSettings(**org.get("settings", {})),
        created_at=org["createdAt"]
    )


@router.patch("/settings", response_model=OrganizationResponse)
async def update_organization_settings(
    updates: OrganizationUpdate,
    current_user: dict = Depends(get_current_admin),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Update organization settings (Admin only)"""
    update_data = {"updatedAt": datetime.utcnow()}
    
    if updates.name is not None:
        update_data["name"] = updates.name
    if updates.settings is not None:
        update_data["settings"] = updates.settings.model_dump()
    
    result = await db.organizations.find_one_and_update(
        {"_id": current_user["organizationId"]},
        {"$set": update_data},
        return_document=True
    )
    
    if not result:
        raise HTTPException(status_code=404, detail="Organization not found")
    
    return OrganizationResponse(
        id=str(result["_id"]),
        name=result["name"],
        slug=result["slug"],
        settings=OrganizationSettings(**result.get("settings", {})),
        created_at=result["createdAt"]
    )


@router.get("/users", response_model=list[UserResponse])
async def list_organization_users(
    current_user: dict = Depends(get_current_admin),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """List all users in organization (Admin only)"""
    users = []
    cursor = db.users.find({"organizationId": current_user["organizationId"]})
    
    async for user in cursor:
        users.append(UserResponse(
            id=str(user["_id"]),
            email=user["email"],
            name=user["name"],
            role=user["role"],
            organization_id=str(user["organizationId"]),
            created_at=user["createdAt"]
        ))
    
    return users


@router.delete("/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_user(
    user_id: str,
    current_user: dict = Depends(get_current_admin),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Remove a user from organization (Admin only)"""
    try:
        oid = ObjectId(user_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid user ID")
    
    # Can't remove yourself
    if oid == current_user["_id"]:
        raise HTTPException(
            status_code=400,
            detail="Cannot remove yourself"
        )
    
    result = await db.users.delete_one({
        "_id": oid,
        "organizationId": current_user["organizationId"]
    })
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="User not found")

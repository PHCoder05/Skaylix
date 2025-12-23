"""
Public API Endpoints (No Authentication Required)
"""
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId
from datetime import datetime
from typing import Optional
import aiofiles
import os

from ...core import get_database
from ...schemas import (
    PublicApplyRequest,
    JobStatus,
    ApplicationStatus,
    ApplicationScores
)

router = APIRouter(prefix="/public", tags=["Public"])


@router.get("/jobs/{slug}")
async def get_public_job(
    slug: str,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """
    Get public job information for apply page.
    Only returns safe-to-share info.
    """
    job = await db.jobs.find_one({
        "publicSlug": slug,
        "status": JobStatus.OPEN
    })
    
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found or not accepting applications"
        )
    
    # Get organization for branding
    org = await db.organizations.find_one({"_id": job["organizationId"]})
    
    return {
        "id": str(job["_id"]),
        "title": job["title"],
        "description": job["description"],
        "skills": [s["name"] for s in job.get("skills", [])],
        "organization": {
            "name": org["name"] if org else "Unknown",
            "settings": org.get("settings", {}) if org else {}
        }
    }


@router.post("/apply/{slug}", status_code=status.HTTP_201_CREATED)
async def submit_application(
    slug: str,
    application: PublicApplyRequest,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """
    Submit a job application (< 60 seconds flow).
    Creates or updates candidate profile.
    """
    # Find job
    job = await db.jobs.find_one({
        "publicSlug": slug,
        "status": JobStatus.OPEN
    })
    
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found or not accepting applications"
        )
    
    org_id = job["organizationId"]
    
    # Check if candidate exists in this org
    existing_candidate = await db.candidates.find_one({
        "organizationId": org_id,
        "email": application.email
    })
    
    if existing_candidate:
        candidate_id = existing_candidate["_id"]
        
        # Update candidate info if provided
        update_data = {"name": application.name}
        if application.phone:
            update_data["phone"] = application.phone
        if application.github_username:
            update_data["githubUsername"] = application.github_username
        
        await db.candidates.update_one(
            {"_id": candidate_id},
            {"$set": update_data}
        )
    else:
        # Create new candidate
        candidate_doc = {
            "organizationId": org_id,
            "email": application.email,
            "name": application.name,
            "phone": application.phone,
            "githubUsername": application.github_username,
            "linkedinUrl": None,
            "resumeUrl": None,
            "githubAnalysis": None,
            "embedding": None,
            "createdAt": datetime.utcnow()
        }
        result = await db.candidates.insert_one(candidate_doc)
        candidate_id = result.inserted_id
    
    # Check if already applied
    existing_app = await db.applications.find_one({
        "jobId": job["_id"],
        "candidateId": candidate_id
    })
    
    if existing_app:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You have already applied for this job"
        )
    
    # Create application
    app_doc = {
        "jobId": job["_id"],
        "candidateId": candidate_id,
        "organizationId": org_id,
        "status": ApplicationStatus.NEW,
        "scores": ApplicationScores().model_dump(),
        "aiCategory": None,
        "aiSummary": None,
        "aiExplanation": None,
        "assessmentResults": None,
        "appliedAt": datetime.utcnow(),
        "reviewedAt": None
    }
    
    await db.applications.insert_one(app_doc)
    
    # TODO: Trigger background AI processing
    # - Fetch GitHub data
    # - Score candidate
    # - Assign category
    # - Generate summary
    
    return {
        "message": "Application submitted successfully!",
        "status": "pending_review",
        "job_title": job["title"]
    }


@router.post("/apply/{slug}/resume", status_code=status.HTTP_201_CREATED)
async def upload_resume(
    slug: str,
    email: str,
    resume: UploadFile = File(...),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """
    Upload resume for an application (optional step).
    """
    # Find job
    job = await db.jobs.find_one({
        "publicSlug": slug,
        "status": JobStatus.OPEN
    })
    
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found"
        )
    
    # Find candidate
    candidate = await db.candidates.find_one({
        "organizationId": job["organizationId"],
        "email": email
    })
    
    if not candidate:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Please submit application first"
        )
    
    # Save resume file
    upload_dir = "uploads/resumes"
    os.makedirs(upload_dir, exist_ok=True)
    
    file_ext = os.path.splitext(resume.filename)[1]
    file_name = f"{candidate['_id']}{file_ext}"
    file_path = os.path.join(upload_dir, file_name)
    
    async with aiofiles.open(file_path, 'wb') as f:
        content = await resume.read()
        await f.write(content)
    
    # Update candidate
    await db.candidates.update_one(
        {"_id": candidate["_id"]},
        {"$set": {"resumeUrl": file_path}}
    )
    
    return {"message": "Resume uploaded successfully"}

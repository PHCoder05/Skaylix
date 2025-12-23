"""
Applications API Endpoints
"""
from fastapi import APIRouter, Depends, HTTPException, status, Query
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId
from datetime import datetime
from typing import List, Optional

from ...core import get_database
from ...schemas import (
    ApplicationResponse,
    ApplicationStatusUpdate,
    ApplicationStatus,
    ApplicationScores,
    CandidateResponse,
    GitHubAnalysis
)
from ..deps import get_current_user

router = APIRouter(prefix="/applications", tags=["Applications"])


def candidate_doc_to_response(doc: dict) -> CandidateResponse:
    """Convert candidate document to response"""
    return CandidateResponse(
        id=str(doc["_id"]),
        organization_id=str(doc["organizationId"]),
        email=doc["email"],
        name=doc["name"],
        phone=doc.get("phone"),
        github_username=doc.get("githubUsername"),
        linkedin_url=doc.get("linkedinUrl"),
        resume_url=doc.get("resumeUrl"),
        github_analysis=GitHubAnalysis(**doc["githubAnalysis"]) if doc.get("githubAnalysis") else None,
        created_at=doc["createdAt"]
    )


def application_doc_to_response(doc: dict, candidate: Optional[dict] = None) -> ApplicationResponse:
    """Convert application document to response"""
    return ApplicationResponse(
        id=str(doc["_id"]),
        job_id=str(doc["jobId"]),
        candidate_id=str(doc["candidateId"]),
        organization_id=str(doc["organizationId"]),
        status=doc["status"],
        scores=ApplicationScores(**doc.get("scores", {})),
        ai_category=doc.get("aiCategory"),
        ai_summary=doc.get("aiSummary"),
        ai_explanation=doc.get("aiExplanation"),
        applied_at=doc["appliedAt"],
        reviewed_at=doc.get("reviewedAt"),
        candidate=candidate_doc_to_response(candidate) if candidate else None
    )


@router.get("/job/{job_id}", response_model=List[ApplicationResponse])
async def list_job_applications(
    job_id: str,
    status_filter: Optional[ApplicationStatus] = Query(None, alias="status"),
    category: Optional[str] = None,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """List all applications for a job with candidate info"""
    try:
        job_oid = ObjectId(job_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid job ID")
    
    # Verify job belongs to org
    job = await db.jobs.find_one({
        "_id": job_oid,
        "organizationId": current_user["organizationId"]
    })
    
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    # Build query
    query = {"jobId": job_oid}
    if status_filter:
        query["status"] = status_filter
    if category:
        query["aiCategory"] = category
    
    # Fetch applications with candidates
    applications = []
    cursor = db.applications.find(query).sort("scores.overall", -1)
    
    async for app_doc in cursor:
        candidate = await db.candidates.find_one({"_id": app_doc["candidateId"]})
        applications.append(application_doc_to_response(app_doc, candidate))
    
    return applications


@router.get("/{app_id}", response_model=ApplicationResponse)
async def get_application(
    app_id: str,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get detailed application info"""
    try:
        oid = ObjectId(app_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid application ID")
    
    app_doc = await db.applications.find_one({
        "_id": oid,
        "organizationId": current_user["organizationId"]
    })
    
    if not app_doc:
        raise HTTPException(status_code=404, detail="Application not found")
    
    candidate = await db.candidates.find_one({"_id": app_doc["candidateId"]})
    return application_doc_to_response(app_doc, candidate)


@router.patch("/{app_id}/status", response_model=ApplicationResponse)
async def update_application_status(
    app_id: str,
    update: ApplicationStatusUpdate,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Update application status (shortlist, reject, hire)"""
    try:
        oid = ObjectId(app_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid application ID")
    
    result = await db.applications.find_one_and_update(
        {
            "_id": oid,
            "organizationId": current_user["organizationId"]
        },
        {
            "$set": {
                "status": update.status,
                "reviewedAt": datetime.utcnow()
            }
        },
        return_document=True
    )
    
    if not result:
        raise HTTPException(status_code=404, detail="Application not found")
    
    candidate = await db.candidates.find_one({"_id": result["candidateId"]})
    return application_doc_to_response(result, candidate)


@router.get("/{app_id}/explanation", response_model=dict)
async def get_ai_explanation(
    app_id: str,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get AI explanation for why candidate was categorized/scored"""
    try:
        oid = ObjectId(app_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid application ID")
    
    app_doc = await db.applications.find_one({
        "_id": oid,
        "organizationId": current_user["organizationId"]
    })
    
    if not app_doc:
        raise HTTPException(status_code=404, detail="Application not found")
    
    return {
        "category": app_doc.get("aiCategory", "Uncategorized"),
        "summary": app_doc.get("aiSummary", "No summary available"),
        "explanation": app_doc.get("aiExplanation", "AI analysis pending"),
        "scores": app_doc.get("scores", {})
    }

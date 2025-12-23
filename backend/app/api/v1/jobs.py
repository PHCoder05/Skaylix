"""
Jobs API Endpoints
"""
from fastapi import APIRouter, Depends, HTTPException, status, Query
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId
from datetime import datetime
from typing import List, Optional
import secrets
import string

from ...core import get_database
from ...schemas import (
    JobCreate,
    JobResponse,
    JobUpdate,
    JobStatus,
    VoiceJobCreate,
    Skill,
    ScoringWeights,
    AICategory
)
from ..deps import get_current_user

router = APIRouter(prefix="/jobs", tags=["Jobs"])


def generate_slug(length: int = 8) -> str:
    """Generate a unique URL-safe slug for public job links"""
    chars = string.ascii_lowercase + string.digits
    return ''.join(secrets.choice(chars) for _ in range(length))


def document_to_job_response(doc: dict, applicant_count: int = 0) -> JobResponse:
    """Convert MongoDB document to JobResponse"""
    return JobResponse(
        id=str(doc["_id"]),
        organization_id=str(doc["organizationId"]),
        created_by=str(doc["createdBy"]),
        title=doc["title"],
        description=doc["description"],
        public_slug=doc["publicSlug"],
        status=doc["status"],
        skills=[Skill(**s) for s in doc.get("skills", [])],
        scoring_weights=ScoringWeights(**doc.get("scoringWeights", {})),
        ai_categories=[AICategory(**c) for c in doc.get("aiCategories", [])],
        voice_transcript=doc.get("voiceTranscript"),
        created_at=doc["createdAt"],
        updated_at=doc["updatedAt"],
        applicant_count=applicant_count
    )


@router.get("", response_model=List[JobResponse])
async def list_jobs(
    status_filter: Optional[JobStatus] = Query(None, alias="status"),
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """List all jobs in the organization"""
    query = {"organizationId": current_user["organizationId"]}
    
    if status_filter:
        query["status"] = status_filter
    
    jobs = []
    cursor = db.jobs.find(query).sort("createdAt", -1)
    
    async for doc in cursor:
        # Get applicant count
        count = await db.applications.count_documents({"jobId": doc["_id"]})
        jobs.append(document_to_job_response(doc, count))
    
    return jobs


@router.post("", response_model=JobResponse, status_code=status.HTTP_201_CREATED)
async def create_job(
    job: JobCreate,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Create a new job posting"""
    
    # Generate unique public slug
    slug = generate_slug()
    while await db.jobs.find_one({"publicSlug": slug}):
        slug = generate_slug()
    
    # Default AI categories
    default_categories = [
        AICategory(
            name="Strong GitHub + Relevant Stack",
            description="High activity, matching technologies",
            criteria="Has active GitHub with relevant language experience"
        ),
        AICategory(
            name="High Learning Potential",
            description="Good fundamentals, eager learner signals",
            criteria="Shows growth trajectory and learning mindset"
        ),
        AICategory(
            name="Logic Strong, Practice Needed",
            description="Strong reasoning, less hands-on evidence",
            criteria="Good problem-solving but limited practical projects"
        ),
        AICategory(
            name="Resume Claims > Evidence",
            description="Claims not backed by proof",
            criteria="Listed skills but no verifiable work samples"
        )
    ]
    
    job_doc = {
        "organizationId": current_user["organizationId"],
        "createdBy": current_user["_id"],
        "title": job.title,
        "description": job.description,
        "publicSlug": slug,
        "status": job.status,
        "skills": [s.model_dump() for s in job.skills],
        "scoringWeights": job.scoring_weights.model_dump(),
        "aiCategories": [c.model_dump() for c in default_categories],
        "voiceTranscript": None,
        "createdAt": datetime.utcnow(),
        "updatedAt": datetime.utcnow()
    }
    
    result = await db.jobs.insert_one(job_doc)
    job_doc["_id"] = result.inserted_id
    
    return document_to_job_response(job_doc)


@router.get("/{job_id}", response_model=JobResponse)
async def get_job(
    job_id: str,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get job details by ID"""
    try:
        oid = ObjectId(job_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid job ID")
    
    job = await db.jobs.find_one({
        "_id": oid,
        "organizationId": current_user["organizationId"]
    })
    
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    count = await db.applications.count_documents({"jobId": oid})
    return document_to_job_response(job, count)


@router.patch("/{job_id}", response_model=JobResponse)
async def update_job(
    job_id: str,
    updates: JobUpdate,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Update job details"""
    try:
        oid = ObjectId(job_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid job ID")
    
    # Build update document
    update_data = {"updatedAt": datetime.utcnow()}
    
    if updates.title is not None:
        update_data["title"] = updates.title
    if updates.description is not None:
        update_data["description"] = updates.description
    if updates.status is not None:
        update_data["status"] = updates.status
    if updates.skills is not None:
        update_data["skills"] = [s.model_dump() for s in updates.skills]
    if updates.scoring_weights is not None:
        update_data["scoringWeights"] = updates.scoring_weights.model_dump()
    
    result = await db.jobs.find_one_and_update(
        {"_id": oid, "organizationId": current_user["organizationId"]},
        {"$set": update_data},
        return_document=True
    )
    
    if not result:
        raise HTTPException(status_code=404, detail="Job not found")
    
    count = await db.applications.count_documents({"jobId": oid})
    return document_to_job_response(result, count)


@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_job(
    job_id: str,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Delete a job posting"""
    try:
        oid = ObjectId(job_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid job ID")
    
    result = await db.jobs.delete_one({
        "_id": oid,
        "organizationId": current_user["organizationId"]
    })
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Job not found")


@router.post("/voice-create", response_model=JobResponse, status_code=status.HTTP_201_CREATED)
async def create_job_from_voice(
    voice_data: VoiceJobCreate,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """
    Create a job from voice transcript.
    AI parses the transcript to extract job details.
    """
    # TODO: Integrate with Ollama for AI parsing
    # For now, create a basic job from transcript
    
    transcript = voice_data.voice_transcript
    
    # Basic parsing (AI will enhance this)
    job = JobCreate(
        title=f"Job from Voice - {datetime.utcnow().strftime('%Y%m%d')}",
        description=transcript,
        status=JobStatus.DRAFT
    )
    
    # Generate slug
    slug = generate_slug()
    while await db.jobs.find_one({"publicSlug": slug}):
        slug = generate_slug()
    
    job_doc = {
        "organizationId": current_user["organizationId"],
        "createdBy": current_user["_id"],
        "title": job.title,
        "description": transcript,
        "publicSlug": slug,
        "status": JobStatus.DRAFT,
        "skills": [],
        "scoringWeights": ScoringWeights().model_dump(),
        "aiCategories": [],
        "voiceTranscript": transcript,
        "createdAt": datetime.utcnow(),
        "updatedAt": datetime.utcnow()
    }
    
    result = await db.jobs.insert_one(job_doc)
    job_doc["_id"] = result.inserted_id
    
    return document_to_job_response(job_doc)


@router.get("/{job_id}/categories", response_model=dict)
async def get_job_categories(
    job_id: str,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get AI-generated candidate categories for a job with counts"""
    try:
        oid = ObjectId(job_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid job ID")
    
    job = await db.jobs.find_one({
        "_id": oid,
        "organizationId": current_user["organizationId"]
    })
    
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    # Get counts per category
    categories_with_counts = []
    for category in job.get("aiCategories", []):
        count = await db.applications.count_documents({
            "jobId": oid,
            "aiCategory": category["name"]
        })
        categories_with_counts.append({
            **category,
            "count": count
        })
    
    return {"categories": categories_with_counts}

"""
AI & Dashboard API Endpoints
"""
from fastapi import APIRouter, Depends, HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId
from datetime import datetime, timedelta
from typing import List
from collections import Counter

from ...core import get_database
from ...schemas import (
    DashboardResponse,
    DashboardStats,
    AIInsight,
    TalentSearchQuery,
    TalentSearchResult,
    CandidateResponse,
    GitHubAnalysis,
    ApplicationStatus,
    JobStatus
)
from ..deps import get_current_user

router = APIRouter(prefix="/ai", tags=["AI & Intelligence"])


@router.get("/dashboard", response_model=DashboardResponse)
async def get_dashboard_insights(
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """
    Get AI-powered dashboard insights including:
    - Key statistics
    - Top candidate recommendations
    - Talent shortage alerts
    - Skill heatmap
    """
    org_id = current_user["organizationId"]
    
    # Calculate stats
    active_jobs = await db.jobs.count_documents({
        "organizationId": org_id,
        "status": JobStatus.OPEN
    })
    
    total_applicants = await db.applications.count_documents({
        "organizationId": org_id
    })
    
    shortlisted = await db.applications.count_documents({
        "organizationId": org_id,
        "status": ApplicationStatus.SHORTLISTED
    })
    
    # High potential = score > 70
    high_potential = await db.applications.count_documents({
        "organizationId": org_id,
        "scores.overall": {"$gte": 70}
    })
    
    stats = DashboardStats(
        total_active_jobs=active_jobs,
        total_applicants=total_applicants,
        shortlisted_count=shortlisted,
        high_potential_count=high_potential
    )
    
    # Generate AI insights
    insights = []
    
    # Top 5 candidates to review
    top_candidates_cursor = db.applications.find({
        "organizationId": org_id,
        "status": ApplicationStatus.NEW,
        "scores.overall": {"$gte": 60}
    }).sort("scores.overall", -1).limit(5)
    
    top_candidates = []
    async for app in top_candidates_cursor:
        candidate = await db.candidates.find_one({"_id": app["candidateId"]})
        if candidate:
            top_candidates.append({
                "name": candidate["name"],
                "score": app["scores"]["overall"],
                "job_id": str(app["jobId"])
            })
    
    if top_candidates:
        insights.append(AIInsight(
            type="top_candidates",
            title="🌟 Top 5 Candidates to Review Today",
            description="These candidates have high scores and are waiting for review",
            data={"candidates": top_candidates}
        ))
    
    # Jobs with low applicants
    low_applicant_jobs = []
    jobs_cursor = db.jobs.find({
        "organizationId": org_id,
        "status": JobStatus.OPEN
    })
    
    async for job in jobs_cursor:
        count = await db.applications.count_documents({"jobId": job["_id"]})
        if count < 5:
            low_applicant_jobs.append({
                "title": job["title"],
                "applicants": count,
                "id": str(job["_id"])
            })
    
    if low_applicant_jobs:
        insights.append(AIInsight(
            type="talent_shortage",
            title="⚠️ Roles with Talent Shortage",
            description="These jobs have fewer than 5 applicants",
            data={"jobs": low_applicant_jobs[:5]}
        ))
    
    # Low trust alerts
    low_trust = await db.applications.count_documents({
        "organizationId": org_id,
        "scores.trust": {"$lt": 40}
    })
    
    if low_trust > 0:
        insights.append(AIInsight(
            type="low_trust_alert",
            title="🔴 Low Trust Score Applications",
            description=f"{low_trust} applications have trust scores below 40%",
            data={"count": low_trust}
        ))
    
    # Skill heatmap - aggregate skills from all jobs
    skill_counts = Counter()
    async for job in db.jobs.find({"organizationId": org_id}):
        for skill in job.get("skills", []):
            skill_counts[skill["name"]] += 1
    
    skill_heatmap = dict(skill_counts.most_common(10))
    
    return DashboardResponse(
        stats=stats,
        insights=insights,
        skill_heatmap=skill_heatmap
    )


@router.post("/talent-search", response_model=List[TalentSearchResult])
async def semantic_talent_search(
    query: TalentSearchQuery,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """
    Semantic search across all candidates in the organization.
    Uses natural language queries like:
    - "backend node intern"
    - "strong logic freshers"
    - "react with good github"
    """
    org_id = current_user["organizationId"]
    
    # TODO: Integrate with Qdrant for vector search
    # For now, simple text-based search
    
    search_terms = query.query.lower().split()
    
    results = []
    candidates_cursor = db.candidates.find({"organizationId": org_id})
    
    async for candidate in candidates_cursor:
        # Simple relevance scoring based on term matches
        relevance = 0
        matching_skills = []
        
        candidate_text = f"{candidate.get('name', '')} {candidate.get('githubUsername', '')}".lower()
        
        for term in search_terms:
            if term in candidate_text:
                relevance += 0.2
        
        # Check GitHub analysis for skills
        github_analysis = candidate.get("githubAnalysis", {})
        if github_analysis:
            top_languages = [l.lower() for l in github_analysis.get("topLanguages", [])]
            for term in search_terms:
                if any(term in lang for lang in top_languages):
                    relevance += 0.3
                    matching_skills.append(term)
        
        if relevance > 0:
            # Get jobs applied
            jobs_applied = []
            apps_cursor = db.applications.find({"candidateId": candidate["_id"]})
            async for app in apps_cursor:
                job = await db.jobs.find_one({"_id": app["jobId"]})
                if job:
                    jobs_applied.append(job["title"])
            
            results.append(TalentSearchResult(
                candidate=CandidateResponse(
                    id=str(candidate["_id"]),
                    organization_id=str(candidate["organizationId"]),
                    email=candidate["email"],
                    name=candidate["name"],
                    phone=candidate.get("phone"),
                    github_username=candidate.get("githubUsername"),
                    linkedin_url=candidate.get("linkedinUrl"),
                    resume_url=candidate.get("resumeUrl"),
                    github_analysis=GitHubAnalysis(**candidate["githubAnalysis"]) if candidate.get("githubAnalysis") else None,
                    created_at=candidate["createdAt"]
                ),
                relevance_score=min(relevance, 1.0),
                matching_skills=matching_skills,
                jobs_applied=jobs_applied
            ))
    
    # Sort by relevance and limit
    results.sort(key=lambda x: x.relevance_score, reverse=True)
    return results[:query.limit]


@router.get("/skill-heatmap", response_model=dict)
async def get_skill_heatmap(
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """
    Get organization-wide skill distribution heatmap.
    Shows which skills are most in-demand vs available.
    """
    org_id = current_user["organizationId"]
    
    # Skills demanded (from jobs)
    demanded = Counter()
    async for job in db.jobs.find({"organizationId": org_id}):
        for skill in job.get("skills", []):
            demanded[skill["name"]] += 1
    
    # Skills available (from candidates' GitHub)
    available = Counter()
    async for candidate in db.candidates.find({"organizationId": org_id}):
        github = candidate.get("githubAnalysis", {})
        for lang in github.get("topLanguages", []):
            available[lang] += 1
    
    return {
        "demanded": dict(demanded.most_common(15)),
        "available": dict(available.most_common(15)),
        "gap_analysis": {
            skill: demanded[skill] - available.get(skill, 0)
            for skill in demanded
            if demanded[skill] > available.get(skill, 0)
        }
    }

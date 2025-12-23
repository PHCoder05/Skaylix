"""
Pydantic Schemas for API Request/Response
"""
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum


# ============== Enums ==============

class UserRole(str, Enum):
    ADMIN = "admin"
    RECRUITER = "recruiter"


class JobStatus(str, Enum):
    DRAFT = "draft"
    OPEN = "open"
    PAUSED = "paused"
    CLOSED = "closed"


class ApplicationStatus(str, Enum):
    NEW = "new"
    REVIEWING = "reviewing"
    SHORTLISTED = "shortlisted"
    REJECTED = "rejected"
    HIRED = "hired"


# ============== Organization Schemas ==============

class OrganizationSettings(BaseModel):
    login_required_on_apply: bool = False
    github_mandatory: bool = False
    resume_optional: bool = True
    assessment_after_shortlist: bool = True


class OrganizationCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    slug: str = Field(..., min_length=2, max_length=50, pattern="^[a-z0-9-]+$")


class OrganizationResponse(BaseModel):
    id: str
    name: str
    slug: str
    settings: OrganizationSettings
    created_at: datetime


class OrganizationUpdate(BaseModel):
    name: Optional[str] = None
    settings: Optional[OrganizationSettings] = None


# ============== User Schemas ==============

class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8)
    name: str = Field(..., min_length=2, max_length=100)
    role: UserRole = UserRole.RECRUITER


class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    role: UserRole
    organization_id: str
    created_at: datetime


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    user_id: str
    organization_id: str


# ============== Registration (Org + Admin) ==============

class RegisterRequest(BaseModel):
    """Register organization with admin user"""
    organization_name: str = Field(..., min_length=2, max_length=100)
    organization_slug: str = Field(..., min_length=2, max_length=50, pattern="^[a-z0-9-]+$")
    admin_email: EmailStr
    admin_password: str = Field(..., min_length=8)
    admin_name: str = Field(..., min_length=2, max_length=100)


class ForgotPasswordRequest(BaseModel):
    """Request password reset"""
    email: EmailStr


class VerifyOTPRequest(BaseModel):
    """Verify OTP code"""
    email: EmailStr
    otp: str = Field(..., min_length=6, max_length=6)


class ResetPasswordWithOTPRequest(BaseModel):
    """Reset password using OTP"""
    email: EmailStr
    otp: str = Field(..., min_length=6, max_length=6)
    new_password: str = Field(..., min_length=8)


class ResetPasswordRequest(BaseModel):
    """Reset password with token"""
    token: str
    new_password: str = Field(..., min_length=8)



# ============== Skill Schema ==============

class Skill(BaseModel):
    name: str
    weight: float = Field(default=0.5, ge=0, le=1)
    required: bool = False


class ScoringWeights(BaseModel):
    github: float = Field(default=0.3, ge=0, le=1)
    resume: float = Field(default=0.2, ge=0, le=1)
    skills: float = Field(default=0.3, ge=0, le=1)
    logic: float = Field(default=0.2, ge=0, le=1)


# ============== Job Schemas ==============

class AICategory(BaseModel):
    name: str
    description: str
    criteria: str


class JobCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    description: str = Field(..., min_length=10)
    skills: List[Skill] = []
    scoring_weights: ScoringWeights = ScoringWeights()
    status: JobStatus = JobStatus.DRAFT


class JobResponse(BaseModel):
    id: str
    organization_id: str
    created_by: str
    title: str
    description: str
    public_slug: str
    status: JobStatus
    skills: List[Skill]
    scoring_weights: ScoringWeights
    ai_categories: List[AICategory]
    voice_transcript: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    applicant_count: int = 0


class JobUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    skills: Optional[List[Skill]] = None
    scoring_weights: Optional[ScoringWeights] = None
    status: Optional[JobStatus] = None


class VoiceJobCreate(BaseModel):
    """Create job from voice transcript"""
    voice_transcript: str = Field(..., min_length=10)


# ============== Candidate Schemas ==============

class GitHubAnalysis(BaseModel):
    total_repos: int = 0
    total_stars: int = 0
    top_languages: List[str] = []
    contribution_score: float = 0
    last_active_date: Optional[datetime] = None
    analyzed_at: Optional[datetime] = None


class CandidateCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    phone: Optional[str] = None
    github_username: Optional[str] = None
    linkedin_url: Optional[str] = None


class CandidateResponse(BaseModel):
    id: str
    organization_id: str
    email: str
    name: str
    phone: Optional[str]
    github_username: Optional[str]
    linkedin_url: Optional[str]
    resume_url: Optional[str]
    github_analysis: Optional[GitHubAnalysis]
    created_at: datetime


# ============== Application Schemas ==============

class ApplicationScores(BaseModel):
    overall: float = 0
    trust: float = 0
    skill_match: float = 0
    github: float = 0
    logic: float = 0


class PublicApplyRequest(BaseModel):
    """Public job application form"""
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    phone: Optional[str] = None
    github_username: Optional[str] = None


class ApplicationResponse(BaseModel):
    id: str
    job_id: str
    candidate_id: str
    organization_id: str
    status: ApplicationStatus
    scores: ApplicationScores
    ai_category: Optional[str]
    ai_summary: Optional[str]
    ai_explanation: Optional[str]
    applied_at: datetime
    reviewed_at: Optional[datetime]
    
    # Nested candidate info for display
    candidate: Optional[CandidateResponse] = None


class ApplicationStatusUpdate(BaseModel):
    status: ApplicationStatus


# ============== Dashboard Schemas ==============

class DashboardStats(BaseModel):
    total_active_jobs: int
    total_applicants: int
    shortlisted_count: int
    high_potential_count: int


class AIInsight(BaseModel):
    type: str  # "top_candidates", "talent_shortage", "low_trust_alert"
    title: str
    description: str
    data: dict


class DashboardResponse(BaseModel):
    stats: DashboardStats
    insights: List[AIInsight]
    skill_heatmap: dict


# ============== Search Schemas ==============

class TalentSearchQuery(BaseModel):
    query: str = Field(..., min_length=2)
    filters: Optional[dict] = None
    limit: int = Field(default=20, le=100)


class TalentSearchResult(BaseModel):
    candidate: CandidateResponse
    relevance_score: float
    matching_skills: List[str]
    jobs_applied: List[str]

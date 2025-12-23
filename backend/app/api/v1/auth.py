"""
Authentication API Endpoints
"""
from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.security import OAuth2PasswordRequestForm
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId
from datetime import datetime, timedelta
import secrets
import sys
import logging

logger = logging.getLogger(__name__)

from ...core import (
    get_database, 
    get_password_hash, 
    verify_password, 
    create_access_token,
    create_reset_token,
    verify_reset_token,
    send_password_reset_email
)
from ...core.validators import (
    validate_password_strength,
    validate_email,
    validate_organization_slug
)
from ...core.brute_force import BruteForceProtection
from ...core.otp import generate_otp, format_otp_display
from ...middleware.rate_limiter import check_rate_limit, get_client_ip
from ...schemas import (
    RegisterRequest, 
    Token, 
    UserResponse, 
    OrganizationResponse,
    OrganizationSettings,
    UserRole,
    ForgotPasswordRequest,
    VerifyOTPRequest,
    ResetPasswordWithOTPRequest,
    ResetPasswordRequest
)
from ..deps import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=dict, status_code=status.HTTP_201_CREATED)
async def register_organization(
    request: Request,
    data: RegisterRequest,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """
    Register a new organization with admin user.
    This is the entry point for new companies.
    """
    # Rate limiting: 3 registrations per hour per IP
    client_ip = get_client_ip(request)
    await check_rate_limit(
        request,
        f"register:{client_ip}",
        max_requests=3,
        window_seconds=3600,
        error_message="Too many registration attempts. Please try again later."
    )
    
    # Validate email
    email_valid, email_error = validate_email(data.admin_email)
    if not email_valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=email_error
        )
    
    # Validate password strength
    password_valid, password_error = validate_password_strength(data.admin_password)
    if not password_valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=password_error
        )
    
    # Validate organization slug
    slug_valid, slug_error = validate_organization_slug(data.organization_slug)
    if not slug_valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=slug_error
        )
    
    # Check if org slug exists
    existing_org = await db.organizations.find_one({"slug": data.organization_slug})
    if existing_org:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Organization slug already exists"
        )
    
    # Check if email exists
    existing_user = await db.users.find_one({"email": data.admin_email})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create organization
    org_doc = {
        "name": data.organization_name,
        "slug": data.organization_slug,
        "settings": OrganizationSettings().model_dump(),
        "createdAt": datetime.utcnow(),
        "updatedAt": datetime.utcnow()
    }
    org_result = await db.organizations.insert_one(org_doc)
    org_id = org_result.inserted_id
    
    # Create admin user with security fields
    user_doc = {
        "organizationId": org_id,
        "email": data.admin_email,
        "passwordHash": get_password_hash(data.admin_password),
        "name": data.admin_name,
        "role": UserRole.ADMIN,
        "createdAt": datetime.utcnow(),
        "failedLoginAttempts": 0,
        "accountLockedUntil": None,
        "lastLoginAt": None,
        "status": "active"
    }
    user_result = await db.users.insert_one(user_doc)
    
    # Generate access token
    access_token = create_access_token(data={"sub": str(user_result.inserted_id)})
    
    logger.info(f"New organization registered: {data.organization_slug} by {data.admin_email}")
    
    return {
        "message": "Organization registered successfully",
        "organization": {
            "id": str(org_id),
            "name": data.organization_name,
            "slug": data.organization_slug
        },
        "access_token": access_token,
        "token_type": "bearer"
    }


@router.post("/login", response_model=Token)
async def login(
    request: Request,
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """
    Login with email and password.
    Returns JWT access token.
    """
    # Rate limiting: 5 login attempts per 15 minutes per IP
    client_ip = get_client_ip(request)
    await check_rate_limit(
        request,
        f"login:{client_ip}",
        max_requests=5,
        window_seconds=900,
        error_message="Too many login attempts. Please try again in 15 minutes."
    )
    
    # Check if account is locked
    is_locked, locked_until = await BruteForceProtection.is_account_locked(db, form_data.username)
    if is_locked:
        error_message = BruteForceProtection.get_lockout_message(locked_until)
        logger.warning(f"Login attempt on locked account: {form_data.username}")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=error_message
        )
    
    # Find user
    user = await db.users.find_one({"email": form_data.username})
    
    # Verify credentials
    if not user or not verify_password(form_data.password, user["passwordHash"]):
        # Record failed attempt
        if user:
            await BruteForceProtection.record_failed_login(db, form_data.username)
        
        logger.warning(f"Failed login attempt for: {form_data.username} from IP: {client_ip}")
        
        # Generic error message to prevent user enumeration
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Check account status
    if user.get("status") == "suspended":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account has been suspended. Please contact support."
        )
    
    # Successful login - reset failed attempts
    await BruteForceProtection.reset_failed_attempts(db, form_data.username)
    
    # Generate access token
    access_token = create_access_token(data={"sub": str(user["_id"])})
    
    logger.info(f"Successful login: {form_data.username} from IP: {client_ip}")
    
    return Token(access_token=access_token)


@router.get("/me", response_model=UserResponse)
async def get_current_user_info(
    current_user: dict = Depends(get_current_user)
):
    """Get current authenticated user's profile"""
    return UserResponse(
        id=str(current_user["_id"]),
        email=current_user["email"],
        name=current_user["name"],
        role=current_user["role"],
        organization_id=str(current_user["organizationId"]),
        created_at=current_user["createdAt"]
    )


@router.post("/forgot-password", status_code=status.HTTP_200_OK)
async def forgot_password(
    data: ForgotPasswordRequest,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """
    Request password reset with OTP (console-based for development).
    Always returns success to prevent email enumeration.
    """
    # Find user by email
    user = await db.users.find_one({"email": data.email})
    
    if user:
        # Generate 6-digit OTP
        otp = generate_otp(6)
        
        # Store OTP in database with expiration (10 minutes)
        expires_at = datetime.utcnow() + timedelta(minutes=10)
        await db.users.update_one(
            {"email": data.email},
            {
                "$set": {
                    "resetOTP": otp,
                    "resetOTPExpires": expires_at
                }
            }
        )
        
        # Display OTP in console
        console_output = format_otp_display(data.email, otp, expires_minutes=10)
        print(console_output, file=sys.stderr, flush=True)
        sys.stderr.flush()
        
        logger.info(f"Password reset OTP generated for {data.email}")
    
    # Always return success (security best practice)
    return {
        "message": "If your email is registered, an OTP has been generated. Check the backend console."
    }


@router.post("/verify-otp", status_code=status.HTTP_200_OK)
async def verify_otp(
    data: VerifyOTPRequest,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """
    Verify OTP code.
    """
    user = await db.users.find_one({"email": data.email})
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid email address"
        )
    
    stored_otp = user.get("resetOTP")
    otp_expires = user.get("resetOTPExpires")
    
    if not stored_otp or not otp_expires:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No OTP found. Please request a new one."
        )
    
    # Check if OTP expired
    if datetime.utcnow() > otp_expires:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="OTP has expired. Please request a new one."
        )
    
    # Verify OTP
    if stored_otp != data.otp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid OTP code"
        )
    
    return {
        "message": "OTP verified successfully. You can now reset your password.",
        "verified": True
    }


@router.post("/reset-password-otp", status_code=status.HTTP_200_OK)
async def reset_password_with_otp(
    data: ResetPasswordWithOTPRequest,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """
    Reset password using OTP.
    """
    # Validate new password strength
    password_valid, password_error = validate_password_strength(data.new_password)
    if not password_valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=password_error
        )
    
    user = await db.users.find_one({"email": data.email})
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid email address"
        )
    
    stored_otp = user.get("resetOTP")
    otp_expires = user.get("resetOTPExpires")
    
    if not stored_otp or not otp_expires:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No OTP found. Please request a new one."
        )
    
    # Check if OTP expired
    if datetime.utcnow() > otp_expires:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="OTP has expired. Please request a new one."
        )
    
    # Verify OTP
    if stored_otp != data.otp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid OTP code"
        )
    
    # Update password and clear OTP
    new_password_hash = get_password_hash(data.new_password)
    await db.users.update_one(
        {"email": data.email},
        {
            "$set": {
                "passwordHash": new_password_hash,
                "passwordChangedAt": datetime.utcnow()
            },
            "$unset": {
                "resetOTP": "",
                "resetOTPExpires": ""
            }
        }
    )
    
    logger.info(f"Password reset successfully for {data.email} using OTP")
    
    return {
        "message": "Password reset successfully. You can now login with your new password."
    }


@router.post("/reset-password", status_code=status.HTTP_200_OK)
async def reset_password(
    data: ResetPasswordRequest,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """
    Reset password using reset token.
    """
    # Verify token
    payload = verify_reset_token(data.token)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset token"
        )
    
    user_id = payload.get("sub")
    email = payload.get("email")
    token_issued_at = payload.get("iat")
    
    # Find user
    user = await db.users.find_one({"_id": ObjectId(user_id), "email": email})
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User not found"
        )
    
    # Check if password was already changed after token was issued
    # (One-time use token validation)
    last_password_change = user.get("passwordChangedAt")
    if last_password_change and last_password_change > datetime.fromtimestamp(token_issued_at):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Reset token has already been used"
        )
    
    # Update password
    new_password_hash = get_password_hash(data.new_password)
    await db.users.update_one(
        {"_id": ObjectId(user_id)},
        {
            "$set": {
                "passwordHash": new_password_hash,
                "passwordChangedAt": datetime.utcnow()
            }
        }
    )
    
    return {
        "message": "Password reset successfully. You can now login with your new password."
    }


@router.post("/invite", status_code=status.HTTP_201_CREATED)
async def invite_recruiter(
    email: str,
    name: str,
    current_user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """
    Invite a new recruiter to the organization (Admin only)
    """
    if current_user.get("role") != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admins can invite recruiters"
        )
    
    # Check if email exists
    existing = await db.users.find_one({"email": email})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Generate temporary password
    temp_password = secrets.token_urlsafe(12)
    
    # Create recruiter
    user_doc = {
        "organizationId": current_user["organizationId"],
        "email": email,
        "passwordHash": get_password_hash(temp_password),
        "name": name,
        "role": UserRole.RECRUITER,
        "createdAt": datetime.utcnow()
    }
    await db.users.insert_one(user_doc)
    
    return {
        "message": f"Recruiter invited successfully",
        "email": email,
        "temporary_password": temp_password  # In production, send via email
    }

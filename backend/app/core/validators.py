"""
Password and input validation utilities
"""
import re
from typing import Tuple


# Common weak passwords to reject
COMMON_PASSWORDS = {
    "password", "12345678", "password123", "admin123", 
    "qwerty123", "letmein", "welcome123", "monkey123"
}


def validate_password_strength(password: str) -> Tuple[bool, str]:
    """
    Validate password strength according to security requirements.
    
    Returns:
        Tuple[bool, str]: (is_valid, error_message)
    """
    if len(password) < 8:
        return False, "Password must be at least 8 characters long"
    
    if len(password) > 72:
        return False, "Password must not exceed 72 characters"
    
    if not re.search(r"[A-Z]", password):
        return False, "Password must contain at least one uppercase letter"
    
    if not re.search(r"[a-z]", password):
        return False, "Password must contain at least one lowercase letter"
    
    if not re.search(r"\d", password):
        return False, "Password must contain at least one number"
    
    if not re.search(r"[!@#$%^&*(),.?\":{}|<>]", password):
        return False, "Password must contain at least one special character"
    
    # Check if password is too common
    if password.lower() in COMMON_PASSWORDS:
        return False, "This password is too common. Please choose a stronger password"
    
    return True, "Password meets all requirements"


def validate_email(email: str) -> Tuple[bool, str]:
    """
    Validate email format.
    
    Returns:
        Tuple[bool, str]: (is_valid, error_message)
    """
    # Basic email regex pattern
    email_pattern = r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
    
    if not re.match(email_pattern, email):
        return False, "Invalid email format"
    
    # Check for disposable email domains (optional - add more as needed)
    disposable_domains = {
        "tempmail.com", "throwaway.email", "guerrillamail.com",
        "mailinator.com", "10minutemail.com"
    }
    
    domain = email.split("@")[1].lower()
    if domain in disposable_domains:
        return False, "Disposable email addresses are not allowed"
    
    return True, "Email is valid"


def validate_organization_slug(slug: str) -> Tuple[bool, str]:
    """
    Validate organization slug format.
    
    Returns:
        Tuple[bool, str]: (is_valid, error_message)
    """
    if len(slug) < 3:
        return False, "Slug must be at least 3 characters long"
    
    if len(slug) > 50:
        return False, "Slug must not exceed 50 characters"
    
    if not re.match(r"^[a-z0-9-]+$", slug):
        return False, "Slug can only contain lowercase letters, numbers, and hyphens"
    
    if slug.startswith("-") or slug.endswith("-"):
        return False, "Slug cannot start or end with a hyphen"
    
    if "--" in slug:
        return False, "Slug cannot contain consecutive hyphens"
    
    # Reserved slugs
    reserved_slugs = {
        "admin", "api", "www", "app", "dashboard", "login", "register",
        "help", "support", "about", "contact", "terms", "privacy"
    }
    
    if slug in reserved_slugs:
        return False, "This slug is reserved. Please choose another"
    
    return True, "Slug is valid"

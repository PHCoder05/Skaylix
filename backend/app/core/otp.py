"""
OTP (One-Time Password) utilities for password reset
"""
import random
import string
from datetime import datetime, timedelta
from typing import Optional


def generate_otp(length: int = 6) -> str:
    """
    Generate a numeric OTP code
    
    Args:
        length: Length of OTP (default: 6)
    
    Returns:
        str: Numeric OTP code
    """
    return ''.join(random.choices(string.digits, k=length))


def format_otp_display(email: str, otp: str, expires_minutes: int = 10) -> str:
    """
    Format OTP for console display
    
    Args:
        email: User's email
        otp: Generated OTP
        expires_minutes: OTP expiration time
    
    Returns:
        str: Formatted console output
    """
    output = f"""
{'=' * 80}
🔐 PASSWORD RESET OTP GENERATED
{'=' * 80}
📧 Email: {email}
🔑 OTP Code: {otp}
⏰ Expires in: {expires_minutes} minutes
{'=' * 80}
"""
    return output

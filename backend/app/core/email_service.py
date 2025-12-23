"""
Email Service using Ethereal Email for Development
Automatically creates test SMTP credentials on first run
"""
import smtplib
import httpx
import json
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import Optional
from .config import settings


# Cache Ethereal credentials
_ethereal_account: Optional[dict] = None


async def get_ethereal_account() -> dict:
    """
    Get or create Ethereal Email test account
    Returns SMTP credentials for testing
    """
    global _ethereal_account
    
    if _ethereal_account:
        return _ethereal_account
    
    # Create new Ethereal account via API
    async with httpx.AsyncClient() as client:
        response = await client.post("https://api.nodemailer.com/user")
        if response.status_code == 200:
            _ethereal_account = response.json()
            print("\n" + "=" * 80)
            print("🎉 ETHEREAL EMAIL ACCOUNT CREATED (Free Test Email)")
            print("=" * 80)
            print(f"📧 Email: {_ethereal_account['user']}")
            print(f"🔐 Password: {_ethereal_account['pass']}")
            print(f"📮 SMTP: {_ethereal_account['smtp']['host']}:{_ethereal_account['smtp']['port']}")
            print("=" * 80 + "\n")
            return _ethereal_account
        else:
            raise Exception("Failed to create Ethereal account")


async def send_password_reset_email(to_email: str, reset_token: str) -> str:
    """
    Send password reset email
    Returns the preview URL for viewing the email (Ethereal)
    """
    # Get SMTP config (use Ethereal if not configured)
    if settings.smtp_host and settings.smtp_user:
        smtp_host = settings.smtp_host
        smtp_port = settings.smtp_port
        smtp_user = settings.smtp_user
        smtp_password = settings.smtp_password
        from_email = smtp_user
    else:
        # Use Ethereal Email for testing
        account = await get_ethereal_account()
        smtp_host = account['smtp']['host']
        smtp_port = account['smtp']['port']
        smtp_user = account['user']
        smtp_password = account['pass']
        from_email = smtp_user
    
    # Build reset URL
    reset_url = f"{settings.frontend_url}/reset-password?token={reset_token}"
    
    # Create email
    msg = MIMEMultipart('alternative')
    msg['Subject'] = 'Reset Your Skaylix Password'
    msg['From'] = f"Skaylix <{from_email}>"
    msg['To'] = to_email
    
    # HTML email template
    html = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Reset Your Password</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #0a0a0a; color: #e0e0e0;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #0a0a0a;">
            <tr>
                <td align="center" style="padding: 40px 20px;">
                    <table width="600" cellpadding="0" cellspacing="0" style="background: linear-gradient(135deg, #1a1a1a 0%, #0f0f0f 100%); border-radius: 16px; overflow: hidden; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);">
                        <!-- Header -->
                        <tr>
                            <td style="padding: 40px 40px 20px; text-align: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
                                <h1 style="margin: 0; font-size: 32px; font-weight: 700; color: #ffffff; text-shadow: 0 2px 4px rgba(0,0,0,0.2);">
                                    🔐 Skaylix
                                </h1>
                                <p style="margin: 10px 0 0; font-size: 14px; color: rgba(255,255,255,0.9);">
                                    Talent Intelligence Platform
                                </p>
                            </td>
                        </tr>
                        
                        <!-- Body -->
                        <tr>
                            <td style="padding: 40px;">
                                <h2 style="margin: 0 0 20px; font-size: 24px; font-weight: 600; color: #ffffff;">
                                    Reset Your Password
                                </h2>
                                <p style="margin: 0 0 20px; font-size: 16px; line-height: 1.6; color: #b0b0b0;">
                                    We received a request to reset your password. Click the button below to create a new password:
                                </p>
                                
                                <!-- CTA Button -->
                                <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                                    <tr>
                                        <td align="center">
                                            <a href="{reset_url}" style="display: inline-block; padding: 16px 40px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);">
                                                Reset Password
                                            </a>
                                        </td>
                                    </tr>
                                </table>
                                
                                <p style="margin: 20px 0; font-size: 14px; line-height: 1.6; color: #888888;">
                                    Or copy and paste this link into your browser:
                                </p>
                                <p style="margin: 0 0 20px; padding: 12px; background-color: #1a1a1a; border-radius: 6px; font-size: 13px; word-break: break-all; color: #667eea; font-family: monospace;">
                                    {reset_url}
                                </p>
                                
                                <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #2a2a2a;">
                                    <p style="margin: 0; font-size: 14px; color: #888888;">
                                        ⏱️ This link will expire in <strong style="color: #b0b0b0;">30 minutes</strong>
                                    </p>
                                    <p style="margin: 10px 0 0; font-size: 14px; color: #888888;">
                                        If you didn't request this, you can safely ignore this email.
                                    </p>
                                </div>
                            </td>
                        </tr>
                        
                        <!-- Footer -->
                        <tr>
                            <td style="padding: 30px 40px; background-color: #0a0a0a; border-top: 1px solid #2a2a2a; text-align: center;">
                                <p style="margin: 0; font-size: 13px; color: #666666;">
                                    © 2025 Skaylix. All rights reserved.
                                </p>
                                <p style="margin: 10px 0 0; font-size: 12px; color: #555555;">
                                    Where Skills Speak for Themselves
                                </p>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>
    </body>
    </html>
    """
    
    # Plain text version
    text = f"""
Reset Your Skaylix Password

We received a request to reset your password.

Click this link to create a new password:
{reset_url}

This link will expire in 30 minutes.

If you didn't request this, you can safely ignore this email.

---
© 2025 Skaylix - Where Skills Speak for Themselves
    """
    
    part1 = MIMEText(text, 'plain')
    part2 = MIMEText(html, 'html')
    
    msg.attach(part1)
    msg.attach(part2)
    
    # Send email
    try:
        with smtplib.SMTP(smtp_host, smtp_port) as server:
            server.starttls()
            server.login(smtp_user, smtp_password)
            server.send_message(msg)
        
        # If using Ethereal, construct preview URL
        if not settings.smtp_host:
            preview_url = f"https://ethereal.email/message/{msg['Message-ID']}"
            print("\n" + "=" * 80)
            print("📧 PASSWORD RESET EMAIL SENT!")
            print("=" * 80)
            print(f"To: {to_email}")
            print(f"\n🌐 View email at: https://ethereal.email/")
            print(f"   Login: {smtp_user}")
            print(f"   Password: {smtp_password}")
            print("=" * 80 + "\n")
            return preview_url
        
        return "Email sent successfully"
        
    except Exception as e:
        print(f"❌ Failed to send email: {str(e)}")
        raise Exception(f"Failed to send email: {str(e)}")

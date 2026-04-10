"""OTP email service for password reset."""
import random
import string
import time
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from app.config import get_settings
import logging

logger = logging.getLogger(__name__)
settings = get_settings()

# In-memory OTP store (use Redis in production)
otp_store: dict = {}


def generate_otp(length: int = 6) -> str:
    """Generate a random numeric OTP."""
    return "".join(random.choices(string.digits, k=length))


def store_otp(email: str, otp: str, expiry_minutes: int = 5):
    """Store OTP with expiry timestamp."""
    otp_store[email] = {
        "otp": otp,
        "expires_at": time.time() + (expiry_minutes * 60),
        "attempts": 0,
    }


def verify_otp(email: str, otp: str) -> bool:
    """Verify OTP for an email."""
    record = otp_store.get(email)
    if not record:
        return False

    # Check expiry
    if time.time() > record["expires_at"]:
        del otp_store[email]
        return False

    # Check attempts
    if record["attempts"] >= 3:
        del otp_store[email]
        return False

    record["attempts"] += 1

    if record["otp"] == otp:
        del otp_store[email]
        return True

    return False


def send_otp_email(email: str, otp: str) -> bool:
    """Send OTP via email using SMTP."""
    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = "FEDE - Password Reset OTP"
        msg["From"] = settings.SMTP_USER
        msg["To"] = email

        html = f"""
        <html>
        <body style="font-family: 'Inter', sans-serif; background: #0A0A1A; color: #EAEAFF; padding: 40px;">
            <div style="max-width: 500px; margin: 0 auto; background: #1A1A3E; border-radius: 16px; padding: 40px; border: 1px solid rgba(108,92,231,0.2);">
                <h1 style="color: #6C5CE7; font-size: 24px; margin-bottom: 8px;">FEDE</h1>
                <p style="color: #9999CC; font-size: 14px; margin-bottom: 24px;">Fake Evidence Detection Engine</p>
                <h2 style="font-size: 20px; margin-bottom: 16px;">Password Reset</h2>
                <p style="color: #9999CC; margin-bottom: 24px;">Use the following OTP to reset your password. This code expires in 5 minutes.</p>
                <div style="background: #12122A; border-radius: 12px; padding: 24px; text-align: center; margin-bottom: 24px;">
                    <span style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #6C5CE7;">{otp}</span>
                </div>
                <p style="color: #6666AA; font-size: 12px;">If you didn't request this, please ignore this email.</p>
            </div>
        </body>
        </html>
        """

        msg.attach(MIMEText(html, "html"))

        if settings.SMTP_USER and settings.SMTP_PASS and settings.SMTP_PASS != "your-app-password":
            with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
                server.starttls()
                server.login(settings.SMTP_USER, settings.SMTP_PASS)
                server.send_message(msg)
            logger.info(f"OTP email sent to {email}")
            return True
        else:
            logger.info(f"SMTP not configured. OTP for {email}: {otp}")
            return True  # Still return true in dev mode

    except Exception as e:
        logger.error(f"Email sending error: {e}")
        return False


def generate_reset_token() -> str:
    """Generate a temporary reset token."""
    return "".join(random.choices(string.ascii_letters + string.digits, k=64))

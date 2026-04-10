from fastapi import APIRouter, HTTPException
from app.models.schemas import (
    ForgotPasswordRequest, VerifyOtpRequest, ResetPasswordRequest,
    MessageResponse, OtpVerifyResponse,
)
from app.services.email_service import generate_otp, store_otp, verify_otp, send_otp_email, generate_reset_token

router = APIRouter()

# Temporary reset token store (use Redis in production)
reset_tokens: dict = {}


@router.post("/forgot-password", response_model=MessageResponse)
async def forgot_password(request: ForgotPasswordRequest):
    """Send OTP to email for password reset."""
    otp = generate_otp()
    store_otp(request.email, otp)
    send_otp_email(request.email, otp)
    return MessageResponse(message="OTP sent to your email")


@router.post("/verify-otp", response_model=OtpVerifyResponse)
async def verify_otp_endpoint(request: VerifyOtpRequest):
    """Verify the OTP entered by user."""
    is_valid = verify_otp(request.email, request.otp)
    if not is_valid:
        raise HTTPException(400, "Invalid or expired OTP")

    token = generate_reset_token()
    reset_tokens[token] = request.email
    return OtpVerifyResponse(valid=True, reset_token=token)


@router.post("/reset-password", response_model=MessageResponse)
async def reset_password(request: ResetPasswordRequest):
    """Reset password using the temporary token."""
    email = reset_tokens.get(request.reset_token)
    if not email:
        raise HTTPException(400, "Invalid or expired reset token")

    # In production, update password via Supabase Admin API
    # For now, we just validate the flow
    del reset_tokens[request.reset_token]
    return MessageResponse(message="Password updated successfully")

import re
from typing import Optional


def sanitize_text(text: str, max_length: int = 5000) -> str:
    """Strip HTML tags and limit length."""
    clean = re.sub(r"<[^>]+>", "", text)
    return clean[:max_length].strip()


def validate_image_mime(content_type: str) -> bool:
    """Check if the content type is an allowed image format."""
    allowed = {"image/jpeg", "image/png", "image/webp", "image/jpg"}
    return content_type in allowed


def validate_file_size(size: int, max_mb: int = 10) -> bool:
    """Check if file size is within limit."""
    return size <= max_mb * 1024 * 1024
